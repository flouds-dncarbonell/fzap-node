import type {
	IExecuteFunctions,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IDataObject,
	INodePropertyOptions,
	IHttpRequestOptions,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import {
	fzapApiRequest,
	fzapAdminApiRequest,
	getFzapInstanceOptions,
	getFzapTemplateNameOptions,
	getFzapTemplateLanguageOptions,
	getFzapTemplateVariableOptions,
} from './GenericFunctions';
import {
	sessionOperations,
	sessionFields,
	chatOperations,
	chatFields,
	userOperations,
	userFields,
	webhookOperations,
	webhookFields,
	adminOperations,
	adminFields,
	chatwootOperations,
	chatwootFields,
	groupOperations,
	groupFields,
	communityOperations,
	communityFields,
	statusOperations,
	statusFields,
	folderOperations,
	folderFields,
	newsletterOperations,
	newsletterFields,
	paidTrafficOperations,
	paidTrafficFields,
	downloadOperations,
	downloadFields,
} from './descriptions';

// The class name must match the file name: n8n instantiates `require(file).<FileName>`,
// so renaming the file to Fzap.node.ts without renaming this class fails to load.
// The node's identity comes from `description.name` below, which is unchanged.
export class Fzap implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'FZAP',
		name: 'fzap',
		icon: 'file:fzap.svg',
		group: ['transform'],
		// v2 replaced the silent "JSON in Options wins over the visual editor" precedence of
		// sendButtons/sendList/sendTemplate with an explicit "Specify …" selector. Workflows
		// saved before it stay on v1 and keep the old fields and the old precedence.
		version: [1, 2],
		defaultVersion: 2,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with FZAP WhatsApp API',
		defaults: {
			name: 'FZAP',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'fZapApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Access Mode',
				name: 'accessMode',
				type: 'options',
				options: [
					{
						name: 'Instance (Use Credential Token)',
						value: 'instance',
					},
					{
						name: 'Admin (Select Instance)',
						value: 'admin',
					},
				],
				default: 'instance',
				description: 'Choose how to select the instance for non-admin operations',
				displayOptions: {
					show: {
						resource: [
							'session',
							'chat',
							'user',
							'webhook',
							'chatwoot',
							'group',
							'community',
							'status',
							'newsletter',
							'paidTraffic',
						],
					},
				},
			},
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Admin',
						value: 'admin',
					},
					{
						name: 'Chat',
						value: 'chat',
					},
					{
						name: 'Chatwoot',
						value: 'chatwoot',
					},
					{
						name: 'Community',
						value: 'community',
					},
					{
						name: 'Download',
						value: 'download',
					},
					{
						name: 'Folder',
						value: 'folder',
					},
					{
						name: 'Group',
						value: 'group',
					},
					{
						name: 'Newsletter',
						value: 'newsletter',
					},
					{
						name: 'Paid Traffic',
						value: 'paidTraffic',
					},
					{
						name: 'Session',
						value: 'session',
					},
					{
						name: 'Status',
						value: 'status',
					},
					{
						name: 'User',
						value: 'user',
					},
					{
						name: 'Webhook',
						value: 'webhook',
					},
				],
				default: 'session',
			},
			{
				displayName: 'Instance Name or ID',
				name: 'instanceToken',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getInstances',
				},
				allowArbitraryValues: true,
				required: true,
				default: '',
				description: 'Instance token to use when authenticating with Admin Token (offline instances are marked). Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				displayOptions: {
					show: {
						accessMode: ['admin'],
						resource: [
							'session',
							'chat',
							'user',
							'webhook',
							'chatwoot',
							'group',
							'community',
							'status',
							'newsletter',
							'paidTraffic',
						],
					},
				},
			},
			// Admin
			...adminOperations,
			...adminFields,
			// Session
			...sessionOperations,
			...sessionFields,
			// Chat
			...chatOperations,
			...chatFields,
			// User
			...userOperations,
			...userFields,
			// Webhook
			...webhookOperations,
			...webhookFields,
			// Chatwoot
			...chatwootOperations,
			...chatwootFields,
			// Group
			...groupOperations,
			...groupFields,
			// Community
			...communityOperations,
			...communityFields,
			// Status
			...statusOperations,
			...statusFields,
			// Folder
			...folderOperations,
			...folderFields,
			// Newsletter
			...newsletterOperations,
			...newsletterFields,
			// Paid Traffic
			...paidTrafficOperations,
			...paidTrafficFields,
			// Download
			...downloadOperations,
			...downloadFields,
		],
		usableAsTool: true,
	};

	methods = {
		loadOptions: {
			async getInstances(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return getFzapInstanceOptions.call(this);
			},
			async getTemplateNames(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return getFzapTemplateNameOptions.call(this);
			},
			async getTemplateLanguages(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return getFzapTemplateLanguageOptions.call(this);
			},
			async getTemplateVariables(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return getFzapTemplateVariableOptions.call(this);
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;
		// The API rejects a quote that carries only one half of the pair (validateMessageFields),
		// so fail here with a legible message instead of letting it come back as a 400.
		const applyReplyTo = (contextInfo: IDataObject, options: IDataObject): void => {
			const stanzaId = options.replyTo as string | undefined;
			const participant = options.replyToParticipant as string | undefined;

			if (stanzaId && !participant) {
				throw new NodeOperationError(
					this.getNode(),
					'Reply To Message ID also needs Reply To Participant',
					{
						description:
							'WhatsApp quotes carry both halves. Set Reply To Participant to the JID of whoever sent the quoted message — in a one-to-one chat that is the contact itself.',
					},
				);
			}

			if (participant && !stanzaId) {
				throw new NodeOperationError(
					this.getNode(),
					'Reply To Participant also needs Reply To Message ID',
					{
						description:
							'Set Reply To Message ID to the ID of the message being quoted.',
					},
				);
			}

			if (stanzaId) contextInfo.stanzaId = stanzaId;
			if (participant) contextInfo.participant = participant;
		};
		const parseWaLabelIds = (raw: string): string[] =>
			raw
				.split(',')
				.map((id) => id.trim())
				.filter((id) => id !== '');
		const parseJsonField = (value: unknown, fieldName: string): IDataObject | IDataObject[] => {
			if (!value || (typeof value === 'string' && value.trim() === '')) {
				return {};
			}
			if (typeof value === 'object') {
				return value as IDataObject | IDataObject[];
			}
			try {
				return JSON.parse(value as string) as IDataObject | IDataObject[];
			} catch {
				throw new NodeOperationError(this.getNode(), `Invalid JSON in ${fieldName}`);
			}
		};
		const buildTemplateComponents = (value: IDataObject): IDataObject[] => {
			const rawComponents = value.components;
			if (!Array.isArray(rawComponents)) {
				return [];
			}

			return rawComponents
				.map((rawComponent) => {
					const component = rawComponent as IDataObject;
					const type = String(component.type ?? '');
					if (!type) {
						return null;
					}

					const builtComponent: IDataObject = { type };

					if (type === 'button') {
						if (component.subType) builtComponent.sub_type = component.subType;
						if (component.index !== undefined && component.index !== '') {
							builtComponent.index = String(component.index);
						}
					}

					const parametersContainer = component.parameters as IDataObject | undefined;
					const rawParameters = parametersContainer?.parameters;
					if (Array.isArray(rawParameters)) {
						const builtParameters = rawParameters
							.map((rawParameter) => {
								const parameter = rawParameter as IDataObject;
								const parameterType = String(parameter.type ?? '');
								if (!parameterType) {
									return null;
								}

								const builtParameter: IDataObject = { type: parameterType };

								if (parameterType === 'text') {
									if (parameter.parameterName) {
										builtParameter.parameter_name = parameter.parameterName;
									}
									if (parameter.text !== undefined && parameter.text !== '') {
										builtParameter.text = parameter.text;
									}
								} else if (parameterType === 'payload') {
									if (parameter.payload !== undefined && parameter.payload !== '') {
										builtParameter.payload = parameter.payload;
									}
								} else if (
									parameterType === 'image' ||
									parameterType === 'video' ||
									parameterType === 'document'
								) {
									if (parameter.mediaLink !== undefined && parameter.mediaLink !== '') {
										const mediaPayload: IDataObject = {
											link: parameter.mediaLink,
										};
										if (parameterType === 'document' && parameter.fileName) {
											mediaPayload.filename = parameter.fileName;
										}
										builtParameter[parameterType] = mediaPayload;
									}
								}

								return builtParameter;
							})
							.filter((entry): entry is IDataObject => entry !== null);

						if (builtParameters.length > 0) {
							builtComponent.parameters = builtParameters;
						}
					}

					return builtComponent;
				})
				.filter((entry): entry is IDataObject => entry !== null);
		};
			const buildTemplateComponentsFromVariables = (value: IDataObject): IDataObject[] => {
			const rawVariables = value.variables;
			if (!Array.isArray(rawVariables)) {
				return [];
			}

				const groupedComponents = new Map<string, IDataObject>();

			for (const rawVariable of rawVariables) {
				const variable = rawVariable as IDataObject;
				if (!variable.slot) {
					continue;
				}

				const slotStr = String(variable.slot);
				let componentName: string;
				let parameterType: string;
				let subType: string;
				let buttonIndex: string;
				let slotIndexNum: number;
				let slotPlaceholder: string;

				if (slotStr.includes('|')) {
					// Compact pipe-delimited format: component|parameterType|slotIndex|placeholder|subType|buttonIndex
					const parts = slotStr.split('|');
					componentName = (parts[0] ?? '').toUpperCase();
					parameterType = parts[1] ?? 'text';
					slotIndexNum = Number(parts[2] ?? 0);
					slotPlaceholder = parts[3] ?? '';
					subType = parts[4] ?? '';
					buttonIndex = parts[5] ?? '';
				} else {
					// Legacy JSON format (backward compatibility)
					let slotMetadata: IDataObject;
					try {
						slotMetadata = JSON.parse(slotStr) as IDataObject;
					} catch {
						continue;
					}
					componentName = String(slotMetadata.component ?? '').toUpperCase();
					parameterType = String(slotMetadata.parameterType ?? 'text');
					subType = String(slotMetadata.subType ?? '');
					const buttonIndexRaw = slotMetadata.buttonIndex;
					buttonIndex =
						buttonIndexRaw !== null && buttonIndexRaw !== undefined
							? String(buttonIndexRaw)
							: '';
					slotIndexNum = Number(slotMetadata.index ?? 0);
					// Normalize: strip {{ }} so logic is the same as new format
					slotPlaceholder = String(slotMetadata.placeholder ?? '').replace(/^\{\{|\}\}$/g, '');
				}
				const componentType =
					componentName === 'BUTTON'
						? 'button'
						: componentName === 'HEADER'
							? 'header'
							: 'body';
				const componentKey =
					componentType === 'button'
						? `${componentType}:${subType}:${buttonIndex}`
						: componentType;

				let component = groupedComponents.get(componentKey);
				if (!component) {
					component = { type: componentType, parameters: [] };
					if (componentType === 'button') {
						if (subType) component.sub_type = subType;
						if (buttonIndex) component.index = buttonIndex;
					}
					groupedComponents.set(componentKey, component);
				}

				const builtParameter: IDataObject = { type: parameterType };
				if (parameterType === 'text') {
					if (variable.value !== undefined && variable.value !== '') {
						builtParameter.text = variable.value;
					}
					// Named variables (e.g. "agendamento") get parameter_name; numeric positional (e.g. "1") do not
					if (slotPlaceholder && isNaN(Number(slotPlaceholder))) {
						builtParameter.parameter_name = slotPlaceholder;
					}
				} else if (parameterType === 'payload') {
					const payloadValue = variable.payload ?? variable.value;
					if (payloadValue !== undefined && payloadValue !== '') {
						builtParameter.payload = payloadValue;
					}
				} else if (parameterType === 'coupon_code') {
					// COPY_CODE buttons: Meta expects the code under its own key, not `text`.
					if (variable.value !== undefined && variable.value !== '') {
						builtParameter.coupon_code = variable.value;
					}
				} else if (
					parameterType === 'image' ||
					parameterType === 'video' ||
					parameterType === 'document'
				) {
					if (variable.mediaLink !== undefined && variable.mediaLink !== '') {
						const mediaPayload: IDataObject = { link: variable.mediaLink };
						if (parameterType === 'document' && variable.fileName) {
							mediaPayload.filename = variable.fileName;
						}
						builtParameter[parameterType] = mediaPayload;
					}
				}

				const parameters = component.parameters as IDataObject[];
				parameters.push({
					...builtParameter,
					__slotIndex: slotIndexNum,
				});
			}

			const sortWeight: Record<string, number> = {
				header: 0,
				body: 1,
				button: 2,
			};

			return [...groupedComponents.values()]
				.map((component): IDataObject => {
					const parameters = ((component.parameters as IDataObject[]) || [])
						.sort((a, b) => Number(a.__slotIndex ?? 0) - Number(b.__slotIndex ?? 0))
						// __slotIndex is the sort key we attached upstream; destructuring it out is
						// how it gets dropped from the payload, so the binding is unused by design.
						// eslint-disable-next-line @typescript-eslint/no-unused-vars
						.map(({ __slotIndex, ...parameter }) => parameter as IDataObject);
					return {
						...component,
						parameters,
					};
				})
				.sort((a: IDataObject, b: IDataObject) => {
					const typeDiff =
						(sortWeight[String(a.type ?? '')] ?? 99) - (sortWeight[String(b.type ?? '')] ?? 99);
					if (typeDiff !== 0) {
						return typeDiff;
					}

					return String(a.index ?? '').localeCompare(String(b.index ?? ''));
				});
		};
		const splitCommaList = (value: string): string[] =>
			value
				.split(',')
				.map((entry) => entry.trim())
				.filter((entry) => entry.length > 0);

		const credentials = await this.getCredentials('fZapApi');
		const authType = credentials.authType as string;

		if (resource === 'admin' && authType !== 'adminToken') {
			throw new NodeOperationError(
				this.getNode(),
				'Admin resource requires credentials set to Admin Token',
			);
		}

		for (let i = 0; i < items.length; i++) {
			try {
				let responseData: IDataObject | IDataObject[];

				// ========================================
				//             ADMIN
				// ========================================
				if (resource === 'admin') {
					// Users
					if (operation === 'listUsers') {
						responseData = await fzapAdminApiRequest.call(this, 'GET', '/admin/users');
					}

					else if (operation === 'getUser') {
						const userId = this.getNodeParameter('userId', i) as string;
						responseData = await fzapAdminApiRequest.call(this, 'GET', `/admin/users/${userId}`);
					}

					else if (operation === 'createUser') {
						const userName = this.getNodeParameter('userName', i) as string;
						const userToken = this.getNodeParameter('userToken', i) as string;
						const additionalFields = this.getNodeParameter('createUserFields', i, {}) as IDataObject;

						const body: IDataObject = {
							name: userName,
							token: userToken,
						};

						if (additionalFields.webhook) body.webhook = additionalFields.webhook;
						if (additionalFields.events) body.events = additionalFields.events;

						// Proxy config
						if (additionalFields.proxyEnabled || additionalFields.proxyUrl) {
							body.proxyConfig = {
								enabled: additionalFields.proxyEnabled || false,
								proxyUrl: additionalFields.proxyUrl || '',
							};
						}

						// S3 config
						if (additionalFields.s3Enabled) {
							body.s3Config = {
								enabled: true,
								endpoint: additionalFields.s3Endpoint || '',
								region: additionalFields.s3Region || '',
								bucket: additionalFields.s3Bucket || '',
								accessKey: additionalFields.s3AccessKey || '',
								secretKey: additionalFields.s3SecretKey || '',
								pathStyle: additionalFields.s3PathStyle || false,
								publicUrl: additionalFields.s3PublicUrl || '',
								mediaDelivery: additionalFields.s3MediaDelivery || 'both',
								retentionDays: additionalFields.s3RetentionDays || 30,
							};
						}

						responseData = await fzapAdminApiRequest.call(this, 'POST', '/admin/users', body);
					}

					else if (operation === 'deleteUser') {
						const userId = this.getNodeParameter('userId', i) as string;
						responseData = await fzapAdminApiRequest.call(this, 'DELETE', `/admin/users/${userId}`);
					}

					else if (operation === 'deleteUserFull') {
						const userId = this.getNodeParameter('userId', i) as string;
						responseData = await fzapAdminApiRequest.call(this, 'DELETE', `/admin/users/${userId}/full`);
					}

					// Folders
					else if (operation === 'listFolders') {
						const parentId = this.getNodeParameter('parentId', i, '') as string;
						const query: IDataObject = {};
						if (parentId) {
							query.parentId = parentId;
						}
						responseData = await fzapAdminApiRequest.call(this, 'GET', '/admin/folders', {}, query);
					}

					else if (operation === 'createFolder') {
						const folderName = this.getNodeParameter('folderName', i) as string;
						const folderToken = this.getNodeParameter('folderToken', i) as string;
						const additionalFields = this.getNodeParameter('createFolderFields', i, {}) as IDataObject;

						const body: IDataObject = { name: folderName, token: folderToken };

						if (additionalFields.description) body.description = additionalFields.description;
						if (additionalFields.color) body.color = additionalFields.color;
						if (additionalFields.parentId) body.parentId = additionalFields.parentId;
						if (additionalFields.displayOrder !== undefined) body.displayOrder = additionalFields.displayOrder;

						responseData = await fzapAdminApiRequest.call(this, 'POST', '/admin/folders', body);
					}

					else if (operation === 'getFolder') {
						const folderId = this.getNodeParameter('folderId', i) as string;
						responseData = await fzapAdminApiRequest.call(this, 'GET', `/admin/folders/${folderId}`);
					}

					else if (operation === 'updateFolder') {
						const folderId = this.getNodeParameter('folderId', i) as string;
						const updateFields = this.getNodeParameter('updateFolderFields', i, {}) as IDataObject;

						const body: IDataObject = {};
						if (updateFields.name) body.name = updateFields.name;
						if (updateFields.token) body.token = updateFields.token;
						if (updateFields.description) body.description = updateFields.description;
						if (updateFields.color) body.color = updateFields.color;
						if (updateFields.parentId) body.parentId = updateFields.parentId;
						if (updateFields.displayOrder !== undefined) body.displayOrder = updateFields.displayOrder;

						responseData = await fzapAdminApiRequest.call(this, 'PUT', `/admin/folders/${folderId}`, body);
					}

					else if (operation === 'deleteFolder') {
						const folderId = this.getNodeParameter('folderId', i) as string;
						responseData = await fzapAdminApiRequest.call(this, 'DELETE', `/admin/folders/${folderId}`);
					}

					else if (operation === 'getFolderInstances') {
						const folderId = this.getNodeParameter('folderId', i) as string;
						responseData = await fzapAdminApiRequest.call(this, 'GET', `/admin/folders/${folderId}/instances`);
					}

					else if (operation === 'updateFolderOrder') {
						const folderOrdersJson = this.getNodeParameter('folderOrders', i) as string;
						const folderOrders = parseJsonField(folderOrdersJson, 'Folder Orders (JSON)');
						responseData = await fzapAdminApiRequest.call(this, 'PATCH', '/admin/folders/order', {
							folderOrders,
						});
					}

					else if (operation === 'moveInstanceToFolder') {
						const instanceId = this.getNodeParameter('instanceId', i) as string;
						const folderId = this.getNodeParameter('moveTargetFolderId', i, '') as string;
						const body: IDataObject = {};
						if (folderId) {
							body.folderId = folderId;
						}
						responseData = await fzapAdminApiRequest.call(
							this,
							'PATCH',
							`/admin/instances/${instanceId}/folder`,
							body,
						);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             SESSION
				// ========================================
				else if (resource === 'session') {
					if (operation === 'connect') {
						const options = this.getNodeParameter('options', i, {}) as IDataObject;
						const body: IDataObject = {};

						if (options.subscribe) {
							body.subscribe = options.subscribe;
						}
						if (options.immediate !== undefined) {
							body.immediate = options.immediate;
						}

						responseData = await fzapApiRequest.call(this, 'POST', '/session/connect', body, i);
					}

					else if (operation === 'disconnect') {
						responseData = await fzapApiRequest.call(this, 'POST', '/session/disconnect', i);
					}

					else if (operation === 'logout') {
						responseData = await fzapApiRequest.call(this, 'POST', '/session/logout', i);
					}

					else if (operation === 'getCallRejectionConfig') {
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/session/call-rejection/config',
							i,
						);
					}

					else if (operation === 'setCallRejectionConfig') {
						const enabled = this.getNodeParameter('callRejectionEnabled', i) as boolean;
						const rejectionMessage = this.getNodeParameter('callRejectionMessage', i, '') as string;

						const body: IDataObject = { enabled };
						if (rejectionMessage) {
							body.rejectionMessage = rejectionMessage;
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/session/call-rejection/config',
							body,
							i,
						);
					}

					else if (operation === 'getStatus') {
						responseData = await fzapApiRequest.call(this, 'GET', '/session/status', i);
					}

					else if (operation === 'getQr') {
						responseData = await fzapApiRequest.call(this, 'GET', '/session/qr', i);
					}

					else if (operation === 'pairPhone') {
						const phone = this.getNodeParameter('phone', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/session/pairphone',
							{ phone },
							i,
						);
					}

					else if (operation === 'establishSession') {
						const phone = this.getNodeParameter('phone', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/session/establish-session',
							{ phone },
							i,
						);
					}

					else if (operation === 'forceSession') {
						const phone = this.getNodeParameter('phone', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/session/force-session',
							{ phone },
							i,
						);
					}

					else if (operation === 'setProxyConfig') {
						const proxyUrl = this.getNodeParameter('proxyUrl', i) as string;
						const enabled = this.getNodeParameter('proxyEnabled', i) as boolean;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/session/proxy',
							{ proxyUrl, enabled },
							i,
						);
					}

					else if (operation === 'testProxyConfig') {
						const proxyUrl = this.getNodeParameter('proxyUrl', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/session/proxy/test',
							{ proxyUrl },
							i,
						);
					}

					else if (operation === 'getS3Config') {
						responseData = await fzapApiRequest.call(this, 'GET', '/session/s3/config', i);
					}

					else if (operation === 'getS3Status') {
						responseData = await fzapApiRequest.call(this, 'GET', '/session/s3/status', i);
					}

					else if (operation === 'setS3Config') {
						const s3Config = this.getNodeParameter('s3Config', i) as IDataObject;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/session/s3/config',
							s3Config,
							i,
						);
					}

					else if (operation === 'testS3Config') {
						responseData = await fzapApiRequest.call(this, 'POST', '/session/s3/test', i);
					}

					else if (operation === 'deleteS3Config') {
						responseData = await fzapApiRequest.call(this, 'DELETE', '/session/s3/config', i);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             CHAT
				// ========================================
				else if (resource === 'chat') {
					if (operation === 'sendText') {
						const phone = this.getNodeParameter('phone', i) as string;
						const text = this.getNodeParameter('text', i) as string;
						const options = this.getNodeParameter('options', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, body: text };

						// Optional fields from API spec
						if (options.id) requestBody.id = options.id;
						if (options.typingTime) requestBody.delay = options.typingTime;
						if (options.linkPreview) requestBody.linkPreview = options.linkPreview;
						if (options.mentionAll) requestBody.mentionAll = options.mentionAll;
						if (options.check) requestBody.check = options.check;

						// Build contextInfo for replies and mentions
						const contextInfo: IDataObject = {};
						applyReplyTo(contextInfo, options);
						if (options.mentionedJid) {
							const jids = (options.mentionedJid as string).split(',').map((jid) => jid.trim()).filter(Boolean);
							if (jids.length > 0) contextInfo.mentionedJid = jids;
						}
						if (Object.keys(contextInfo).length > 0) {
							requestBody.contextInfo = contextInfo;
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/text',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendImage') {
						const phone = this.getNodeParameter('phone', i) as string;
						const image = this.getNodeParameter('image', i) as string;
						const options = this.getNodeParameter('options', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, image };

						if (options.caption) requestBody.caption = options.caption;
						if (options.id) requestBody.id = options.id;
						if (options.typingTime) requestBody.delay = options.typingTime;
						if (options.check !== undefined) requestBody.check = options.check;
						if (options.viewOnce !== undefined) requestBody.viewOnce = options.viewOnce;
						if (options.fileName) requestBody.fileName = options.fileName;
						if (options.mimeType) requestBody.mimeType = options.mimeType;
						if (options.mentionAll !== undefined) requestBody.mentionAll = options.mentionAll;

						// Build contextInfo for replies and mentions
						const contextInfo: IDataObject = {};
						applyReplyTo(contextInfo, options);
						if (options.mentionedJid) {
							const jids = (options.mentionedJid as string).split(',').map((jid) => jid.trim()).filter(Boolean);
							if (jids.length > 0) contextInfo.mentionedJid = jids;
						}
						if (Object.keys(contextInfo).length > 0) {
							requestBody.contextInfo = contextInfo;
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/image',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendAudio') {
						const phone = this.getNodeParameter('phone', i) as string;
						const audio = this.getNodeParameter('audio', i) as string;
						const options = this.getNodeParameter('options', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, audio };

						if (options.ptt !== undefined) requestBody.ptt = options.ptt;
						if (options.id) requestBody.id = options.id;
						if (options.typingTime) requestBody.delay = options.typingTime;
						if (options.check !== undefined) requestBody.check = options.check;
						if (options.viewOnce !== undefined) requestBody.viewOnce = options.viewOnce;
						if (options.fileName) requestBody.fileName = options.fileName;
						if (options.mimeType) requestBody.mimeType = options.mimeType;
						if (options.mentionAll !== undefined) requestBody.mentionAll = options.mentionAll;

						// Build contextInfo for replies and mentions
						const contextInfo: IDataObject = {};
						applyReplyTo(contextInfo, options);
						if (options.mentionedJid) {
							const jids = (options.mentionedJid as string).split(',').map((jid) => jid.trim()).filter(Boolean);
							if (jids.length > 0) contextInfo.mentionedJid = jids;
						}
						if (Object.keys(contextInfo).length > 0) {
							requestBody.contextInfo = contextInfo;
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/audio',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendDocument') {
						const phone = this.getNodeParameter('phone', i) as string;
						const document = this.getNodeParameter('document', i) as string;
						const filename = this.getNodeParameter('filename', i) as string;
						const options = this.getNodeParameter('options', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, document, fileName: filename };

						if (options.caption) requestBody.caption = options.caption;
						if (options.id) requestBody.id = options.id;
						if (options.typingTime) requestBody.delay = options.typingTime;
						if (options.check !== undefined) requestBody.check = options.check;
						if (options.mimeType) requestBody.mimeType = options.mimeType;
						if (options.mentionAll !== undefined) requestBody.mentionAll = options.mentionAll;

						// Build contextInfo for replies and mentions
						const contextInfo: IDataObject = {};
						applyReplyTo(contextInfo, options);
						if (options.mentionedJid) {
							const jids = (options.mentionedJid as string).split(',').map((jid) => jid.trim()).filter(Boolean);
							if (jids.length > 0) contextInfo.mentionedJid = jids;
						}
						if (Object.keys(contextInfo).length > 0) {
							requestBody.contextInfo = contextInfo;
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/document',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendVideo') {
						const phone = this.getNodeParameter('phone', i) as string;
						const video = this.getNodeParameter('video', i) as string;
						const options = this.getNodeParameter('videoOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, video };

						if (options.caption) requestBody.caption = options.caption;
						if (options.fileName) requestBody.fileName = options.fileName;
						if (options.id) requestBody.id = options.id;
						if (options.mimeType) requestBody.mimeType = options.mimeType;
						if (options.viewOnce !== undefined) requestBody.viewOnce = options.viewOnce;
						if (options.jpegThumbnail) requestBody.jpegThumbnail = options.jpegThumbnail;
						if (options.check !== undefined) requestBody.check = options.check;
						if (options.mentionAll !== undefined) requestBody.mentionAll = options.mentionAll;

						// Build contextInfo for replies and mentions
						const videoContextInfo: IDataObject = {};
						applyReplyTo(videoContextInfo, options);
						if (options.mentionedJid) {
							const jids = (options.mentionedJid as string).split(',').map((jid) => jid.trim()).filter(Boolean);
							if (jids.length > 0) videoContextInfo.mentionedJid = jids;
						}
						if (Object.keys(videoContextInfo).length > 0) {
							requestBody.contextInfo = videoContextInfo;
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/video',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendSticker') {
						const phone = this.getNodeParameter('phone', i) as string;
						const sticker = this.getNodeParameter('sticker', i) as string;
						const options = this.getNodeParameter('stickerOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, sticker };

						if (options.id) requestBody.id = options.id;
						if (options.pngThumbnail) requestBody.pngThumbnail = options.pngThumbnail;
						if (options.check !== undefined) requestBody.check = options.check;
						if (options.mentionAll !== undefined) requestBody.mentionAll = options.mentionAll;

						// Build contextInfo for replies and mentions
						const stickerContextInfo: IDataObject = {};
						applyReplyTo(stickerContextInfo, options);
						if (options.mentionedJid) {
							const jids = (options.mentionedJid as string).split(',').map((jid) => jid.trim()).filter(Boolean);
							if (jids.length > 0) stickerContextInfo.mentionedJid = jids;
						}
						if (Object.keys(stickerContextInfo).length > 0) {
							requestBody.contextInfo = stickerContextInfo;
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/sticker',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendContact') {
						const phone = this.getNodeParameter('phone', i) as string;
						const name = this.getNodeParameter('contactName', i) as string;
						const vcard = this.getNodeParameter('vcard', i) as string;
						const options = this.getNodeParameter('contactOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, name, vcard };

						if (options.id) requestBody.id = options.id;
						if (options.check !== undefined) requestBody.check = options.check;

						// Build contextInfo for replies and mentions
						const contactContextInfo: IDataObject = {};
						applyReplyTo(contactContextInfo, options);
						if (options.mentionedJid) {
							const jids = (options.mentionedJid as string).split(',').map((jid) => jid.trim()).filter(Boolean);
							if (jids.length > 0) contactContextInfo.mentionedJid = jids;
						}
						if (Object.keys(contactContextInfo).length > 0) {
							requestBody.contextInfo = contactContextInfo;
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/contact',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendLocation') {
						const phone = this.getNodeParameter('phone', i) as string;
						const latitude = this.getNodeParameter('latitude', i) as number;
						const longitude = this.getNodeParameter('longitude', i) as number;
						const name = this.getNodeParameter('locationName', i, '') as string;
						const address = this.getNodeParameter('locationAddress', i, '') as string;
						const url = this.getNodeParameter('locationUrl', i, '') as string;
						const options = this.getNodeParameter('locationOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, latitude, longitude };
						if (name) requestBody.name = name;
						if (address) requestBody.address = address;
						if (url) requestBody.url = url;
						if (options.id) requestBody.id = options.id;
						if (options.check !== undefined) requestBody.check = options.check;

						// Build contextInfo for replies and mentions
						const locationContextInfo: IDataObject = {};
						applyReplyTo(locationContextInfo, options);
						if (options.mentionedJid) {
							const jids = (options.mentionedJid as string).split(',').map((jid) => jid.trim()).filter(Boolean);
							if (jids.length > 0) locationContextInfo.mentionedJid = jids;
						}
						if (Object.keys(locationContextInfo).length > 0) {
							requestBody.contextInfo = locationContextInfo;
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/location',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendPoll') {
						const group = this.getNodeParameter('groupJid', i) as string;
						const header = this.getNodeParameter('pollHeader', i) as string;
						const optionsInput = this.getNodeParameter('pollOptions', i) as string;
						const options = splitCommaList(optionsInput);
						const pollOptions = this.getNodeParameter('pollAdditionalOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = {
							group,
							header,
							options,
						};

						if (pollOptions.id) requestBody.id = pollOptions.id;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/poll',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendButtons') {
						const phone = this.getNodeParameter('phone', i) as string;
						const buttonsList = this.getNodeParameter('buttonsList', i, {}) as IDataObject;
						const buttonsOptions = this.getNodeParameter('buttonsOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone };

						// Main fields
						const mode = this.getNodeParameter('buttonsMode', i, 'interactive') as string;
						const header = this.getNodeParameter('buttonsHeader', i, '') as string;
						const text = this.getNodeParameter('buttonsText', i, '') as string;
						const footer = this.getNodeParameter('buttonsFooter', i, '') as string;
						const mediaType = this.getNodeParameter('buttonsMediaType', i, 'none') as string;

						if (mode) requestBody.mode = mode;
						if (header) requestBody.header = header;
						if (text) requestBody.text = text;
						if (footer) requestBody.footer = footer;

						// Media (based on selector)
						if (mediaType === 'image') {
							const image = this.getNodeParameter('buttonsImage', i, '') as string;
							if (image) requestBody.image = image;
						} else if (mediaType === 'video') {
							const video = this.getNodeParameter('buttonsVideo', i, '') as string;
							if (video) requestBody.video = video;
						}

						// Optional fields from buttonsOptions
						if (buttonsOptions.title) requestBody.title = buttonsOptions.title;
						if (buttonsOptions.caption) requestBody.caption = buttonsOptions.caption;
						if (buttonsOptions.id) requestBody.id = buttonsOptions.id;
						if (buttonsOptions.mimeType) requestBody.mimeType = buttonsOptions.mimeType;
						if (buttonsOptions.fileName) requestBody.fileName = buttonsOptions.fileName;
						if (buttonsOptions.check !== undefined) requestBody.check = buttonsOptions.check;

						// Build contextInfo for replies and mentions
						const buttonsContextInfo: IDataObject = {};
						applyReplyTo(buttonsContextInfo, buttonsOptions);
						if (buttonsOptions.mentionedJid) {
							const jids = (buttonsOptions.mentionedJid as string).split(',').map((jid) => jid.trim()).filter(Boolean);
							if (jids.length > 0) buttonsContextInfo.mentionedJid = jids;
						}
						if (Object.keys(buttonsContextInfo).length > 0) {
							requestBody.contextInfo = buttonsContextInfo;
						}

						// v1 hides the JSON inside Options and lets it silently win over the visual
						// editor. v2 asks which one to use.
						const buttonsVersion = this.getNode().typeVersion;
						let buttonsJson = '';
						if (buttonsVersion >= 2) {
							const buttonsSpecifyMode = this.getNodeParameter('buttonsSpecifyMode', i, 'fields') as string;
							if (buttonsSpecifyMode === 'json') {
								buttonsJson = this.getNodeParameter('buttonsListJson', i, '') as string;
							}
						} else {
							buttonsJson = (buttonsOptions.buttonsJson as string) || '';
						}

						if (buttonsJson) {
							requestBody.buttons = parseJsonField(buttonsJson, 'Buttons (JSON)');
						} else if (buttonsList.buttons && Array.isArray(buttonsList.buttons)) {
							// Process visual button editor
							const buttons = (buttonsList.buttons as IDataObject[]).map((btn) => {
								const button: IDataObject = {};
								if (btn.buttonText) button.buttonText = btn.buttonText;
								if (btn.buttonId) button.buttonId = btn.buttonId;
								if (btn.type && btn.type !== 'quickReply') button.type = btn.type;
								if (btn.url) button.url = btn.url;
								if (btn.phoneNumber) button.phoneNumber = btn.phoneNumber;
								if (btn.copyCode) button.copyCode = btn.copyCode;
								// Use buttonText as copyCodeText for copy type
								if (btn.type === 'copy' && btn.buttonText) button.copyCodeText = btn.buttonText;
								return button;
							});
							if (buttons.length > 0) {
								requestBody.buttons = buttons;
							}
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/buttons',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendCarousel') {
						const phone = this.getNodeParameter('phone', i) as string;
						const header = this.getNodeParameter('carouselHeader', i, '') as string;
						const body = this.getNodeParameter('carouselBody', i) as string;
						const footer = this.getNodeParameter('carouselFooter', i, '') as string;
						const cardsMode = this.getNodeParameter('carouselCardsMode', i, 'fields') as string;
						const carouselOptions = this.getNodeParameter('carouselOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, body };

						if (header) requestBody.header = header;
						if (footer) requestBody.footer = footer;
						if (carouselOptions.carouselType) requestBody.carouselType = carouselOptions.carouselType;
						if (carouselOptions.messageVersion) requestBody.messageVersion = carouselOptions.messageVersion;
						if (carouselOptions.id) requestBody.id = carouselOptions.id;
						if (carouselOptions.async !== undefined) requestBody.async = carouselOptions.async;

						if (cardsMode === 'json') {
							const cardsJson = this.getNodeParameter('carouselCardsJson', i, '') as string;
							requestBody.cards = parseJsonField(cardsJson, 'Cards (JSON)');
						} else {
							const carouselCards = this.getNodeParameter('carouselCards', i, {}) as IDataObject;
							if (carouselCards.cards && Array.isArray(carouselCards.cards)) {
								const cards = (carouselCards.cards as IDataObject[]).map((card) => {
									const c: IDataObject = {};
									if (card.header) c.header = card.header;
									if (card.body) c.body = card.body;
									if (card.footer) c.footer = card.footer;

									if (card.headerType === 'image' && card.image) {
										c.headerType = 'image';
										c.image = card.image;
									} else if (card.headerType === 'video' && card.video) {
										c.headerType = 'video';
										c.video = card.video;
									} else if (card.header) {
										c.headerType = 'text';
									}

									const cardButtons = card.buttons as IDataObject;
									if (cardButtons?.items && Array.isArray(cardButtons.items)) {
										c.buttons = (cardButtons.items as IDataObject[]).map((btn) => {
											const b: IDataObject = {};
											if (btn.buttonText) b.buttonText = btn.buttonText;
											if (btn.type) b.type = btn.type;
											if (btn.buttonId) b.buttonId = btn.buttonId;
											if (btn.url) b.url = btn.url;
											if (btn.copyCode) b.copyCode = btn.copyCode;
											if (btn.phoneNumber) b.phoneNumber = btn.phoneNumber;
											return b;
										});
									}
									return c;
								});
								if (cards.length > 0) {
									requestBody.cards = cards;
								}
							}
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/carousel',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendPix') {
						const phone = this.getNodeParameter('phone', i) as string;
						const keyType = this.getNodeParameter('pixKeyType', i) as string;
						const key = this.getNodeParameter('pixKey', i) as string;
						const name = this.getNodeParameter('pixName', i, '') as string;
						const pixOptions = this.getNodeParameter('pixOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, keyType, key };

						if (name) requestBody.name = name;
						if (pixOptions.currency) requestBody.currency = pixOptions.currency;
						if (pixOptions.amount) requestBody.amount = pixOptions.amount;
						if (pixOptions.description) requestBody.description = pixOptions.description;
						if (pixOptions.instructions) requestBody.instructions = pixOptions.instructions;
						if (pixOptions.buttonParamsJSON) {
							requestBody.buttonParams = parseJsonField(
								pixOptions.buttonParamsJSON as string,
								'Button Params (JSON)',
							);
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/pix',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendButtonsReply') {
						const phone = this.getNodeParameter('phone', i) as string;
						const stanzaId = this.getNodeParameter('buttonsReplyStanzaId', i) as string;
						const selectedButtonId = this.getNodeParameter('buttonsReplySelectedButtonId', i, '') as string;
						const selectedDisplayText = this.getNodeParameter('buttonsReplySelectedDisplayText', i, '') as string;
						const kind = this.getNodeParameter('buttonsReplyKind', i, 'legacy') as string;
						const buttonsReplyOptions = this.getNodeParameter('buttonsReplyOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, stanzaId, kind };

						if (selectedButtonId) requestBody.selectedButtonId = selectedButtonId;
						if (selectedDisplayText) requestBody.selectedDisplayText = selectedDisplayText;
						if (buttonsReplyOptions.participant) requestBody.participant = buttonsReplyOptions.participant;
						if (buttonsReplyOptions.cardIndex) requestBody.cardIndex = buttonsReplyOptions.cardIndex;
						if (buttonsReplyOptions.id) requestBody.id = buttonsReplyOptions.id;
						if (buttonsReplyOptions.async !== undefined) requestBody.async = buttonsReplyOptions.async;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/buttons/reply',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendPollVote') {
						const pollId = this.getNodeParameter('pollVoteId', i) as string;
						const optionsInput = this.getNodeParameter('pollVoteOptions', i) as string;
						const options = splitCommaList(optionsInput);
						const pollVoteOptions = this.getNodeParameter('pollVoteAdditionalOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { pollId, options };

						if (pollVoteOptions.id) requestBody.id = pollVoteOptions.id;
						if (pollVoteOptions.async !== undefined) requestBody.async = pollVoteOptions.async;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/poll/vote',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendRing') {
						const phone = this.getNodeParameter('phone', i) as string;
						const ringOptions = this.getNodeParameter('ringOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone };

						if (ringOptions.check !== undefined) requestBody.check = ringOptions.check;
						if (ringOptions.durationSeconds) requestBody.durationSeconds = ringOptions.durationSeconds;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/ring',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendList') {
						const phone = this.getNodeParameter('phone', i) as string;
						const buttonText = this.getNodeParameter('listButtonText', i) as string;
						const description = this.getNodeParameter('listDescription', i, '') as string;
						const title = this.getNodeParameter('listTitle', i, '') as string;
						const footer = this.getNodeParameter('listFooter', i, '') as string;
						const listSections = this.getNodeParameter('listSections', i, {}) as IDataObject;
						const listOptions = this.getNodeParameter('listOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = { phone, buttonText };

						if (description) requestBody.text = description;
						if (title) requestBody.title = title;
						if (footer) requestBody.footer = footer;

						// Options
						if (listOptions.id) requestBody.id = listOptions.id;
						if (listOptions.check !== undefined) requestBody.check = listOptions.check;

						// Build contextInfo for replies and mentions
						const listContextInfo: IDataObject = {};
						applyReplyTo(listContextInfo, listOptions);
						if (listOptions.mentionedJid) {
							const jids = (listOptions.mentionedJid as string).split(',').map((jid) => jid.trim()).filter(Boolean);
							if (jids.length > 0) listContextInfo.mentionedJid = jids;
						}
						if (Object.keys(listContextInfo).length > 0) {
							requestBody.contextInfo = listContextInfo;
						}

						// v1 hides the JSON inside Options and lets it silently win over the visual
						// editor. v2 asks which one to use.
						const listVersion = this.getNode().typeVersion;
						let listSectionsJson = '';
						if (listVersion >= 2) {
							const listSpecifyMode = this.getNodeParameter('listSpecifyMode', i, 'fields') as string;
							if (listSpecifyMode === 'json') {
								listSectionsJson = this.getNodeParameter('listSectionsSourceJson', i, '') as string;
							}
						} else {
							listSectionsJson = (listOptions.listSectionsJson as string) || '';
						}

						if (listSectionsJson) {
							requestBody.sections = parseJsonField(listSectionsJson, 'Sections (JSON)');
						} else if (listSections.sections && Array.isArray(listSections.sections)) {
							// Process visual section editor
							const sections = (listSections.sections as IDataObject[]).map((section) => {
								const sec: IDataObject = {};
								if (section.title) sec.title = section.title;

								// Process rows within section
								const rowsData = section.rows as IDataObject;
								if (rowsData?.items && Array.isArray(rowsData.items)) {
									sec.rows = (rowsData.items as IDataObject[]).map((row) => {
										const r: IDataObject = {};
										if (row.title) r.title = row.title;
										if (row.desc) r.desc = row.desc;
										if (row.rowId) r.rowId = row.rowId;
										return r;
									});
								}
								return sec;
							});
							if (sections.length > 0) {
								requestBody.sections = sections;
							}
						}

						// Legacy flat list
						if (listOptions.listItemsJson) {
							requestBody.list = parseJsonField(listOptions.listItemsJson as string, 'List (JSON)');
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/list',
							requestBody,
							i,
						);
					}

					else if (operation === 'sendTemplate') {
						const phone = this.getNodeParameter('phone', i) as string;
						const templateName = this.getNodeParameter('templateName', i) as string;
						const languageCode = this.getNodeParameter('templateLanguageCode', i) as string;
						const templateVariables = this.getNodeParameter(
							'templateVariableValues',
							i,
							{},
						) as IDataObject;
						const templateComponents = this.getNodeParameter(
							'templateComponents',
							i,
							{},
						) as IDataObject;
						const templateComponentsJson = this.getNodeParameter(
							'templateComponentsJson',
							i,
							'',
						) as string;
						const templateOptions = this.getNodeParameter('templateOptions', i, {}) as IDataObject;

						const requestBody: IDataObject = {
							phone,
							templateName,
							languageCode,
						};

						// v1 shows all three inputs at once and resolves them by precedence
						// (JSON > variables > manual components). v2 asks which one to use.
						const templateVersion = this.getNode().typeVersion;
						const templateMode =
							templateVersion >= 2
								? (this.getNodeParameter('templateSpecifyMode', i, 'variables') as string)
								: '';
						const templateUseJson =
							templateVersion >= 2 ? templateMode === 'json' : Boolean(templateComponentsJson);
						const templateUseVariables =
							templateVersion >= 2 ? templateMode === 'variables' : true;
						const templateUseComponents =
							templateVersion >= 2 ? templateMode === 'components' : true;

						if (templateUseJson) {
							requestBody.components = parseJsonField(
								templateComponentsJson,
								'Template Components (JSON)',
							);
						} else if (templateUseVariables) {
							const rawVarEntries = (templateVariables.variables as IDataObject[]) || [];
							const seenSlots = new Set<string>();
							for (const rawVar of rawVarEntries) {
								const slot = String((rawVar as IDataObject).slot ?? '');
								if (!slot) continue;
								if (seenSlots.has(slot)) {
									const slotParts = slot.split('|');
									const slotLabel = slotParts.length > 3
										? `${slotParts[0]} · {{${slotParts[3]}}} · ${slotParts[1]}`
										: slot;
									throw new NodeOperationError(
										this.getNode(),
										`Duplicate template variable: "${slotLabel}" is configured more than once. Each slot can only be filled once.`,
										{ itemIndex: i },
									);
								}
								seenSlots.add(slot);
							}

							const inferredComponents =
								buildTemplateComponentsFromVariables(templateVariables);
							if (inferredComponents.length > 0) {
								requestBody.components = inferredComponents;
							} else if (templateUseComponents) {
								// v1 only: no inferred slots, so fall back to the manual editor.
								const builtComponents = buildTemplateComponents(templateComponents);
								if (builtComponents.length > 0) {
									requestBody.components = builtComponents;
								}
							}
						} else if (templateUseComponents) {
							const builtComponents = buildTemplateComponents(templateComponents);
							if (builtComponents.length > 0) {
								requestBody.components = builtComponents;
							}
						}
						if (templateOptions.id) requestBody.id = templateOptions.id;
						if (templateOptions.stanzaId) requestBody.stanzaId = templateOptions.stanzaId;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/template',
							requestBody,
							i,
						);
					}

					else if (operation === 'listTemplates') {
						responseData = await fzapApiRequest.call(this, 'GET', '/chat/templates', i);
					}

					else if (operation === 'downloadImage') {
						const downloadPayload: IDataObject = {
							url: this.getNodeParameter('downloadUrl', i) as string,
							mediaKey: this.getNodeParameter('downloadMediaKey', i) as string,
							mimeType: this.getNodeParameter('downloadMimeType', i) as string,
							fileSha256: this.getNodeParameter('downloadFileSha256', i) as string,
							fileLength: this.getNodeParameter('downloadFileLength', i) as number,
						};

						const directPath = this.getNodeParameter('downloadDirectPath', i, '') as string;
						const fileEncSha256 = this.getNodeParameter('downloadFileEncSha256', i, '') as string;
						const generateLink = this.getNodeParameter('downloadGenerateLink', i) as boolean;

						if (directPath) downloadPayload.directPath = directPath;
						if (fileEncSha256) downloadPayload.fileEncSha256 = fileEncSha256;
						if (generateLink !== undefined) downloadPayload.generateLink = generateLink;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/downloadimage',
							downloadPayload,
							i,
						);
					}

					else if (operation === 'downloadAudio') {
						const downloadPayload: IDataObject = {
							url: this.getNodeParameter('downloadUrl', i) as string,
							mediaKey: this.getNodeParameter('downloadMediaKey', i) as string,
							mimeType: this.getNodeParameter('downloadMimeType', i) as string,
							fileSha256: this.getNodeParameter('downloadFileSha256', i) as string,
							fileLength: this.getNodeParameter('downloadFileLength', i) as number,
						};

						const directPath = this.getNodeParameter('downloadDirectPath', i, '') as string;
						const fileEncSha256 = this.getNodeParameter('downloadFileEncSha256', i, '') as string;
						const generateLink = this.getNodeParameter('downloadGenerateLink', i) as boolean;

						if (directPath) downloadPayload.directPath = directPath;
						if (fileEncSha256) downloadPayload.fileEncSha256 = fileEncSha256;
						if (generateLink !== undefined) downloadPayload.generateLink = generateLink;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/downloadaudio',
							downloadPayload,
							i,
						);
					}

					else if (operation === 'downloadDocument') {
						const downloadPayload: IDataObject = {
							url: this.getNodeParameter('downloadUrl', i) as string,
							mediaKey: this.getNodeParameter('downloadMediaKey', i) as string,
							mimeType: this.getNodeParameter('downloadMimeType', i) as string,
							fileSha256: this.getNodeParameter('downloadFileSha256', i) as string,
							fileLength: this.getNodeParameter('downloadFileLength', i) as number,
						};

						const directPath = this.getNodeParameter('downloadDirectPath', i, '') as string;
						const fileEncSha256 = this.getNodeParameter('downloadFileEncSha256', i, '') as string;
						const generateLink = this.getNodeParameter('downloadGenerateLink', i) as boolean;

						if (directPath) downloadPayload.directPath = directPath;
						if (fileEncSha256) downloadPayload.fileEncSha256 = fileEncSha256;
						if (generateLink !== undefined) downloadPayload.generateLink = generateLink;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/downloaddocument',
							downloadPayload,
							i,
						);
					}

					else if (operation === 'downloadVideo') {
						const downloadPayload: IDataObject = {
							url: this.getNodeParameter('downloadUrl', i) as string,
							mediaKey: this.getNodeParameter('downloadMediaKey', i) as string,
							mimeType: this.getNodeParameter('downloadMimeType', i) as string,
							fileSha256: this.getNodeParameter('downloadFileSha256', i) as string,
							fileLength: this.getNodeParameter('downloadFileLength', i) as number,
						};

						const directPath = this.getNodeParameter('downloadDirectPath', i, '') as string;
						const fileEncSha256 = this.getNodeParameter('downloadFileEncSha256', i, '') as string;
						const generateLink = this.getNodeParameter('downloadGenerateLink', i) as boolean;

						if (directPath) downloadPayload.directPath = directPath;
						if (fileEncSha256) downloadPayload.fileEncSha256 = fileEncSha256;
						if (generateLink !== undefined) downloadPayload.generateLink = generateLink;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/downloadvideo',
							downloadPayload,
							i,
						);
					}

					else if (operation === 'edit') {
						const messageId = this.getNodeParameter('messageId', i) as string;
						const phone = this.getNodeParameter('chatJid', i) as string;
						const newText = this.getNodeParameter('newText', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/edit',
							{
								id: messageId,
								phone,
								body: newText,
							},
							i,
						);
					}

					else if (operation === 'delete') {
						const messageId = this.getNodeParameter('messageId', i) as string;
						const phone = this.getNodeParameter('chatJid', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/delete',
							{
								id: messageId,
								phone,
							},
							i,
						);
					}

					else if (operation === 'react') {
						const messageId = this.getNodeParameter('messageId', i) as string;
						const phone = this.getNodeParameter('chatJid', i) as string;
						const emoji = this.getNodeParameter('emoji', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/react',
							{
								id: messageId,
								phone,
								body: emoji,
							},
							i,
						);
					}

					else if (operation === 'markRead') {
						const phone = this.getNodeParameter('phone', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/mark-all-read',
							{
								phone,
							},
							i,
						);
					}

					else if (operation === 'markMessageRead') {
						const messageIdsInput = this.getNodeParameter('messageIds', i) as string;
						const chatJid = this.getNodeParameter('markReadChatJid', i) as string;
						const senderJid = this.getNodeParameter('markReadSenderJid', i, '') as string;
						const messageIds = splitCommaList(messageIdsInput);

						const body: IDataObject = {
							id: messageIds,
							chat: chatJid,
						};
						if (senderJid) body.sender = senderJid;

						responseData = await fzapApiRequest.call(this, 'POST', '/chat/markread', body, i);
					}

					else if (operation === 'archive') {
						const phone = this.getNodeParameter('phone', i) as string;
						const archiveAction = this.getNodeParameter('archiveAction', i) as string;
						const shouldArchive = archiveAction === 'archive';

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/archive',
							{
								phone,
								archive: shouldArchive,
							},
							i,
						);
					}

					else if (operation === 'mute') {
						const phone = this.getNodeParameter('phone', i) as string;
						const muteAction = this.getNodeParameter('muteAction', i) as string;
						const shouldMute = muteAction === 'mute';

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/mute',
							{
								phone,
								mute: shouldMute,
							},
							i,
						);
					}

					else if (operation === 'pin') {
						const phone = this.getNodeParameter('phone', i) as string;
						const pinAction = this.getNodeParameter('pinAction', i) as string;
						const shouldPin = pinAction === 'pin';

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/pin',
							{
								phone,
								pin: shouldPin,
							},
							i,
						);
					}

					else if (operation === 'presence') {
						const phone = this.getNodeParameter('phone', i) as string;
						const state = this.getNodeParameter('presenceState', i) as string;
						const media = this.getNodeParameter('presenceMedia', i, '') as string;

						const body: IDataObject = { phone, state };
						if (media) body.media = media;

						responseData = await fzapApiRequest.call(this, 'POST', '/chat/presence', body, i);
					}

					// ----- History -----

					else if (operation === 'listConversations') {
						const filters = this.getNodeParameter('listConversationsFilters', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/chat/conversations',
							{},
							filters,
							i,
						);
					}

					else if (operation === 'listMessages') {
						const filters = this.getNodeParameter('listMessagesFilters', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(this, 'GET', '/chat/messages', {}, filters, i);
					}

					else if (operation === 'getConversationMessages') {
						const jid = this.getNodeParameter('conversationJid', i) as string;
						const options = this.getNodeParameter('conversationMessagesOptions', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							`/chat/conversations/${encodeURIComponent(jid)}/messages`,
							{},
							options,
							i,
						);
					}

					else if (operation === 'searchConversation') {
						const jid = this.getNodeParameter('conversationJid', i) as string;
						const options = this.getNodeParameter('searchConversationOptions', i, {}) as IDataObject;
						const query: IDataObject = {
							...options,
							q: this.getNodeParameter('searchTerm', i) as string,
						};

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							`/chat/conversations/${encodeURIComponent(jid)}/search`,
							{},
							query,
							i,
						);
					}

					else if (operation === 'getMessageMedia') {
						const messageId = this.getNodeParameter('targetMessageId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							`/chat/messages/${encodeURIComponent(messageId)}/media`,
							i,
						);
					}

					else if (operation === 'exportHistory') {
						const options = this.getNodeParameter('exportHistoryOptions', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(this, 'GET', '/chat/export', {}, options, i);
					}

					else if (operation === 'getConversationAttribution') {
						const jid = this.getNodeParameter('conversationJid', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							`/chat/conversations/${encodeURIComponent(jid)}/attribution`,
							i,
						);
					}

					else if (operation === 'clearConversation') {
						const jid = this.getNodeParameter('conversationJid', i) as string;
						const options = this.getNodeParameter('conversationCleanupOptions', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							`/chat/conversations/${encodeURIComponent(jid)}/clear`,
							options,
							i,
						);
					}

					else if (operation === 'deleteConversation') {
						const jid = this.getNodeParameter('conversationJid', i) as string;
						const options = this.getNodeParameter('conversationCleanupOptions', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							`/chat/conversations/${encodeURIComponent(jid)}/delete`,
							options,
							i,
						);
					}

					// ----- Local labels -----

					else if (operation === 'listLabels') {
						responseData = await fzapApiRequest.call(this, 'GET', '/chat/labels', i);
					}

					else if (operation === 'getConversationLabels') {
						const jid = this.getNodeParameter('conversationJid', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							`/chat/conversations/${encodeURIComponent(jid)}/labels`,
							i,
						);
					}

					else if (operation === 'setConversationLabels') {
						const jid = this.getNodeParameter('conversationJid', i) as string;
						const collection = this.getNodeParameter('conversationLabels', i, {}) as IDataObject;
						const entries = (collection.label as IDataObject[]) || [];

						const labels = entries.map((entry) => {
							const label: IDataObject = { label: entry.label };
							if (entry.color) label.color = entry.color;
							return label;
						});

						responseData = await fzapApiRequest.call(
							this,
							'PUT',
							`/chat/conversations/${encodeURIComponent(jid)}/labels`,
							{ labels },
							i,
						);
					}

					// ----- Native WhatsApp labels -----

					else if (operation === 'listWaLabels') {
						responseData = await fzapApiRequest.call(this, 'GET', '/chat/wa-labels', i);
					}

					else if (operation === 'createWaLabel' || operation === 'updateWaLabel') {
						const name = this.getNodeParameter('waLabelName', i) as string;
						const options = this.getNodeParameter('waLabelOptions', i, {}) as IDataObject;
						const body: IDataObject = { name, ...options };

						if (operation === 'createWaLabel') {
							responseData = await fzapApiRequest.call(this, 'POST', '/chat/wa-labels', body, i);
						} else {
							const labelId = this.getNodeParameter('waLabelId', i) as string;
							responseData = await fzapApiRequest.call(
								this,
								'PUT',
								`/chat/wa-labels/${encodeURIComponent(labelId)}`,
								body,
								i,
							);
						}
					}

					else if (operation === 'deleteWaLabel') {
						const labelId = this.getNodeParameter('waLabelId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'DELETE',
							`/chat/wa-labels/${encodeURIComponent(labelId)}`,
							i,
						);
					}

					else if (operation === 'getConversationWaLabels') {
						const jid = this.getNodeParameter('conversationJid', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							`/chat/conversations/${encodeURIComponent(jid)}/wa-labels`,
							i,
						);
					}

					else if (operation === 'setConversationWaLabels') {
						const jid = this.getNodeParameter('conversationJid', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'PUT',
							`/chat/conversations/${encodeURIComponent(jid)}/wa-labels`,
							{ labelIds: parseWaLabelIds(this.getNodeParameter('waLabelIds', i, '') as string) },
							i,
						);
					}

					else if (operation === 'setMessageWaLabels') {
						const messageId = this.getNodeParameter('targetMessageId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'PUT',
							`/chat/messages/${encodeURIComponent(messageId)}/wa-labels`,
							{ labelIds: parseWaLabelIds(this.getNodeParameter('waLabelIds', i, '') as string) },
							i,
						);
					}

					// ----- Message actions -----

					else if (operation === 'forward') {
						const options = this.getNodeParameter('forwardOptions', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/forward',
							{
								phone: this.getNodeParameter('phone', i) as string,
								toPhone: this.getNodeParameter('forwardToPhone', i) as string,
								id: this.getNodeParameter('forwardMessageId', i) as string,
								...options,
							},
							i,
						);
					}

					else if (operation === 'star') {
						const starAction = this.getNodeParameter('starAction', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/star',
							{
								phone: this.getNodeParameter('phone', i) as string,
								id: this.getNodeParameter('starMessageId', i) as string,
								starred: starAction === 'star',
							},
							i,
						);
					}

					else if (operation === 'unread') {
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/unread',
							{ phone: this.getNodeParameter('phone', i) as string },
							i,
						);
					}

					else if (operation === 'pinMessage') {
						const pinAction = this.getNodeParameter('pinMessageAction', i) as string;
						const shouldPin = pinAction === 'pin';

						const body: IDataObject = {
							phone: this.getNodeParameter('phone', i) as string,
							id: this.getNodeParameter('pinMessageId', i) as string,
							pinned: shouldPin,
						};

						if (shouldPin) {
							body.duration = this.getNodeParameter('pinMessageDuration', i) as string;
						}

						responseData = await fzapApiRequest.call(this, 'POST', '/chat/pin-message', body, i);
					}

					else if (operation === 'sendListReply') {
						const options = this.getNodeParameter('listReplyOptions', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/send/list/reply',
							{
								phone: this.getNodeParameter('phone', i) as string,
								stanzaId: this.getNodeParameter('listReplyStanzaId', i) as string,
								selectedRowId: this.getNodeParameter('listReplySelectedRowId', i) as string,
								...options,
							},
							i,
						);
					}

					// ----- Stickers -----

					else if (operation === 'listStickers') {
						responseData = await fzapApiRequest.call(this, 'GET', '/chat/stickers', i);
					}

					else if (operation === 'deleteSticker') {
						const sha = this.getNodeParameter('stickerSha', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'DELETE',
							`/chat/stickers/${encodeURIComponent(sha)}`,
							i,
						);
					}

					// ----- Templates -----

					else if (operation === 'createTemplate') {
						const components = parseJsonField(
							this.getNodeParameter('managedTemplateComponents', i),
							'Components',
						);

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/chat/templates',
							{
								name: this.getNodeParameter('managedTemplateName', i) as string,
								language: this.getNodeParameter('templateLanguage', i) as string,
								category: this.getNodeParameter('templateCategory', i) as string,
								components,
							},
							i,
						);
					}

					else if (operation === 'updateTemplate') {
						const templateId = this.getNodeParameter('templateId', i) as string;
						const components = parseJsonField(
							this.getNodeParameter('managedTemplateComponents', i),
							'Components',
						);

						responseData = await fzapApiRequest.call(
							this,
							'PUT',
							`/chat/templates/${encodeURIComponent(templateId)}`,
							{ components },
							i,
						);
					}

					else if (operation === 'deleteTemplate') {
						const templateId = this.getNodeParameter('templateId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'DELETE',
							`/chat/templates/${encodeURIComponent(templateId)}`,
							{ name: this.getNodeParameter('managedTemplateName', i) as string },
							i,
						);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             USER
				// ========================================
				else if (resource === 'user') {
					if (operation === 'getInfo') {
						const phonesInput = this.getNodeParameter('phones', i) as string;
						const phones = phonesInput.split(',').map((p) => p.trim());

						responseData = await fzapApiRequest.call(this, 'POST', '/user/info', { phone: phones }, i);
					}

					else if (operation === 'checkWhatsApp') {
						const phonesInput = this.getNodeParameter('phones', i) as string;
						const phones = phonesInput.split(',').map((p) => p.trim());

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/user/check',
							{ phone: phones },
							i,
						);
					}

					else if (operation === 'getLid') {
						const phone = this.getNodeParameter('lidPhone', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/user/lid/get',
							{},
							{ phone },
							i,
						);
					}

					else if (operation === 'getLidPost') {
						const phone = this.getNodeParameter('lidPhone', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/user/lid/get',
							{ phone },
							i,
						);
					}

					else if (operation === 'listLid') {
						responseData = await fzapApiRequest.call(this, 'GET', '/user/lid/list', i);
					}

					else if (operation === 'reverseLid') {
						const lid = this.getNodeParameter('lidValue', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/user/lid/reverse',
							{},
							{ lid },
							i,
						);
					}

					else if (operation === 'reverseLidPost') {
						const lid = this.getNodeParameter('lidValue', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/user/lid/reverse',
							{ lid },
							i,
						);
					}

					else if (operation === 'getAvatar') {
						const phone = this.getNodeParameter('phone', i) as string;
						const preview = this.getNodeParameter('preview', i) as boolean;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/user/avatar',
							{ phone, preview },
							i,
						);
					}

					else if (operation === 'getContacts') {
						responseData = await fzapApiRequest.call(this, 'GET', '/user/contacts', i);
					}

					else if (operation === 'setPresence') {
						const presence = this.getNodeParameter('presence', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/user/presence',
							{ type: presence },
							i,
						);
					}

					else if (operation === 'getPrivacySettings') {
						responseData = await fzapApiRequest.call(this, 'GET', '/user/privacy/settings', i);
					}

					else if (operation === 'getProfileName') {
						responseData = await fzapApiRequest.call(this, 'GET', '/user/profile/name', i);
					}

					else if (operation === 'updatePrivacySettings') {
						const privacySettings = this.getNodeParameter('privacySettings', i) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'PUT',
							'/user/privacy/settings',
							privacySettings,
							i,
						);
					}

					else if (operation === 'setProfileName') {
						const profileName = this.getNodeParameter('profileName', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'PUT',
							'/user/profile/name',
							{ pushName: profileName },
							i,
						);
					}

					else if (operation === 'setProfileStatus') {
						const statusText = this.getNodeParameter('statusText', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'PUT',
							'/user/profile/status',
							{ status: statusText },
							i,
						);
					}

					else if (operation === 'block') {
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/user/block',
							{ phone: this.getNodeParameter('blockPhone', i) as string },
							i,
						);
					}

					else if (operation === 'unblock') {
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/user/unblock',
							{ phone: this.getNodeParameter('blockPhone', i) as string },
							i,
						);
					}

					else if (operation === 'getContact') {
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/user/contact',
							{},
							{ contactId: this.getNodeParameter('contactId', i) as string },
							i,
						);
					}

					else if (operation === 'setProfileAvatar') {
						responseData = await fzapApiRequest.call(
							this,
							'PUT',
							'/user/profile/avatar',
							{ image: this.getNodeParameter('profileAvatarImage', i) as string },
							i,
						);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             WEBHOOK
				// ========================================
				else if (resource === 'webhook') {
					if (operation === 'list') {
						responseData = await fzapApiRequest.call(this, 'GET', '/webhook', i);
					}

					else if (operation === 'create') {
						const url = this.getNodeParameter('url', i) as string;
						const events = this.getNodeParameter('events', i) as string[];

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/webhook',
							{ url, events },
							i,
						);
					}

					else if (operation === 'update') {
						const webhookId = this.getNodeParameter('webhookId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;

						const body: IDataObject = {};
						if (updateFields.url) body.url = updateFields.url;
						if (updateFields.events) body.events = updateFields.events;

						responseData = await fzapApiRequest.call(
							this,
							'PUT',
							`/webhook/${webhookId}`,
							body,
							i,
						);
					}

					else if (operation === 'delete') {
						const webhookId = this.getNodeParameter('webhookId', i) as string;

						responseData = await fzapApiRequest.call(this, 'DELETE', `/webhook/${webhookId}`, i);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             CHATWOOT
				// ========================================
				else if (resource === 'chatwoot') {
					if (operation === 'configure') {
						const url = this.getNodeParameter('url', i) as string;
						const accountId = this.getNodeParameter('accountId', i) as string;
						const configOptions = this.getNodeParameter('configOptions', i, {}) as IDataObject;

						const body: IDataObject = {
							url,
							accountId,
						};

						if (configOptions.enabled !== undefined) body.enabled = configOptions.enabled;
						if (configOptions.chatwootToken) body.token = configOptions.chatwootToken;
						if (configOptions.nameInbox) body.nameInbox = configOptions.nameInbox;
						if (configOptions.chatwootInboxId !== undefined) {
							body.chatwootInboxId = configOptions.chatwootInboxId;
						}
						if (configOptions.signMsg !== undefined) body.signMsg = configOptions.signMsg;
						if (configOptions.signDelimiter) body.signDelimiter = configOptions.signDelimiter;
						if (configOptions.reopenConversation !== undefined) {
							body.reopenConversation = configOptions.reopenConversation;
						}
						if (configOptions.conversationPending !== undefined) {
							body.conversationPending = configOptions.conversationPending;
						}
						if (configOptions.mergeBrazilContacts !== undefined) {
							body.mergeBrazilContacts = configOptions.mergeBrazilContacts;
						}
						if (configOptions.ignoreJids) body.ignoreJids = configOptions.ignoreJids;
						if (configOptions.ignoreGroups !== undefined) body.ignoreGroups = configOptions.ignoreGroups;
						if (configOptions.enableTypingIndicator !== undefined) {
							body.enableTypingIndicator = configOptions.enableTypingIndicator;
						}
						if (configOptions.transcriptionEnabled !== undefined) {
							body.transcriptionEnabled = configOptions.transcriptionEnabled;
						}
						if (configOptions.transcriptionProvider) {
							body.transcriptionProvider = configOptions.transcriptionProvider;
						}
						if (configOptions.openaiApiKey) body.openaiApiKey = configOptions.openaiApiKey;
						if (configOptions.openaiModel) body.openaiModel = configOptions.openaiModel;
						if (configOptions.openaiApiBaseUrl) {
							body.openaiApiBaseUrl = configOptions.openaiApiBaseUrl;
						}
						if (configOptions.groqApiKey) body.groqApiKey = configOptions.groqApiKey;
						if (configOptions.groqModel) body.groqModel = configOptions.groqModel;
						if (configOptions.groqApiBaseUrl) {
							body.groqApiBaseUrl = configOptions.groqApiBaseUrl;
						}
						if (configOptions.proxyUrl) body.proxyUrl = configOptions.proxyUrl;
						if (configOptions.chatwootDbEnabled !== undefined) {
							body.chatwootDbEnabled = configOptions.chatwootDbEnabled;
						}
						if (configOptions.chatwootDbHost) body.chatwootDbHost = configOptions.chatwootDbHost;
						if (configOptions.chatwootDbPort !== undefined) {
							body.chatwootDbPort = configOptions.chatwootDbPort;
						}
						if (configOptions.chatwootDbName) body.chatwootDbName = configOptions.chatwootDbName;
						if (configOptions.chatwootDbUser) body.chatwootDbUser = configOptions.chatwootDbUser;
						if (configOptions.chatwootDbPass) body.chatwootDbPass = configOptions.chatwootDbPass;
						if (configOptions.messageDeliveryTimeoutSeconds !== undefined) {
							body.messageDeliveryTimeoutSeconds = configOptions.messageDeliveryTimeoutSeconds;
						}

						responseData = await fzapApiRequest.call(this, 'POST', '/chatwoot/config', body, i);
					}

					else if (operation === 'getConfig') {
						responseData = await fzapApiRequest.call(this, 'GET', '/chatwoot/config', i);
					}

					else if (operation === 'deleteConfig') {
						responseData = await fzapApiRequest.call(this, 'DELETE', '/chatwoot/config', i);
					}

					else if (operation === 'status') {
						responseData = await fzapApiRequest.call(this, 'GET', '/chatwoot/status', i);
					}

					else if (operation === 'test') {
						responseData = await fzapApiRequest.call(this, 'POST', '/chatwoot/test', i);
					}

					else if (operation === 'createInbox') {
						responseData = await fzapApiRequest.call(this, 'POST', '/chatwoot/create-inbox', i);
					}

					else if (operation === 'updateInbox') {
						responseData = await fzapApiRequest.call(this, 'PATCH', '/chatwoot/update-inbox', i);
					}

					else if (operation === 'cleanup') {
						responseData = await fzapApiRequest.call(this, 'POST', '/chatwoot/cleanup', i);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             GROUP
				// ========================================
				else if (resource === 'group') {
					if (operation === 'list') {
						responseData = await fzapApiRequest.call(this, 'GET', '/group/list', i);
					}

					else if (operation === 'getInfo') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/group/info',
							{},
							{ groupJid },
							i,
						);
					}

					else if (operation === 'getInviteLink') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						const reset = this.getNodeParameter('resetInvite', i) as boolean;
						const query: IDataObject = { groupJid };
						if (reset) query.reset = true;
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/group/invitelink',
							{},
							query,
							i,
						);
					}

					else if (operation === 'create') {
						const name = this.getNodeParameter('groupName', i) as string;
						const participantsInput = this.getNodeParameter('participants', i) as string;
						const participants = splitCommaList(participantsInput);
						const options = this.getNodeParameter('groupCreateOptions', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/create',
							{ name, participants, ...options },
							i,
						);
					}

					else if (operation === 'announce') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						const announce = this.getNodeParameter('announceEnabled', i) as boolean;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/announce',
							{ groupJid, announce },
							i,
						);
					}

					else if (operation === 'ephemeral') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						const duration = this.getNodeParameter('ephemeralDuration', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/ephemeral',
							{ groupJid, duration },
							i,
						);
					}

					else if (operation === 'inviteInfo') {
						const code = this.getNodeParameter('inviteCode', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/inviteinfo',
							{ code },
							i,
						);
					}

					else if (operation === 'join') {
						const code = this.getNodeParameter('inviteCode', i) as string;
						responseData = await fzapApiRequest.call(this, 'POST', '/group/join', { code }, i);
					}

					else if (operation === 'leave') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						responseData = await fzapApiRequest.call(this, 'POST', '/group/leave', { groupJid }, i);
					}

					else if (operation === 'locked') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						const locked = this.getNodeParameter('lockedEnabled', i) as boolean;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/locked',
							{ groupJid, locked },
							i,
						);
					}

					else if (operation === 'setName') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						const name = this.getNodeParameter('newGroupName', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/name',
							{ groupJid, name },
							i,
						);
					}

					else if (operation === 'setPhoto') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						const image = this.getNodeParameter('groupPhoto', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/photo',
							{ groupJid, image },
							i,
						);
					}

					else if (operation === 'removePhoto') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/photo/remove',
							{ groupJid },
							i,
						);
					}

					else if (operation === 'setTopic') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						const topic = this.getNodeParameter('groupTopic', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/topic',
							{ groupJid, topic },
							i,
						);
					}

					else if (operation === 'updateParticipants') {
						const groupJid = this.getNodeParameter('groupJid', i) as string;
						const action = this.getNodeParameter('participantAction', i) as string;
						const participantsInput = this.getNodeParameter('participantPhones', i) as string;
						const phone = splitCommaList(participantsInput);
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/updateparticipants',
							{ groupJid, action, phone },
							i,
						);
					}

					else if (operation === 'setJoinApproval') {
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/joinapproval',
							{
								groupJid: this.getNodeParameter('groupJid', i) as string,
								enabled: this.getNodeParameter('groupJoinApprovalEnabled', i) as boolean,
							},
							i,
						);
					}

					else if (operation === 'listJoinRequests') {
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/group/joinrequests',
							{},
							{ groupJid: this.getNodeParameter('groupJid', i) as string },
							i,
						);
					}

					else if (operation === 'decideJoinRequests') {
						const participantsInput = this.getNodeParameter(
							'groupJoinRequestParticipants',
							i,
						) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/group/joinrequests',
							{
								groupJid: this.getNodeParameter('groupJid', i) as string,
								participants: splitCommaList(participantsInput),
								action: this.getNodeParameter('groupJoinRequestAction', i) as string,
							},
							i,
						);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             COMMUNITY
				// ========================================
				else if (resource === 'community') {
					if (operation === 'list') {
						responseData = await fzapApiRequest.call(this, 'GET', '/community/list', i);
					}

					else if (operation === 'getInfo') {
						const communityJid = this.getNodeParameter('communityJid', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/community/info',
							{},
							{ communityJid },
							i,
						);
					}

					else if (operation === 'getSubGroups') {
						const communityJid = this.getNodeParameter('communityJid', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/community/subgroups',
							{},
							{ communityJid },
							i,
						);
					}

					else if (operation === 'getParticipants') {
						const communityJid = this.getNodeParameter('communityJid', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/community/participants',
							{},
							{ communityJid },
							i,
						);
					}

					else if (operation === 'create') {
						const name = this.getNodeParameter('communityName', i) as string;
						const participantsInput = this.getNodeParameter('communityParticipants', i, '') as string;
						const options = this.getNodeParameter('communityCreateOptions', i, {}) as IDataObject;

						const body: IDataObject = { name };

						const participants = splitCommaList(participantsInput);
						if (participants.length > 0) body.participants = participants;

						// Booleans are pointers on the API side: sending one at all opts into applying it
						// after creation, so only forward the options the user actually added.
						if (options.announce !== undefined) body.announce = options.announce;
						if (options.locked !== undefined) body.locked = options.locked;
						if (options.joinApprovalRequired !== undefined) {
							body.joinApprovalRequired = options.joinApprovalRequired;
						}
						if (options.defaultMembershipApprovalMode) {
							body.defaultMembershipApprovalMode = options.defaultMembershipApprovalMode;
						}

						responseData = await fzapApiRequest.call(this, 'POST', '/community/create', body, i);
					}

					else if (operation === 'update') {
						const communityJid = this.getNodeParameter('communityJid', i) as string;
						const updateFields = this.getNodeParameter('communityUpdateFields', i, {}) as IDataObject;

						if (Object.keys(updateFields).length === 0) {
							throw new NodeOperationError(
								this.getNode(),
								'No fields to update. Add at least one field under "Fields to Update".',
								{ itemIndex: i },
							);
						}

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/community/update',
							{ communityJid, ...updateFields },
							i,
						);
					}

					else if (operation === 'delete') {
						const communityJid = this.getNodeParameter('communityJid', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/community/delete',
							{ communityJid },
							i,
						);
					}

					else if (operation === 'link') {
						const parentJid = this.getNodeParameter('parentJid', i) as string;
						const childJid = this.getNodeParameter('childJid', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/community/link',
							{ parentJid, childJid },
							i,
						);
					}

					else if (operation === 'unlink') {
						const parentJid = this.getNodeParameter('parentJid', i) as string;
						const childJid = this.getNodeParameter('childJid', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/community/unlink',
							{ parentJid, childJid },
							i,
						);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             STATUS
				// ========================================
				else if (resource === 'status') {
					if (operation === 'sendText') {
						const text = this.getNodeParameter('statusText', i) as string;
						const backgroundColor = this.getNodeParameter('statusBackgroundColor', i, '') as string;
						const textColor = this.getNodeParameter('statusTextColor', i, '') as string;
						const font = this.getNodeParameter('statusFont', i) as number;
						const id = this.getNodeParameter('statusId', i, '') as string;

						const body: IDataObject = { text };
						if (backgroundColor) body.backgroundColor = backgroundColor;
						if (textColor) body.textColor = textColor;
						if (!Number.isNaN(font)) body.font = font;
						if (id) body.id = id;

						responseData = await fzapApiRequest.call(this, 'POST', '/status/send-text', body, i);
					}

					else if (operation === 'sendImage') {
						const image = this.getNodeParameter('statusImage', i) as string;
						const caption = this.getNodeParameter('statusImageCaption', i, '') as string;
						const mimeType = this.getNodeParameter('statusImageMimeType', i, '') as string;
						const id = this.getNodeParameter('statusImageId', i, '') as string;

						const body: IDataObject = { image };
						if (caption) body.caption = caption;
						if (mimeType) body.mimeType = mimeType;
						if (id) body.id = id;

						responseData = await fzapApiRequest.call(this, 'POST', '/status/send-image', body, i);
					}

					else if (operation === 'sendVideo') {
						const video = this.getNodeParameter('statusVideo', i) as string;
						const caption = this.getNodeParameter('statusVideoCaption', i, '') as string;
						const mimeType = this.getNodeParameter('statusVideoMimeType', i, '') as string;
						const id = this.getNodeParameter('statusVideoId', i, '') as string;

						const body: IDataObject = { video };
						if (caption) body.caption = caption;
						if (mimeType) body.mimeType = mimeType;
						if (id) body.id = id;

						responseData = await fzapApiRequest.call(this, 'POST', '/status/send-video', body, i);
					}

					else if (operation === 'delete') {
						const id = this.getNodeParameter('deleteStatusId', i) as string;
						responseData = await fzapApiRequest.call(this, 'POST', '/status/delete', { id }, i);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             FOLDER
				// ========================================
				else if (resource === 'folder') {
					if (operation === 'listInstances') {
						responseData = await fzapApiRequest.call(this, 'GET', '/folder/instances', i);
					}

					else if (operation === 'createInstance') {
						const extra = this.getNodeParameter(
							'folderInstanceAdditionalFields',
							i,
							{},
						) as IDataObject;

						const body: IDataObject = {
							name: this.getNodeParameter('folderInstanceName', i) as string,
							token: this.getNodeParameter('folderInstanceToken', i) as string,
						};

						if (extra.bindAddress) body.bindAddress = extra.bindAddress;
						if (extra.expiration) body.expiration = extra.expiration;
						for (const key of ['metadata', 'proxyConfig', 's3Config'] as const) {
							const parsed = parseJsonField(extra[key], key);
							if (Object.keys(parsed).length > 0) body[key] = parsed;
						}

						// Legacy field. Before 0.2.0 it was the only input and sat at the top level, so
						// read both places: workflows saved back then still have it there, and the
						// parameter no longer exists in the description to migrate it for us.
						Object.assign(
							body,
							parseJsonField(
								this.getNodeParameter('folderInstanceData', i, '') || extra.folderInstanceData,
								'Instance Data (JSON)',
							),
						);

						responseData = await fzapApiRequest.call(this, 'POST', '/folder/instances', body, i);
					}

					else if (operation === 'updateMetadata') {
						const metadata = parseJsonField(
							this.getNodeParameter('folderMetadata', i),
							'Metadata (JSON)',
						);

						responseData = await fzapApiRequest.call(
							this,
							'PATCH',
							'/folder/metadata',
							{ metadata },
							i,
						);
					}

					else if (operation === 'deleteInstance') {
						const instanceId = this.getNodeParameter('folderInstanceId', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'DELETE',
							`/folder/instances/${instanceId}`,
							i,
						);
					}

					else if (operation === 'deleteInstanceFull') {
						const instanceId = this.getNodeParameter('folderInstanceId', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'DELETE',
							`/folder/instances/${instanceId}/full`,
							i,
						);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             NEWSLETTER
				// ========================================
				else if (resource === 'newsletter') {
					if (operation === 'list') {
						responseData = await fzapApiRequest.call(this, 'GET', '/newsletter/list', i);
					}

					else if (operation === 'follow') {
						const phone = this.getNodeParameter('newsletterJid', i) as string;
						responseData = await fzapApiRequest.call(this, 'POST', '/newsletter/follow', { phone }, i);
					}

					else if (operation === 'unfollow') {
						const phone = this.getNodeParameter('newsletterJid', i) as string;
						responseData = await fzapApiRequest.call(this, 'POST', '/newsletter/unfollow', { phone }, i);
					}

					else if (operation === 'react') {
						const phone = this.getNodeParameter('newsletterJid', i) as string;
						const serverId = this.getNodeParameter('newsletterServerId', i) as number;
						const reaction = this.getNodeParameter('newsletterReaction', i) as string;
						const options = this.getNodeParameter('newsletterReactOptions', i, {}) as IDataObject;

						const body: IDataObject = { phone, serverId, reaction };
						if (options.id) body.id = options.id;

						responseData = await fzapApiRequest.call(this, 'POST', '/newsletter/react', body, i);
					}

					else if (operation === 'sendText') {
						const phone = this.getNodeParameter('newsletterJid', i) as string;
						const text = this.getNodeParameter('newsletterText', i) as string;
						const options = this.getNodeParameter('newsletterTextOptions', i, {}) as IDataObject;

						const body: IDataObject = { phone, body: text };
						if (options.id) body.id = options.id;
						if (options.linkPreview !== undefined) body.linkPreview = options.linkPreview;

						responseData = await fzapApiRequest.call(this, 'POST', '/newsletter/send/text', body, i);
					}

					else if (operation === 'sendImage') {
						const phone = this.getNodeParameter('newsletterJid', i) as string;
						const image = this.getNodeParameter('newsletterImage', i) as string;
						const options = this.getNodeParameter('newsletterImageOptions', i, {}) as IDataObject;

						const body: IDataObject = { phone, image };
						if (options.caption) body.caption = options.caption;
						if (options.fileName) body.fileName = options.fileName;
						if (options.mimeType) body.mimeType = options.mimeType;
						if (options.id) body.id = options.id;

						responseData = await fzapApiRequest.call(this, 'POST', '/newsletter/send/image', body, i);
					}

					else if (operation === 'sendVideo') {
						const phone = this.getNodeParameter('newsletterJid', i) as string;
						const video = this.getNodeParameter('newsletterVideo', i) as string;
						const options = this.getNodeParameter('newsletterVideoOptions', i, {}) as IDataObject;

						const body: IDataObject = { phone, video };
						if (options.caption) body.caption = options.caption;
						if (options.fileName) body.fileName = options.fileName;
						if (options.mimeType) body.mimeType = options.mimeType;
						if (options.id) body.id = options.id;

						responseData = await fzapApiRequest.call(this, 'POST', '/newsletter/send/video', body, i);
					}

					else if (operation === 'sendDocument') {
						const phone = this.getNodeParameter('newsletterJid', i) as string;
						const document = this.getNodeParameter('newsletterDocument', i) as string;
						const fileName = this.getNodeParameter('newsletterFileName', i) as string;
						const options = this.getNodeParameter('newsletterDocumentOptions', i, {}) as IDataObject;

						const body: IDataObject = { phone, document, fileName };
						if (options.caption) body.caption = options.caption;
						if (options.mimeType) body.mimeType = options.mimeType;
						if (options.id) body.id = options.id;

						responseData = await fzapApiRequest.call(this, 'POST', '/newsletter/send/document', body, i);
					}

					else if (operation === 'sendAudio') {
						const phone = this.getNodeParameter('newsletterJid', i) as string;
						const audio = this.getNodeParameter('newsletterAudio', i) as string;
						const options = this.getNodeParameter('newsletterAudioOptions', i, {}) as IDataObject;

						const body: IDataObject = { phone, audio, ...options };

						responseData = await fzapApiRequest.call(this, 'POST', '/newsletter/send/audio', body, i);
					}

					else if (operation === 'sendSticker') {
						const phone = this.getNodeParameter('newsletterJid', i) as string;
						const sticker = this.getNodeParameter('newsletterSticker', i) as string;
						const options = this.getNodeParameter('newsletterStickerOptions', i, {}) as IDataObject;

						const body: IDataObject = { phone, sticker, ...options };

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/newsletter/send/sticker',
							body,
							i,
						);
					}

					else if (operation === 'getInfo') {
						const lookupBy = this.getNodeParameter('newsletterLookupBy', i) as string;
						const query: IDataObject =
							lookupBy === 'invite'
								? { invite: this.getNodeParameter('newsletterInvite', i) as string }
								: { jid: this.getNodeParameter('newsletterInfoJid', i) as string };

						responseData = await fzapApiRequest.call(this, 'GET', '/newsletter/info', {}, query, i);
					}

					else if (operation === 'getMessages') {
						const options = this.getNodeParameter('newsletterMessagesOptions', i, {}) as IDataObject;
						const query: IDataObject = {
							jid: this.getNodeParameter('newsletterJid', i) as string,
							...options,
						};

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/newsletter/messages',
							{},
							query,
							i,
						);
					}

					else if (operation === 'create') {
						const options = this.getNodeParameter('newsletterCreateOptions', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/newsletter/create',
							{ name: this.getNodeParameter('newsletterName', i) as string, ...options },
							i,
						);
					}

					else if (operation === 'update') {
						const fields = this.getNodeParameter('newsletterUpdateFields', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/newsletter/update',
							{ jid: this.getNodeParameter('newsletterJid', i) as string, ...fields },
							i,
						);
					}

					else if (operation === 'delete') {
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/newsletter/delete',
							{ jid: this.getNodeParameter('newsletterJid', i) as string },
							i,
						);
					}

					else if (operation === 'mute') {
						const muteAction = this.getNodeParameter('newsletterMuteAction', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/newsletter/mute',
							{
								jid: this.getNodeParameter('newsletterJid', i) as string,
								mute: muteAction === 'mute',
							},
							i,
						);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             PAID TRAFFIC
				// ========================================
				else if (resource === 'paidTraffic') {
					if (operation === 'getConfig') {
						responseData = await fzapApiRequest.call(this, 'GET', '/paid-traffic/config', i);
					}

					else if (operation === 'saveConfig') {
						const fbGraphAccessToken = this.getNodeParameter('fbGraphAccessToken', i, '') as string;
						const autoEnrichEnabled = this.getNodeParameter('autoEnrichEnabled', i) as boolean;
						const body: IDataObject = {
							fbGraphAccessToken,
							autoEnrichEnabled,
						};
						responseData = await fzapApiRequest.call(this, 'POST', '/paid-traffic/config', body, i);
					}

					else if (operation === 'getConversionEvents') {
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/paid-traffic/conversion-events',
							i,
						);
					}

					else if (operation === 'getLeads') {
						const query: IDataObject = {};
						const search = this.getNodeParameter('leadsSearch', i, '') as string;
						const dateFrom = this.getNodeParameter('leadsDateFrom', i, '') as string;
						const dateTo = this.getNodeParameter('leadsDateTo', i, '') as string;
						const campaign = this.getNodeParameter('leadsCampaign', i, '') as string;
						const adset = this.getNodeParameter('leadsAdset', i, '') as string;
						const creative = this.getNodeParameter('leadsCreative', i, '') as string;
						const limit = this.getNodeParameter('leadsLimit', i) as number;
						const offset = this.getNodeParameter('leadsOffset', i) as number;
						const sort = this.getNodeParameter('leadsSort', i, '') as string;
						const order = this.getNodeParameter('leadsOrder', i, '') as string;

						if (search) query.search = search;
						if (dateFrom) query.dateFrom = dateFrom;
						if (dateTo) query.dateTo = dateTo;
						if (campaign) query.campaign = campaign;
						if (adset) query.adset = adset;
						if (creative) query.creative = creative;
						if (limit) query.limit = limit;
						if (offset) query.offset = offset;
						if (sort) query.sort = sort;
						if (order) query.order = order;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/paid-traffic/leads',
							{},
							query,
							i,
						);
					}

					else if (operation === 'exportLeads') {
						const search = this.getNodeParameter('leadsSearch', i, '') as string;
						const query: IDataObject = {};
						if (search) query.search = search;
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/paid-traffic/leads/export',
							{},
							query,
							i,
						);
					}

					else if (operation === 'getStats') {
						const weekStart = this.getNodeParameter('statsWeekStart', i, '') as string;
						const query: IDataObject = {};
						if (weekStart) query.weekStart = weekStart;
						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/paid-traffic/stats',
							{},
							query,
							i,
						);
					}

					else if (operation === 'enrichLead') {
						const leadId = this.getNodeParameter('leadId', i) as string;
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							`/paid-traffic/leads/${leadId}/enrich`,
							i,
						);
					}

					else if (operation === 'sendConversion') {
						const leadId = this.getNodeParameter('leadId', i) as string;
						const eventName = this.getNodeParameter('conversionEventName', i) as string;
						const value = this.getNodeParameter('conversionValue', i) as number;
						const currency = this.getNodeParameter('conversionCurrency', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							`/paid-traffic/leads/${leadId}/send-conversion`,
							{
								eventName,
								value,
								currency,
							},
							i,
						);
					}

					// ----- Contacts, funnel and tracking -----

					else if (operation === 'getContacts') {
						const filters = this.getNodeParameter('contactsFilters', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/paid-traffic/contacts',
							{},
							filters,
							i,
						);
					}

					else if (operation === 'getFunnel') {
						responseData = await fzapApiRequest.call(this, 'GET', '/paid-traffic/funnel', i);
					}

					else if (operation === 'saveFunnel') {
						const collection = this.getNodeParameter('funnelStages', i, {}) as IDataObject;
						const entries = (collection.stages as IDataObject[]) || [];

						const stages = entries.map((entry, position) => {
							const stage: IDataObject = {
								position,
								label: entry.label,
								eventNames: splitCommaList(String(entry.eventNames ?? '')),
							};
							if (entry.id) stage.id = entry.id;
							if (entry.color) stage.color = entry.color;
							return stage;
						});

						responseData = await fzapApiRequest.call(
							this,
							'PUT',
							'/paid-traffic/funnel',
							{ stages },
							i,
						);
					}

					else if (operation === 'getTrackingEvents') {
						const options = this.getNodeParameter('trackingEventsOptions', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							'/paid-traffic/tracking-events',
							{},
							options,
							i,
						);
					}

					// ----- Campaigns -----

					else if (operation === 'getCampaigns') {
						responseData = await fzapApiRequest.call(this, 'GET', '/paid-traffic/campaigns', i);
					}

					else if (operation === 'saveCampaign') {
						const extra = this.getNodeParameter('campaignAdditionalFields', i, {}) as IDataObject;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/paid-traffic/campaigns',
							{
								slug: this.getNodeParameter('campaignSlug', i) as string,
								destinationPhone: this.getNodeParameter('campaignDestinationPhone', i) as string,
								pageDomain: this.getNodeParameter('campaignPageDomain', i) as string,
								...extra,
							},
							i,
						);
					}

					else if (operation === 'deleteCampaign') {
						const campaignId = this.getNodeParameter('trackingCampaignId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'DELETE',
							`/paid-traffic/campaigns/${encodeURIComponent(campaignId)}`,
							i,
						);
					}

					// ----- Single lead -----

					else if (operation === 'getLead') {
						const leadId = this.getNodeParameter('leadId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							`/paid-traffic/leads/${encodeURIComponent(leadId)}`,
							i,
						);
					}

					else if (operation === 'getLeadJourney') {
						const leadId = this.getNodeParameter('leadId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							`/paid-traffic/leads/${encodeURIComponent(leadId)}/journey`,
							i,
						);
					}

					else if (operation === 'getConversionHistory') {
						const leadId = this.getNodeParameter('leadId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							`/paid-traffic/leads/${encodeURIComponent(leadId)}/conversion-history`,
							i,
						);
					}

					else if (operation === 'getLeadUserDataCache') {
						const leadId = this.getNodeParameter('leadId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'GET',
							`/paid-traffic/leads/${encodeURIComponent(leadId)}/user-data-cache`,
							i,
						);
					}

					else if (operation === 'resolveLeadLid') {
						const leadId = this.getNodeParameter('leadId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							`/paid-traffic/leads/${encodeURIComponent(leadId)}/resolve-lid`,
							i,
						);
					}

					else if (operation === 'sendLeadWebhook') {
						const leadId = this.getNodeParameter('leadId', i) as string;

						responseData = await fzapApiRequest.call(
							this,
							'POST',
							`/paid-traffic/leads/${encodeURIComponent(leadId)}/webhook`,
							i,
						);
					}

					else if (operation === 'testConversion') {
						responseData = await fzapApiRequest.call(
							this,
							'POST',
							'/paid-traffic/test-conversion',
							i,
						);
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				// ========================================
				//             DOWNLOAD
				// ========================================
				else if (resource === 'download') {
					if (operation === 'getFile') {
						const downloadToken = this.getNodeParameter('downloadToken', i) as string;
						const binaryProperty = this.getNodeParameter(
							'downloadBinaryProperty',
							i,
							'data',
						) as string;
						const baseUrl = (credentials.baseUrl as string).replace(/\/$/, '');

						const options: IHttpRequestOptions = {
							method: 'GET',
							url: `${baseUrl}/download/${downloadToken}`,
							encoding: 'arraybuffer',
							returnFullResponse: true,
							ignoreHttpStatusErrors: true,
						};

						const response = await this.helpers.httpRequest(options);

							if (response.statusCode >= 400) {
								throw new NodeOperationError(
									this.getNode(),
									response.body?.error || response.body?.message || `HTTP ${response.statusCode}`,
									{ itemIndex: i },
								);
							}

							const binaryData = await this.helpers.prepareBinaryData(
								response.body as Parameters<typeof this.helpers.prepareBinaryData>[0],
							);
						returnData.push({
							json: {
								statusCode: response.statusCode,
								headers: response.headers,
							},
							binary: {
								[binaryProperty]: binaryData,
							},
							pairedItem: { item: i },
						});
						continue;
					}

					else {
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
					}
				}

				else {
					throw new NodeOperationError(this.getNode(), `Unknown resource: ${resource}`);
				}

				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(responseData as IDataObject),
					{ itemData: { item: i } },
				);
				returnData.push(...executionData);

			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}
