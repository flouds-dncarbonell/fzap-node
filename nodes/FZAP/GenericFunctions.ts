import type {
	IExecuteFunctions,
	IHttpRequestMethods,
	IDataObject,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	INodePropertyOptions,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

type FZapInstance = {
	name: string;
	token: string;
	connected: boolean;
};

type FZapTemplateInfo = {
	name: string;
	language: string;
	variables?: IDataObject[];
	// The approved components, kept for the slot labels: `variables` says a slot exists,
	// but only `components[].text` says which sentence it lands in.
	components?: IDataObject[];
};

async function fetchAdminInstances(
	this: IExecuteFunctions | ILoadOptionsFunctions,
	baseUrl: string,
	adminToken: string,
): Promise<FZapInstance[]> {
	const options: IHttpRequestOptions = {
		method: 'GET',
		url: `${baseUrl}/admin/users`,
		headers: {
			'Content-Type': 'application/json',
			Authorization: adminToken,
		},
	};

	const response = (await this.helpers.httpRequest(options)) as IDataObject;
	const data = (response.data as IDataObject[]) || [];

	return data.map((user) => ({
		name: String(user.name ?? user.id ?? user.token ?? 'Unknown'),
		token: String(user.token ?? ''),
		connected: Boolean(user.connected),
	}));
}

async function resolveRequestToken(
	this: IExecuteFunctions | ILoadOptionsFunctions,
	baseUrl: string,
	accessMode: string,
): Promise<string | null> {
	const credentials = await this.getCredentials('fZapApi');
	const authType = credentials.authType as string;
	let token = credentials.token as string;

	if (accessMode === 'admin' && authType !== 'adminToken') {
		return null;
	}

	if (accessMode === 'instance' && authType === 'adminToken') {
		return null;
	}

	if (authType === 'adminToken') {
		const adminToken = credentials.adminToken as string;
		if (!adminToken) {
			return null;
		}

		const instanceToken = this.getNodeParameter('instanceToken', '') as string;
		if (!instanceToken) {
			return null;
		}

		const cachedInstances =
			(this as unknown as { __fzapInstances?: FZapInstance[] }).__fzapInstances ||
			(await fetchAdminInstances.call(this, baseUrl, adminToken));

		(this as unknown as { __fzapInstances?: FZapInstance[] }).__fzapInstances = cachedInstances;

		const selected = cachedInstances.find((instance) => instance.token === instanceToken);
		if (!selected?.connected) {
			return null;
		}

		token = instanceToken;
	}

	return token || null;
}

export async function getFzapInstanceOptions(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const credentials = await this.getCredentials('fZapApi');
	const authType = credentials.authType as string;

	if (authType !== 'adminToken') {
		return [];
	}

	const adminToken = credentials.adminToken as string;
	if (!adminToken) {
		return [];
	}

	const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');
	const instances = await fetchAdminInstances.call(this, baseUrl, adminToken);
	const sorted = instances.slice().sort((a, b) => {
		if (a.connected !== b.connected) {
			return a.connected ? -1 : 1;
		}
		return a.name.localeCompare(b.name);
	});

	return sorted.map((instance) => ({
		name: instance.connected ? instance.name : `${instance.name} (offline)`,
		value: instance.token,
	}));
}

async function fetchApprovedTemplates(
	this: ILoadOptionsFunctions,
): Promise<FZapTemplateInfo[]> {
	const credentials = await this.getCredentials('fZapApi');
	const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');
	const accessMode = (this.getNodeParameter('accessMode', 'instance') as string) || 'instance';
	const token = await resolveRequestToken.call(this, baseUrl, accessMode);

	if (!token) {
		return [];
	}

	const options: IHttpRequestOptions = {
		method: 'GET',
		url: `${baseUrl}/chat/templates`,
		headers: {
			'Content-Type': 'application/json',
			token,
		},
		returnFullResponse: true,
		ignoreHttpStatusErrors: true,
	};

	const response = await this.helpers.httpRequest(options);

	if (response.statusCode >= 400) {
		return [];
	}

	const body = response.body as IDataObject;
	const data = (body.data as IDataObject) || {};
	const templates = (data.templates as IDataObject[]) || [];

	return templates
		.map((template) => ({
			name: String(template.name ?? ''),
			language: String(template.language ?? ''),
			variables: (template.variables as IDataObject[]) || [],
			components: (template.components as IDataObject[]) || [],
		}))
		.filter((template) => template.name && template.language);
}

export async function getFzapTemplateNameOptions(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const templates = await fetchApprovedTemplates.call(this);
	const names = [...new Set(templates.map((template) => template.name))].sort((a, b) =>
		a.localeCompare(b),
	);

	return names.map((name) => ({
		name,
		value: name,
	}));
}

export async function getFzapTemplateLanguageOptions(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const templateName = (this.getCurrentNodeParameter('templateName') as string) || '';
	if (!templateName) {
		return [];
	}

	const templates = await fetchApprovedTemplates.call(this);
	const languages = templates
		.filter((template) => template.name === templateName)
		.map((template) => template.language)
		.filter(Boolean)
		.sort((a, b) => a.localeCompare(b));

	return [...new Set(languages)].map((language) => ({
		name: language,
		value: language,
	}));
}

// Trims `text` to a window around `placeholder` so a long body still fits in a dropdown
// label. Without this the user picks a slot knowing only "{{1}}", with no idea of the
// sentence it lands in.
function templateTextSnippet(text: string, placeholder: string, maxLength = 60): string {
	const flat = text.replace(/\s+/g, ' ').trim();
	if (!flat) return '';
	if (flat.length <= maxLength) return flat;

	const at = flat.indexOf(`{{${placeholder}}}`);
	if (at < 0) return `${flat.slice(0, maxLength).trim()}…`;

	// Centre the window on the placeholder.
	const start = Math.max(0, at - Math.floor((maxLength - placeholder.length) / 2));
	const end = Math.min(flat.length, start + maxLength);
	return `${start > 0 ? '…' : ''}${flat.slice(start, end).trim()}${end < flat.length ? '…' : ''}`;
}

// The example value the template was approved with, when Meta returns one. Numeric
// placeholders come as positional arrays, named ones as {param_name, example} pairs.
function templateSlotExample(
	variableGroup: IDataObject,
	component: IDataObject | undefined,
	placeholderKey: string,
): string {
	// Button groups carry their own example (coupon code, dynamic URL suffix).
	if (variableGroup.example) return String(variableGroup.example);

	const example = component?.example as IDataObject | undefined;
	if (!example) return '';

	const namedParams = (example.body_text_named_params ??
		example.header_text_named_params) as IDataObject[] | undefined;
	if (Array.isArray(namedParams)) {
		const hit = namedParams.find((param) => String(param.param_name ?? '') === placeholderKey);
		if (hit?.example) return String(hit.example);
	}

	const positionalIndex = Number(placeholderKey) - 1;
	if (Number.isNaN(positionalIndex) || positionalIndex < 0) return '';

	const bodyText = example.body_text as string[][] | undefined;
	if (Array.isArray(bodyText) && Array.isArray(bodyText[0]) && bodyText[0][positionalIndex]) {
		return String(bodyText[0][positionalIndex]);
	}

	const headerText = example.header_text as string[] | undefined;
	if (Array.isArray(headerText) && headerText[positionalIndex]) {
		return String(headerText[positionalIndex]);
	}

	return '';
}

// Where the slot lands, in the user's terms: the sentence for text slots, the button
// label and URL for button slots, the media format for header media.
function templateSlotContext(
	variableGroup: IDataObject,
	component: IDataObject | undefined,
	placeholderKey: string,
): string {
	const componentName = String(variableGroup.component ?? '').toUpperCase();
	const source = String(variableGroup.source ?? '');

	if (componentName === 'BUTTON') {
		const parts: string[] = [];
		const label = String(variableGroup.label ?? '').trim();
		const urlTemplate = String(variableGroup.urlTemplate ?? '').trim();
		if (label) parts.push(`"${label}"`);
		if (urlTemplate) parts.push(templateTextSnippet(urlTemplate, placeholderKey, 40));
		return parts.join(' · ');
	}

	if (source === 'media' || source === 'location') {
		return String(variableGroup.format ?? source).toUpperCase();
	}

	return templateTextSnippet(String(component?.text ?? ''), placeholderKey);
}

export async function getFzapTemplateVariableOptions(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const templateName = (this.getCurrentNodeParameter('templateName') as string) || '';
	const templateLanguageCode =
		(this.getCurrentNodeParameter('templateLanguageCode') as string) || '';

	if (!templateName || !templateLanguageCode) {
		return [];
	}

	const templates = await fetchApprovedTemplates.call(this);
	const selectedTemplate = templates.find(
		(template) =>
			String(template.name ?? '') === templateName &&
			String(template.language ?? '') === templateLanguageCode,
	);

	if (!selectedTemplate) {
		return [];
	}

	const variables = (selectedTemplate.variables as IDataObject[]) || [];
	const components = (selectedTemplate.components as IDataObject[]) || [];
	const options: INodePropertyOptions[] = [];

	for (const variableGroup of variables) {
		const component = String(variableGroup.component ?? '');
		const subType = String(variableGroup.subType ?? '');
		const buttonIndex =
			variableGroup.buttonIndex !== undefined ? Number(variableGroup.buttonIndex) : null;
		const slots = (variableGroup.slots as IDataObject[]) || [];

		// BUTTON slots live under the BUTTONS component; the rest match by name.
		const sourceComponent = components.find(
			(candidate) => String(candidate.type ?? '').toUpperCase() === component.toUpperCase(),
		);

		for (const slot of slots) {
			// Media and location slots carry no placeholder. `slot_N` is only a stable key for the
			// value — it must never reach the label, where it reads as a variable that does not exist.
			const namedPlaceholder = slot.placeholder ? String(slot.placeholder) : '';
			const parameterType = String(slot.parameterType ?? 'text');
			const slotIndex = Number(slot.index ?? 0);
			const buttonIndexStr = buttonIndex !== null ? String(buttonIndex) : '';

			// Strip {{ }} so n8n doesn't interpret the placeholder as an expression
			const placeholderKey = namedPlaceholder
				? namedPlaceholder.replace(/^\{\{|\}\}$/g, '')
				: `slot_${slotIndex}`;

			// Compact pipe-delimited key: component|parameterType|slotIndex|placeholderKey|subType|buttonIndex
			const slotValue = [component, parameterType, String(slotIndex), placeholderKey, subType, buttonIndexStr].join('|');

			const labelParts = [component];
			if (component === 'BUTTON' && buttonIndex !== null && !Number.isNaN(buttonIndex)) {
				labelParts.push(`#${buttonIndex}`);
			}
			if (subType) {
				labelParts.push(subType);
			}
			// Show where the slot lands, so the value isn't filled blind.
			const context = templateSlotContext(variableGroup, sourceComponent, placeholderKey);

			if (namedPlaceholder) {
				labelParts.push(namedPlaceholder);
				labelParts.push(parameterType);
				if (context && context.toUpperCase() !== parameterType.toUpperCase()) {
					labelParts.push(context);
				}
			} else {
				// No sentence to quote: the format is the only thing that identifies the slot.
				labelParts.push(context || parameterType);
			}

			if (slot.required === false) {
				labelParts.push('optional');
			}

			const example = templateSlotExample(variableGroup, sourceComponent, placeholderKey);

			options.push({
				name: labelParts.join(' · '),
				value: slotValue,
				...(example ? { description: `Example: ${example}` } : {}),
			});
		}
	}

	return options.sort((a, b) => a.name.localeCompare(b.name));
}

export async function fzapApiRequest(
	this: IExecuteFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject | number = {},
	query: IDataObject | number = {},
	itemIndex = 0,
): Promise<IDataObject | IDataObject[]> {
	let requestBody: IDataObject = {};
	let requestQuery: IDataObject = {};
	let resolvedItemIndex = itemIndex;

	if (typeof body === 'number') {
		resolvedItemIndex = body;
	} else {
		requestBody = body;
	}

	if (typeof query === 'number') {
		resolvedItemIndex = query;
	} else {
		requestQuery = query;
	}

	const credentials = await this.getCredentials('fZapApi');
	const authType = credentials.authType as string;
	const accessMode = this.getNodeParameter('accessMode', resolvedItemIndex) as string;

	// Remove trailing slash from baseUrl if present
	const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');

	let token = credentials.token as string;

	if (accessMode === 'admin' && authType !== 'adminToken') {
		throw new NodeApiError(this.getNode(), {
			message: 'Access Mode is Admin but the credentials use Instance Token',
			description: 'Switch the credential to Admin Token or set Access Mode to Instance',
		});
	}

	if (accessMode === 'instance' && authType === 'adminToken') {
		throw new NodeApiError(this.getNode(), {
			message: 'Access Mode is Instance but the credentials use Admin Token',
			description: 'Switch the credential to Instance Token or set Access Mode to Admin',
		});
	}

	if (authType === 'adminToken') {
		const adminToken = credentials.adminToken as string;
		if (!adminToken) {
			throw new NodeApiError(this.getNode(), {
				message: 'Admin token is required when using Admin authentication',
				description: 'Please configure the Admin Token in your FZAP credentials',
			});
		}

		const instanceToken = this.getNodeParameter('instanceToken', resolvedItemIndex) as string;
		if (!instanceToken) {
			throw new NodeApiError(this.getNode(), {
				message: 'Instance token is required when using Admin authentication',
				description: 'Set the Instance Token field to select which instance to use',
			});
		}

		const cachedInstances =
			(this as unknown as { __fzapInstances?: FZapInstance[] }).__fzapInstances ||
			(await fetchAdminInstances.call(this, baseUrl, adminToken));

		(this as unknown as { __fzapInstances?: FZapInstance[] }).__fzapInstances = cachedInstances;

		const selected = cachedInstances.find((instance) => instance.token === instanceToken);
		if (!selected) {
			throw new NodeApiError(this.getNode(), {
				message: 'Selected instance token was not found',
				description: 'Verify the Instance Token or refresh the list of instances',
			});
		}

		if (!selected.connected) {
			throw new NodeApiError(this.getNode(), {
				message: 'Selected instance is not connected',
				description: 'Only connected instances can be used',
			});
		}

		token = instanceToken;
	} else {
		if (!token) {
			throw new NodeApiError(this.getNode(), {
				message: 'Instance token is required when using Instance authentication',
				description: 'Please configure the Token in your FZAP credentials',
			});
		}
	}

	const options: IHttpRequestOptions = {
		method,
		url: `${baseUrl}${endpoint}`,
		headers: {
			'Content-Type': 'application/json',
			token,
		},
		returnFullResponse: true,
		ignoreHttpStatusErrors: true,
	};

	if (Object.keys(requestBody).length > 0) {
		options.body = JSON.stringify(requestBody);
	}

	if (Object.keys(requestQuery).length > 0) {
		options.qs = requestQuery;
	}

	const response = await this.helpers.httpRequest(options);

	if (response.statusCode >= 400) {
		throw new NodeApiError(this.getNode(), {
			message: response.body?.error || response.body?.message || `HTTP ${response.statusCode}`,
			description: JSON.stringify(response.body),
			httpCode: String(response.statusCode),
		});
	}

	return response.body as IDataObject | IDataObject[];
}

export async function fzapAdminApiRequest(
	this: IExecuteFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	query: IDataObject = {},
): Promise<IDataObject | IDataObject[]> {
	const credentials = await this.getCredentials('fZapApi');
	const authType = credentials.authType as string;

	if (authType !== 'adminToken') {
		throw new NodeApiError(this.getNode(), {
			message: 'Admin authentication is required for this operation',
			description: 'Select Admin Token in your FZAP credentials',
		});
	}

	// Remove trailing slash from baseUrl if present
	const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');

	// Admin token is required for admin operations
	const adminToken = credentials.adminToken as string;
	if (!adminToken) {
		throw new NodeApiError(this.getNode(), {
			message: 'Admin token is required for admin operations',
			description: 'Please configure the Admin Token in your FZAP credentials',
		});
	}

	const options: IHttpRequestOptions = {
		method,
		url: `${baseUrl}${endpoint}`,
		headers: {
			'Content-Type': 'application/json',
			Authorization: adminToken,
		},
		returnFullResponse: true,
		ignoreHttpStatusErrors: true,
	};

	if (Object.keys(body).length > 0) {
		options.body = JSON.stringify(body);
	}

	if (Object.keys(query).length > 0) {
		options.qs = query;
	}

	const response = await this.helpers.httpRequest(options);

	if (response.statusCode >= 400) {
		throw new NodeApiError(this.getNode(), {
			message: response.body?.error || response.body?.message || `HTTP ${response.statusCode}`,
			description: JSON.stringify(response.body),
			httpCode: String(response.statusCode),
		});
	}

	return response.body as IDataObject | IDataObject[];
}
