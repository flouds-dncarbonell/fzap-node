"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFzapInstanceOptions = getFzapInstanceOptions;
exports.getFzapTemplateNameOptions = getFzapTemplateNameOptions;
exports.getFzapTemplateLanguageOptions = getFzapTemplateLanguageOptions;
exports.getFzapTemplateVariableOptions = getFzapTemplateVariableOptions;
exports.fzapApiRequest = fzapApiRequest;
exports.fzapAdminApiRequest = fzapAdminApiRequest;
const n8n_workflow_1 = require("n8n-workflow");
async function fetchAdminInstances(baseUrl, adminToken) {
    const options = {
        method: 'GET',
        url: `${baseUrl}/admin/users`,
        headers: {
            'Content-Type': 'application/json',
            Authorization: adminToken,
        },
    };
    const response = (await this.helpers.httpRequest(options));
    const data = response.data || [];
    return data.map((user) => {
        var _a, _b, _c, _d;
        return ({
            name: String((_c = (_b = (_a = user.name) !== null && _a !== void 0 ? _a : user.id) !== null && _b !== void 0 ? _b : user.token) !== null && _c !== void 0 ? _c : 'Unknown'),
            token: String((_d = user.token) !== null && _d !== void 0 ? _d : ''),
            connected: Boolean(user.connected),
        });
    });
}
async function resolveRequestToken(baseUrl, accessMode) {
    const credentials = await this.getCredentials('fZapApi');
    const authType = credentials.authType;
    let token = credentials.token;
    if (accessMode === 'admin' && authType !== 'adminToken') {
        return null;
    }
    if (accessMode === 'instance' && authType === 'adminToken') {
        return null;
    }
    if (authType === 'adminToken') {
        const adminToken = credentials.adminToken;
        if (!adminToken) {
            return null;
        }
        const instanceToken = this.getNodeParameter('instanceToken', '');
        if (!instanceToken) {
            return null;
        }
        const cachedInstances = this.__fzapInstances ||
            (await fetchAdminInstances.call(this, baseUrl, adminToken));
        this.__fzapInstances = cachedInstances;
        const selected = cachedInstances.find((instance) => instance.token === instanceToken);
        if (!(selected === null || selected === void 0 ? void 0 : selected.connected)) {
            return null;
        }
        token = instanceToken;
    }
    return token || null;
}
async function getFzapInstanceOptions() {
    const credentials = await this.getCredentials('fZapApi');
    const authType = credentials.authType;
    if (authType !== 'adminToken') {
        return [];
    }
    const adminToken = credentials.adminToken;
    if (!adminToken) {
        return [];
    }
    const baseUrl = credentials.baseUrl.replace(/\/$/, '');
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
async function fetchApprovedTemplates() {
    const credentials = await this.getCredentials('fZapApi');
    const baseUrl = credentials.baseUrl.replace(/\/$/, '');
    const accessMode = this.getNodeParameter('accessMode', 'instance') || 'instance';
    const token = await resolveRequestToken.call(this, baseUrl, accessMode);
    if (!token) {
        return [];
    }
    const options = {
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
    const body = response.body;
    const data = body.data || {};
    const templates = data.templates || [];
    return templates
        .map((template) => {
        var _a, _b;
        return ({
            name: String((_a = template.name) !== null && _a !== void 0 ? _a : ''),
            language: String((_b = template.language) !== null && _b !== void 0 ? _b : ''),
            variables: template.variables || [],
            components: template.components || [],
        });
    })
        .filter((template) => template.name && template.language);
}
async function getFzapTemplateNameOptions() {
    const templates = await fetchApprovedTemplates.call(this);
    const names = [...new Set(templates.map((template) => template.name))].sort((a, b) => a.localeCompare(b));
    return names.map((name) => ({
        name,
        value: name,
    }));
}
async function getFzapTemplateLanguageOptions() {
    const templateName = this.getCurrentNodeParameter('templateName') || '';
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
function templateTextSnippet(text, placeholder, maxLength = 60) {
    const flat = text.replace(/\s+/g, ' ').trim();
    if (!flat)
        return '';
    if (flat.length <= maxLength)
        return flat;
    const at = flat.indexOf(`{{${placeholder}}}`);
    if (at < 0)
        return `${flat.slice(0, maxLength).trim()}…`;
    const start = Math.max(0, at - Math.floor((maxLength - placeholder.length) / 2));
    const end = Math.min(flat.length, start + maxLength);
    return `${start > 0 ? '…' : ''}${flat.slice(start, end).trim()}${end < flat.length ? '…' : ''}`;
}
function templateSlotExample(variableGroup, component, placeholderKey) {
    var _a;
    if (variableGroup.example)
        return String(variableGroup.example);
    const example = component === null || component === void 0 ? void 0 : component.example;
    if (!example)
        return '';
    const namedParams = ((_a = example.body_text_named_params) !== null && _a !== void 0 ? _a : example.header_text_named_params);
    if (Array.isArray(namedParams)) {
        const hit = namedParams.find((param) => { var _a; return String((_a = param.param_name) !== null && _a !== void 0 ? _a : '') === placeholderKey; });
        if (hit === null || hit === void 0 ? void 0 : hit.example)
            return String(hit.example);
    }
    const positionalIndex = Number(placeholderKey) - 1;
    if (Number.isNaN(positionalIndex) || positionalIndex < 0)
        return '';
    const bodyText = example.body_text;
    if (Array.isArray(bodyText) && Array.isArray(bodyText[0]) && bodyText[0][positionalIndex]) {
        return String(bodyText[0][positionalIndex]);
    }
    const headerText = example.header_text;
    if (Array.isArray(headerText) && headerText[positionalIndex]) {
        return String(headerText[positionalIndex]);
    }
    return '';
}
function templateSlotContext(variableGroup, component, placeholderKey) {
    var _a, _b, _c, _d, _e, _f;
    const componentName = String((_a = variableGroup.component) !== null && _a !== void 0 ? _a : '').toUpperCase();
    const source = String((_b = variableGroup.source) !== null && _b !== void 0 ? _b : '');
    if (componentName === 'BUTTON') {
        const parts = [];
        const label = String((_c = variableGroup.label) !== null && _c !== void 0 ? _c : '').trim();
        const urlTemplate = String((_d = variableGroup.urlTemplate) !== null && _d !== void 0 ? _d : '').trim();
        if (label)
            parts.push(`"${label}"`);
        if (urlTemplate)
            parts.push(templateTextSnippet(urlTemplate, placeholderKey, 40));
        return parts.join(' · ');
    }
    if (source === 'media' || source === 'location') {
        return String((_e = variableGroup.format) !== null && _e !== void 0 ? _e : source).toUpperCase();
    }
    return templateTextSnippet(String((_f = component === null || component === void 0 ? void 0 : component.text) !== null && _f !== void 0 ? _f : ''), placeholderKey);
}
async function getFzapTemplateVariableOptions() {
    var _a, _b, _c, _d;
    const templateName = this.getCurrentNodeParameter('templateName') || '';
    const templateLanguageCode = this.getCurrentNodeParameter('templateLanguageCode') || '';
    if (!templateName || !templateLanguageCode) {
        return [];
    }
    const templates = await fetchApprovedTemplates.call(this);
    const selectedTemplate = templates.find((template) => {
        var _a, _b;
        return String((_a = template.name) !== null && _a !== void 0 ? _a : '') === templateName &&
            String((_b = template.language) !== null && _b !== void 0 ? _b : '') === templateLanguageCode;
    });
    if (!selectedTemplate) {
        return [];
    }
    const variables = selectedTemplate.variables || [];
    const components = selectedTemplate.components || [];
    const options = [];
    for (const variableGroup of variables) {
        const component = String((_a = variableGroup.component) !== null && _a !== void 0 ? _a : '');
        const subType = String((_b = variableGroup.subType) !== null && _b !== void 0 ? _b : '');
        const buttonIndex = variableGroup.buttonIndex !== undefined ? Number(variableGroup.buttonIndex) : null;
        const slots = variableGroup.slots || [];
        const sourceComponent = components.find((candidate) => { var _a; return String((_a = candidate.type) !== null && _a !== void 0 ? _a : '').toUpperCase() === component.toUpperCase(); });
        for (const slot of slots) {
            const namedPlaceholder = slot.placeholder ? String(slot.placeholder) : '';
            const parameterType = String((_c = slot.parameterType) !== null && _c !== void 0 ? _c : 'text');
            const slotIndex = Number((_d = slot.index) !== null && _d !== void 0 ? _d : 0);
            const buttonIndexStr = buttonIndex !== null ? String(buttonIndex) : '';
            const placeholderKey = namedPlaceholder
                ? namedPlaceholder.replace(/^\{\{|\}\}$/g, '')
                : `slot_${slotIndex}`;
            const slotValue = [component, parameterType, String(slotIndex), placeholderKey, subType, buttonIndexStr].join('|');
            const labelParts = [component];
            if (component === 'BUTTON' && buttonIndex !== null && !Number.isNaN(buttonIndex)) {
                labelParts.push(`#${buttonIndex}`);
            }
            if (subType) {
                labelParts.push(subType);
            }
            const context = templateSlotContext(variableGroup, sourceComponent, placeholderKey);
            if (namedPlaceholder) {
                labelParts.push(namedPlaceholder);
                labelParts.push(parameterType);
                if (context && context.toUpperCase() !== parameterType.toUpperCase()) {
                    labelParts.push(context);
                }
            }
            else {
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
async function fzapApiRequest(method, endpoint, body = {}, query = {}, itemIndex = 0) {
    var _a, _b;
    let requestBody = {};
    let requestQuery = {};
    let resolvedItemIndex = itemIndex;
    if (typeof body === 'number') {
        resolvedItemIndex = body;
    }
    else {
        requestBody = body;
    }
    if (typeof query === 'number') {
        resolvedItemIndex = query;
    }
    else {
        requestQuery = query;
    }
    const credentials = await this.getCredentials('fZapApi');
    const authType = credentials.authType;
    const accessMode = this.getNodeParameter('accessMode', resolvedItemIndex);
    const baseUrl = credentials.baseUrl.replace(/\/$/, '');
    let token = credentials.token;
    if (accessMode === 'admin' && authType !== 'adminToken') {
        throw new n8n_workflow_1.NodeApiError(this.getNode(), {
            message: 'Access Mode is Admin but the credentials use Instance Token',
            description: 'Switch the credential to Admin Token or set Access Mode to Instance',
        });
    }
    if (accessMode === 'instance' && authType === 'adminToken') {
        throw new n8n_workflow_1.NodeApiError(this.getNode(), {
            message: 'Access Mode is Instance but the credentials use Admin Token',
            description: 'Switch the credential to Instance Token or set Access Mode to Admin',
        });
    }
    if (authType === 'adminToken') {
        const adminToken = credentials.adminToken;
        if (!adminToken) {
            throw new n8n_workflow_1.NodeApiError(this.getNode(), {
                message: 'Admin token is required when using Admin authentication',
                description: 'Please configure the Admin Token in your FZAP credentials',
            });
        }
        const instanceToken = this.getNodeParameter('instanceToken', resolvedItemIndex);
        if (!instanceToken) {
            throw new n8n_workflow_1.NodeApiError(this.getNode(), {
                message: 'Instance token is required when using Admin authentication',
                description: 'Set the Instance Token field to select which instance to use',
            });
        }
        const cachedInstances = this.__fzapInstances ||
            (await fetchAdminInstances.call(this, baseUrl, adminToken));
        this.__fzapInstances = cachedInstances;
        const selected = cachedInstances.find((instance) => instance.token === instanceToken);
        if (!selected) {
            throw new n8n_workflow_1.NodeApiError(this.getNode(), {
                message: 'Selected instance token was not found',
                description: 'Verify the Instance Token or refresh the list of instances',
            });
        }
        if (!selected.connected) {
            throw new n8n_workflow_1.NodeApiError(this.getNode(), {
                message: 'Selected instance is not connected',
                description: 'Only connected instances can be used',
            });
        }
        token = instanceToken;
    }
    else {
        if (!token) {
            throw new n8n_workflow_1.NodeApiError(this.getNode(), {
                message: 'Instance token is required when using Instance authentication',
                description: 'Please configure the Token in your FZAP credentials',
            });
        }
    }
    const options = {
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
        throw new n8n_workflow_1.NodeApiError(this.getNode(), {
            message: ((_a = response.body) === null || _a === void 0 ? void 0 : _a.error) || ((_b = response.body) === null || _b === void 0 ? void 0 : _b.message) || `HTTP ${response.statusCode}`,
            description: JSON.stringify(response.body),
            httpCode: String(response.statusCode),
        });
    }
    return response.body;
}
async function fzapAdminApiRequest(method, endpoint, body = {}, query = {}) {
    var _a, _b;
    const credentials = await this.getCredentials('fZapApi');
    const authType = credentials.authType;
    if (authType !== 'adminToken') {
        throw new n8n_workflow_1.NodeApiError(this.getNode(), {
            message: 'Admin authentication is required for this operation',
            description: 'Select Admin Token in your FZAP credentials',
        });
    }
    const baseUrl = credentials.baseUrl.replace(/\/$/, '');
    const adminToken = credentials.adminToken;
    if (!adminToken) {
        throw new n8n_workflow_1.NodeApiError(this.getNode(), {
            message: 'Admin token is required for admin operations',
            description: 'Please configure the Admin Token in your FZAP credentials',
        });
    }
    const options = {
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
        throw new n8n_workflow_1.NodeApiError(this.getNode(), {
            message: ((_a = response.body) === null || _a === void 0 ? void 0 : _a.error) || ((_b = response.body) === null || _b === void 0 ? void 0 : _b.message) || `HTTP ${response.statusCode}`,
            description: JSON.stringify(response.body),
            httpCode: String(response.statusCode),
        });
    }
    return response.body;
}
//# sourceMappingURL=GenericFunctions.js.map