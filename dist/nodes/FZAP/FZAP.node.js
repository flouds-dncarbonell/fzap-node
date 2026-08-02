"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FZAP = void 0;
const n8n_workflow_1 = require("n8n-workflow");
const GenericFunctions_1 = require("./GenericFunctions");
const descriptions_1 = require("./descriptions");
class FZAP {
    constructor() {
        this.description = {
            displayName: 'FZAP',
            name: 'fzap',
            icon: 'file:fzap.svg',
            group: ['transform'],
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
                ...descriptions_1.adminOperations,
                ...descriptions_1.adminFields,
                ...descriptions_1.sessionOperations,
                ...descriptions_1.sessionFields,
                ...descriptions_1.chatOperations,
                ...descriptions_1.chatFields,
                ...descriptions_1.userOperations,
                ...descriptions_1.userFields,
                ...descriptions_1.webhookOperations,
                ...descriptions_1.webhookFields,
                ...descriptions_1.chatwootOperations,
                ...descriptions_1.chatwootFields,
                ...descriptions_1.groupOperations,
                ...descriptions_1.groupFields,
                ...descriptions_1.communityOperations,
                ...descriptions_1.communityFields,
                ...descriptions_1.statusOperations,
                ...descriptions_1.statusFields,
                ...descriptions_1.folderOperations,
                ...descriptions_1.folderFields,
                ...descriptions_1.newsletterOperations,
                ...descriptions_1.newsletterFields,
                ...descriptions_1.paidTrafficOperations,
                ...descriptions_1.paidTrafficFields,
                ...descriptions_1.downloadOperations,
                ...descriptions_1.downloadFields,
            ],
            usableAsTool: true,
        };
        this.methods = {
            loadOptions: {
                async getInstances() {
                    return GenericFunctions_1.getFzapInstanceOptions.call(this);
                },
                async getTemplateNames() {
                    return GenericFunctions_1.getFzapTemplateNameOptions.call(this);
                },
                async getTemplateLanguages() {
                    return GenericFunctions_1.getFzapTemplateLanguageOptions.call(this);
                },
                async getTemplateVariables() {
                    return GenericFunctions_1.getFzapTemplateVariableOptions.call(this);
                },
            },
        };
    }
    async execute() {
        var _a, _b, _c;
        const items = this.getInputData();
        const returnData = [];
        const resource = this.getNodeParameter('resource', 0);
        const operation = this.getNodeParameter('operation', 0);
        const applyReplyTo = (contextInfo, options) => {
            const stanzaId = options.replyTo;
            const participant = options.replyToParticipant;
            if (stanzaId && !participant) {
                throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Reply To Message ID also needs Reply To Participant', {
                    description: 'WhatsApp quotes carry both halves. Set Reply To Participant to the JID of whoever sent the quoted message — in a one-to-one chat that is the contact itself.',
                });
            }
            if (participant && !stanzaId) {
                throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Reply To Participant also needs Reply To Message ID', {
                    description: 'Set Reply To Message ID to the ID of the message being quoted.',
                });
            }
            if (stanzaId)
                contextInfo.stanzaId = stanzaId;
            if (participant)
                contextInfo.participant = participant;
        };
        const parseWaLabelIds = (raw) => raw
            .split(',')
            .map((id) => id.trim())
            .filter((id) => id !== '');
        const parseJsonField = (value, fieldName) => {
            if (!value || (typeof value === 'string' && value.trim() === '')) {
                return {};
            }
            if (typeof value === 'object') {
                return value;
            }
            try {
                return JSON.parse(value);
            }
            catch {
                throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Invalid JSON in ${fieldName}`);
            }
        };
        const buildTemplateComponents = (value) => {
            const rawComponents = value.components;
            if (!Array.isArray(rawComponents)) {
                return [];
            }
            return rawComponents
                .map((rawComponent) => {
                var _a;
                const component = rawComponent;
                const type = String((_a = component.type) !== null && _a !== void 0 ? _a : '');
                if (!type) {
                    return null;
                }
                const builtComponent = { type };
                if (type === 'button') {
                    if (component.subType)
                        builtComponent.sub_type = component.subType;
                    if (component.index !== undefined && component.index !== '') {
                        builtComponent.index = String(component.index);
                    }
                }
                const parametersContainer = component.parameters;
                const rawParameters = parametersContainer === null || parametersContainer === void 0 ? void 0 : parametersContainer.parameters;
                if (Array.isArray(rawParameters)) {
                    const builtParameters = rawParameters
                        .map((rawParameter) => {
                        var _a;
                        const parameter = rawParameter;
                        const parameterType = String((_a = parameter.type) !== null && _a !== void 0 ? _a : '');
                        if (!parameterType) {
                            return null;
                        }
                        const builtParameter = { type: parameterType };
                        if (parameterType === 'text') {
                            if (parameter.parameterName) {
                                builtParameter.parameter_name = parameter.parameterName;
                            }
                            if (parameter.text !== undefined && parameter.text !== '') {
                                builtParameter.text = parameter.text;
                            }
                        }
                        else if (parameterType === 'payload') {
                            if (parameter.payload !== undefined && parameter.payload !== '') {
                                builtParameter.payload = parameter.payload;
                            }
                        }
                        else if (parameterType === 'image' ||
                            parameterType === 'video' ||
                            parameterType === 'document') {
                            if (parameter.mediaLink !== undefined && parameter.mediaLink !== '') {
                                const mediaPayload = {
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
                        .filter((entry) => entry !== null);
                    if (builtParameters.length > 0) {
                        builtComponent.parameters = builtParameters;
                    }
                }
                return builtComponent;
            })
                .filter((entry) => entry !== null);
        };
        const buildTemplateComponentsFromVariables = (value) => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
            const rawVariables = value.variables;
            if (!Array.isArray(rawVariables)) {
                return [];
            }
            const groupedComponents = new Map();
            for (const rawVariable of rawVariables) {
                const variable = rawVariable;
                if (!variable.slot) {
                    continue;
                }
                const slotStr = String(variable.slot);
                let componentName;
                let parameterType;
                let subType;
                let buttonIndex;
                let slotIndexNum;
                let slotPlaceholder;
                if (slotStr.includes('|')) {
                    const parts = slotStr.split('|');
                    componentName = ((_a = parts[0]) !== null && _a !== void 0 ? _a : '').toUpperCase();
                    parameterType = (_b = parts[1]) !== null && _b !== void 0 ? _b : 'text';
                    slotIndexNum = Number((_c = parts[2]) !== null && _c !== void 0 ? _c : 0);
                    slotPlaceholder = (_d = parts[3]) !== null && _d !== void 0 ? _d : '';
                    subType = (_e = parts[4]) !== null && _e !== void 0 ? _e : '';
                    buttonIndex = (_f = parts[5]) !== null && _f !== void 0 ? _f : '';
                }
                else {
                    let slotMetadata;
                    try {
                        slotMetadata = JSON.parse(slotStr);
                    }
                    catch {
                        continue;
                    }
                    componentName = String((_g = slotMetadata.component) !== null && _g !== void 0 ? _g : '').toUpperCase();
                    parameterType = String((_h = slotMetadata.parameterType) !== null && _h !== void 0 ? _h : 'text');
                    subType = String((_j = slotMetadata.subType) !== null && _j !== void 0 ? _j : '');
                    const buttonIndexRaw = slotMetadata.buttonIndex;
                    buttonIndex =
                        buttonIndexRaw !== null && buttonIndexRaw !== undefined
                            ? String(buttonIndexRaw)
                            : '';
                    slotIndexNum = Number((_k = slotMetadata.index) !== null && _k !== void 0 ? _k : 0);
                    slotPlaceholder = String((_l = slotMetadata.placeholder) !== null && _l !== void 0 ? _l : '').replace(/^\{\{|\}\}$/g, '');
                }
                const componentType = componentName === 'BUTTON'
                    ? 'button'
                    : componentName === 'HEADER'
                        ? 'header'
                        : 'body';
                const componentKey = componentType === 'button'
                    ? `${componentType}:${subType}:${buttonIndex}`
                    : componentType;
                let component = groupedComponents.get(componentKey);
                if (!component) {
                    component = { type: componentType, parameters: [] };
                    if (componentType === 'button') {
                        if (subType)
                            component.sub_type = subType;
                        if (buttonIndex)
                            component.index = buttonIndex;
                    }
                    groupedComponents.set(componentKey, component);
                }
                const builtParameter = { type: parameterType };
                if (parameterType === 'text') {
                    if (variable.value !== undefined && variable.value !== '') {
                        builtParameter.text = variable.value;
                    }
                    if (slotPlaceholder && isNaN(Number(slotPlaceholder))) {
                        builtParameter.parameter_name = slotPlaceholder;
                    }
                }
                else if (parameterType === 'payload') {
                    const payloadValue = (_m = variable.payload) !== null && _m !== void 0 ? _m : variable.value;
                    if (payloadValue !== undefined && payloadValue !== '') {
                        builtParameter.payload = payloadValue;
                    }
                }
                else if (parameterType === 'coupon_code') {
                    if (variable.value !== undefined && variable.value !== '') {
                        builtParameter.coupon_code = variable.value;
                    }
                }
                else if (parameterType === 'image' ||
                    parameterType === 'video' ||
                    parameterType === 'document') {
                    if (variable.mediaLink !== undefined && variable.mediaLink !== '') {
                        const mediaPayload = { link: variable.mediaLink };
                        if (parameterType === 'document' && variable.fileName) {
                            mediaPayload.filename = variable.fileName;
                        }
                        builtParameter[parameterType] = mediaPayload;
                    }
                }
                const parameters = component.parameters;
                parameters.push({
                    ...builtParameter,
                    __slotIndex: slotIndexNum,
                });
            }
            const sortWeight = {
                header: 0,
                body: 1,
                button: 2,
            };
            return [...groupedComponents.values()]
                .map((component) => {
                const parameters = (component.parameters || [])
                    .sort((a, b) => { var _a, _b; return Number((_a = a.__slotIndex) !== null && _a !== void 0 ? _a : 0) - Number((_b = b.__slotIndex) !== null && _b !== void 0 ? _b : 0); })
                    .map(({ __slotIndex, ...parameter }) => parameter);
                return {
                    ...component,
                    parameters,
                };
            })
                .sort((a, b) => {
                var _a, _b, _c, _d, _e, _f;
                const typeDiff = ((_b = sortWeight[String((_a = a.type) !== null && _a !== void 0 ? _a : '')]) !== null && _b !== void 0 ? _b : 99) - ((_d = sortWeight[String((_c = b.type) !== null && _c !== void 0 ? _c : '')]) !== null && _d !== void 0 ? _d : 99);
                if (typeDiff !== 0) {
                    return typeDiff;
                }
                return String((_e = a.index) !== null && _e !== void 0 ? _e : '').localeCompare(String((_f = b.index) !== null && _f !== void 0 ? _f : ''));
            });
        };
        const splitCommaList = (value) => value
            .split(',')
            .map((entry) => entry.trim())
            .filter((entry) => entry.length > 0);
        const credentials = await this.getCredentials('fZapApi');
        const authType = credentials.authType;
        if (resource === 'admin' && authType !== 'adminToken') {
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Admin resource requires credentials set to Admin Token');
        }
        for (let i = 0; i < items.length; i++) {
            try {
                let responseData;
                if (resource === 'admin') {
                    if (operation === 'listUsers') {
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'GET', '/admin/users');
                    }
                    else if (operation === 'getUser') {
                        const userId = this.getNodeParameter('userId', i);
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'GET', `/admin/users/${userId}`);
                    }
                    else if (operation === 'createUser') {
                        const userName = this.getNodeParameter('userName', i);
                        const userToken = this.getNodeParameter('userToken', i);
                        const additionalFields = this.getNodeParameter('createUserFields', i, {});
                        const body = {
                            name: userName,
                            token: userToken,
                        };
                        if (additionalFields.webhook)
                            body.webhook = additionalFields.webhook;
                        if (additionalFields.events)
                            body.events = additionalFields.events;
                        if (additionalFields.proxyEnabled || additionalFields.proxyUrl) {
                            body.proxyConfig = {
                                enabled: additionalFields.proxyEnabled || false,
                                proxyUrl: additionalFields.proxyUrl || '',
                            };
                        }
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
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'POST', '/admin/users', body);
                    }
                    else if (operation === 'deleteUser') {
                        const userId = this.getNodeParameter('userId', i);
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'DELETE', `/admin/users/${userId}`);
                    }
                    else if (operation === 'deleteUserFull') {
                        const userId = this.getNodeParameter('userId', i);
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'DELETE', `/admin/users/${userId}/full`);
                    }
                    else if (operation === 'listFolders') {
                        const parentId = this.getNodeParameter('parentId', i, '');
                        const query = {};
                        if (parentId) {
                            query.parentId = parentId;
                        }
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'GET', '/admin/folders', {}, query);
                    }
                    else if (operation === 'createFolder') {
                        const folderName = this.getNodeParameter('folderName', i);
                        const folderToken = this.getNodeParameter('folderToken', i);
                        const additionalFields = this.getNodeParameter('createFolderFields', i, {});
                        const body = { name: folderName, token: folderToken };
                        if (additionalFields.description)
                            body.description = additionalFields.description;
                        if (additionalFields.color)
                            body.color = additionalFields.color;
                        if (additionalFields.parentId)
                            body.parentId = additionalFields.parentId;
                        if (additionalFields.displayOrder !== undefined)
                            body.displayOrder = additionalFields.displayOrder;
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'POST', '/admin/folders', body);
                    }
                    else if (operation === 'getFolder') {
                        const folderId = this.getNodeParameter('folderId', i);
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'GET', `/admin/folders/${folderId}`);
                    }
                    else if (operation === 'updateFolder') {
                        const folderId = this.getNodeParameter('folderId', i);
                        const updateFields = this.getNodeParameter('updateFolderFields', i, {});
                        const body = {};
                        if (updateFields.name)
                            body.name = updateFields.name;
                        if (updateFields.token)
                            body.token = updateFields.token;
                        if (updateFields.description)
                            body.description = updateFields.description;
                        if (updateFields.color)
                            body.color = updateFields.color;
                        if (updateFields.parentId)
                            body.parentId = updateFields.parentId;
                        if (updateFields.displayOrder !== undefined)
                            body.displayOrder = updateFields.displayOrder;
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'PUT', `/admin/folders/${folderId}`, body);
                    }
                    else if (operation === 'deleteFolder') {
                        const folderId = this.getNodeParameter('folderId', i);
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'DELETE', `/admin/folders/${folderId}`);
                    }
                    else if (operation === 'getFolderInstances') {
                        const folderId = this.getNodeParameter('folderId', i);
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'GET', `/admin/folders/${folderId}/instances`);
                    }
                    else if (operation === 'updateFolderOrder') {
                        const folderOrdersJson = this.getNodeParameter('folderOrders', i);
                        const folderOrders = parseJsonField(folderOrdersJson, 'Folder Orders (JSON)');
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'PATCH', '/admin/folders/order', {
                            folderOrders,
                        });
                    }
                    else if (operation === 'moveInstanceToFolder') {
                        const instanceId = this.getNodeParameter('instanceId', i);
                        const folderId = this.getNodeParameter('moveTargetFolderId', i, '');
                        const body = {};
                        if (folderId) {
                            body.folderId = folderId;
                        }
                        responseData = await GenericFunctions_1.fzapAdminApiRequest.call(this, 'PATCH', `/admin/instances/${instanceId}/folder`, body);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'session') {
                    if (operation === 'connect') {
                        const options = this.getNodeParameter('options', i, {});
                        const body = {};
                        if (options.subscribe) {
                            body.subscribe = options.subscribe;
                        }
                        if (options.immediate !== undefined) {
                            body.immediate = options.immediate;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/connect', body, i);
                    }
                    else if (operation === 'disconnect') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/disconnect', i);
                    }
                    else if (operation === 'logout') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/logout', i);
                    }
                    else if (operation === 'getCallRejectionConfig') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/session/call-rejection/config', i);
                    }
                    else if (operation === 'setCallRejectionConfig') {
                        const enabled = this.getNodeParameter('callRejectionEnabled', i);
                        const rejectionMessage = this.getNodeParameter('callRejectionMessage', i, '');
                        const body = { enabled };
                        if (rejectionMessage) {
                            body.rejectionMessage = rejectionMessage;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/call-rejection/config', body, i);
                    }
                    else if (operation === 'getStatus') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/session/status', i);
                    }
                    else if (operation === 'getQr') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/session/qr', i);
                    }
                    else if (operation === 'pairPhone') {
                        const phone = this.getNodeParameter('phone', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/pairphone', { phone }, i);
                    }
                    else if (operation === 'establishSession') {
                        const phone = this.getNodeParameter('phone', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/establish-session', { phone }, i);
                    }
                    else if (operation === 'forceSession') {
                        const phone = this.getNodeParameter('phone', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/force-session', { phone }, i);
                    }
                    else if (operation === 'setProxyConfig') {
                        const proxyUrl = this.getNodeParameter('proxyUrl', i);
                        const enabled = this.getNodeParameter('proxyEnabled', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/proxy', { proxyUrl, enabled }, i);
                    }
                    else if (operation === 'testProxyConfig') {
                        const proxyUrl = this.getNodeParameter('proxyUrl', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/proxy/test', { proxyUrl }, i);
                    }
                    else if (operation === 'getS3Config') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/session/s3/config', i);
                    }
                    else if (operation === 'getS3Status') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/session/s3/status', i);
                    }
                    else if (operation === 'setS3Config') {
                        const s3Config = this.getNodeParameter('s3Config', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/s3/config', s3Config, i);
                    }
                    else if (operation === 'testS3Config') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/session/s3/test', i);
                    }
                    else if (operation === 'deleteS3Config') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'DELETE', '/session/s3/config', i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'chat') {
                    if (operation === 'sendText') {
                        const phone = this.getNodeParameter('phone', i);
                        const text = this.getNodeParameter('text', i);
                        const options = this.getNodeParameter('options', i, {});
                        const requestBody = { phone, body: text };
                        if (options.id)
                            requestBody.id = options.id;
                        if (options.typingTime)
                            requestBody.delay = options.typingTime;
                        if (options.linkPreview)
                            requestBody.linkPreview = options.linkPreview;
                        if (options.mentionAll)
                            requestBody.mentionAll = options.mentionAll;
                        if (options.check)
                            requestBody.check = options.check;
                        const contextInfo = {};
                        applyReplyTo(contextInfo, options);
                        if (options.mentionedJid) {
                            const jids = options.mentionedJid.split(',').map((jid) => jid.trim()).filter(Boolean);
                            if (jids.length > 0)
                                contextInfo.mentionedJid = jids;
                        }
                        if (Object.keys(contextInfo).length > 0) {
                            requestBody.contextInfo = contextInfo;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/text', requestBody, i);
                    }
                    else if (operation === 'sendImage') {
                        const phone = this.getNodeParameter('phone', i);
                        const image = this.getNodeParameter('image', i);
                        const options = this.getNodeParameter('options', i, {});
                        const requestBody = { phone, image };
                        if (options.caption)
                            requestBody.caption = options.caption;
                        if (options.id)
                            requestBody.id = options.id;
                        if (options.typingTime)
                            requestBody.delay = options.typingTime;
                        if (options.check !== undefined)
                            requestBody.check = options.check;
                        if (options.viewOnce !== undefined)
                            requestBody.viewOnce = options.viewOnce;
                        if (options.fileName)
                            requestBody.fileName = options.fileName;
                        if (options.mimeType)
                            requestBody.mimeType = options.mimeType;
                        if (options.mentionAll !== undefined)
                            requestBody.mentionAll = options.mentionAll;
                        const contextInfo = {};
                        applyReplyTo(contextInfo, options);
                        if (options.mentionedJid) {
                            const jids = options.mentionedJid.split(',').map((jid) => jid.trim()).filter(Boolean);
                            if (jids.length > 0)
                                contextInfo.mentionedJid = jids;
                        }
                        if (Object.keys(contextInfo).length > 0) {
                            requestBody.contextInfo = contextInfo;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/image', requestBody, i);
                    }
                    else if (operation === 'sendAudio') {
                        const phone = this.getNodeParameter('phone', i);
                        const audio = this.getNodeParameter('audio', i);
                        const options = this.getNodeParameter('options', i, {});
                        const requestBody = { phone, audio };
                        if (options.ptt !== undefined)
                            requestBody.ptt = options.ptt;
                        if (options.id)
                            requestBody.id = options.id;
                        if (options.typingTime)
                            requestBody.delay = options.typingTime;
                        if (options.check !== undefined)
                            requestBody.check = options.check;
                        if (options.viewOnce !== undefined)
                            requestBody.viewOnce = options.viewOnce;
                        if (options.fileName)
                            requestBody.fileName = options.fileName;
                        if (options.mimeType)
                            requestBody.mimeType = options.mimeType;
                        if (options.mentionAll !== undefined)
                            requestBody.mentionAll = options.mentionAll;
                        const contextInfo = {};
                        applyReplyTo(contextInfo, options);
                        if (options.mentionedJid) {
                            const jids = options.mentionedJid.split(',').map((jid) => jid.trim()).filter(Boolean);
                            if (jids.length > 0)
                                contextInfo.mentionedJid = jids;
                        }
                        if (Object.keys(contextInfo).length > 0) {
                            requestBody.contextInfo = contextInfo;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/audio', requestBody, i);
                    }
                    else if (operation === 'sendDocument') {
                        const phone = this.getNodeParameter('phone', i);
                        const document = this.getNodeParameter('document', i);
                        const filename = this.getNodeParameter('filename', i);
                        const options = this.getNodeParameter('options', i, {});
                        const requestBody = { phone, document, fileName: filename };
                        if (options.caption)
                            requestBody.caption = options.caption;
                        if (options.id)
                            requestBody.id = options.id;
                        if (options.typingTime)
                            requestBody.delay = options.typingTime;
                        if (options.check !== undefined)
                            requestBody.check = options.check;
                        if (options.mimeType)
                            requestBody.mimeType = options.mimeType;
                        if (options.mentionAll !== undefined)
                            requestBody.mentionAll = options.mentionAll;
                        const contextInfo = {};
                        applyReplyTo(contextInfo, options);
                        if (options.mentionedJid) {
                            const jids = options.mentionedJid.split(',').map((jid) => jid.trim()).filter(Boolean);
                            if (jids.length > 0)
                                contextInfo.mentionedJid = jids;
                        }
                        if (Object.keys(contextInfo).length > 0) {
                            requestBody.contextInfo = contextInfo;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/document', requestBody, i);
                    }
                    else if (operation === 'sendVideo') {
                        const phone = this.getNodeParameter('phone', i);
                        const video = this.getNodeParameter('video', i);
                        const options = this.getNodeParameter('videoOptions', i, {});
                        const requestBody = { phone, video };
                        if (options.caption)
                            requestBody.caption = options.caption;
                        if (options.fileName)
                            requestBody.fileName = options.fileName;
                        if (options.id)
                            requestBody.id = options.id;
                        if (options.mimeType)
                            requestBody.mimeType = options.mimeType;
                        if (options.viewOnce !== undefined)
                            requestBody.viewOnce = options.viewOnce;
                        if (options.jpegThumbnail)
                            requestBody.jpegThumbnail = options.jpegThumbnail;
                        if (options.check !== undefined)
                            requestBody.check = options.check;
                        if (options.mentionAll !== undefined)
                            requestBody.mentionAll = options.mentionAll;
                        const videoContextInfo = {};
                        applyReplyTo(videoContextInfo, options);
                        if (options.mentionedJid) {
                            const jids = options.mentionedJid.split(',').map((jid) => jid.trim()).filter(Boolean);
                            if (jids.length > 0)
                                videoContextInfo.mentionedJid = jids;
                        }
                        if (Object.keys(videoContextInfo).length > 0) {
                            requestBody.contextInfo = videoContextInfo;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/video', requestBody, i);
                    }
                    else if (operation === 'sendSticker') {
                        const phone = this.getNodeParameter('phone', i);
                        const sticker = this.getNodeParameter('sticker', i);
                        const options = this.getNodeParameter('stickerOptions', i, {});
                        const requestBody = { phone, sticker };
                        if (options.id)
                            requestBody.id = options.id;
                        if (options.pngThumbnail)
                            requestBody.pngThumbnail = options.pngThumbnail;
                        if (options.check !== undefined)
                            requestBody.check = options.check;
                        if (options.mentionAll !== undefined)
                            requestBody.mentionAll = options.mentionAll;
                        const stickerContextInfo = {};
                        applyReplyTo(stickerContextInfo, options);
                        if (options.mentionedJid) {
                            const jids = options.mentionedJid.split(',').map((jid) => jid.trim()).filter(Boolean);
                            if (jids.length > 0)
                                stickerContextInfo.mentionedJid = jids;
                        }
                        if (Object.keys(stickerContextInfo).length > 0) {
                            requestBody.contextInfo = stickerContextInfo;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/sticker', requestBody, i);
                    }
                    else if (operation === 'sendContact') {
                        const phone = this.getNodeParameter('phone', i);
                        const name = this.getNodeParameter('contactName', i);
                        const vcard = this.getNodeParameter('vcard', i);
                        const options = this.getNodeParameter('contactOptions', i, {});
                        const requestBody = { phone, name, vcard };
                        if (options.id)
                            requestBody.id = options.id;
                        if (options.check !== undefined)
                            requestBody.check = options.check;
                        const contactContextInfo = {};
                        applyReplyTo(contactContextInfo, options);
                        if (options.mentionedJid) {
                            const jids = options.mentionedJid.split(',').map((jid) => jid.trim()).filter(Boolean);
                            if (jids.length > 0)
                                contactContextInfo.mentionedJid = jids;
                        }
                        if (Object.keys(contactContextInfo).length > 0) {
                            requestBody.contextInfo = contactContextInfo;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/contact', requestBody, i);
                    }
                    else if (operation === 'sendLocation') {
                        const phone = this.getNodeParameter('phone', i);
                        const latitude = this.getNodeParameter('latitude', i);
                        const longitude = this.getNodeParameter('longitude', i);
                        const name = this.getNodeParameter('locationName', i, '');
                        const address = this.getNodeParameter('locationAddress', i, '');
                        const url = this.getNodeParameter('locationUrl', i, '');
                        const options = this.getNodeParameter('locationOptions', i, {});
                        const requestBody = { phone, latitude, longitude };
                        if (name)
                            requestBody.name = name;
                        if (address)
                            requestBody.address = address;
                        if (url)
                            requestBody.url = url;
                        if (options.id)
                            requestBody.id = options.id;
                        if (options.check !== undefined)
                            requestBody.check = options.check;
                        const locationContextInfo = {};
                        applyReplyTo(locationContextInfo, options);
                        if (options.mentionedJid) {
                            const jids = options.mentionedJid.split(',').map((jid) => jid.trim()).filter(Boolean);
                            if (jids.length > 0)
                                locationContextInfo.mentionedJid = jids;
                        }
                        if (Object.keys(locationContextInfo).length > 0) {
                            requestBody.contextInfo = locationContextInfo;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/location', requestBody, i);
                    }
                    else if (operation === 'sendPoll') {
                        const group = this.getNodeParameter('groupJid', i);
                        const header = this.getNodeParameter('pollHeader', i);
                        const optionsInput = this.getNodeParameter('pollOptions', i);
                        const options = splitCommaList(optionsInput);
                        const pollOptions = this.getNodeParameter('pollAdditionalOptions', i, {});
                        const requestBody = {
                            group,
                            header,
                            options,
                        };
                        if (pollOptions.id)
                            requestBody.id = pollOptions.id;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/poll', requestBody, i);
                    }
                    else if (operation === 'sendButtons') {
                        const phone = this.getNodeParameter('phone', i);
                        const buttonsList = this.getNodeParameter('buttonsList', i, {});
                        const buttonsOptions = this.getNodeParameter('buttonsOptions', i, {});
                        const requestBody = { phone };
                        const mode = this.getNodeParameter('buttonsMode', i, 'interactive');
                        const header = this.getNodeParameter('buttonsHeader', i, '');
                        const text = this.getNodeParameter('buttonsText', i, '');
                        const footer = this.getNodeParameter('buttonsFooter', i, '');
                        const mediaType = this.getNodeParameter('buttonsMediaType', i, 'none');
                        if (mode)
                            requestBody.mode = mode;
                        if (header)
                            requestBody.header = header;
                        if (text)
                            requestBody.text = text;
                        if (footer)
                            requestBody.footer = footer;
                        if (mediaType === 'image') {
                            const image = this.getNodeParameter('buttonsImage', i, '');
                            if (image)
                                requestBody.image = image;
                        }
                        else if (mediaType === 'video') {
                            const video = this.getNodeParameter('buttonsVideo', i, '');
                            if (video)
                                requestBody.video = video;
                        }
                        if (buttonsOptions.title)
                            requestBody.title = buttonsOptions.title;
                        if (buttonsOptions.caption)
                            requestBody.caption = buttonsOptions.caption;
                        if (buttonsOptions.id)
                            requestBody.id = buttonsOptions.id;
                        if (buttonsOptions.mimeType)
                            requestBody.mimeType = buttonsOptions.mimeType;
                        if (buttonsOptions.fileName)
                            requestBody.fileName = buttonsOptions.fileName;
                        if (buttonsOptions.check !== undefined)
                            requestBody.check = buttonsOptions.check;
                        const buttonsContextInfo = {};
                        applyReplyTo(buttonsContextInfo, buttonsOptions);
                        if (buttonsOptions.mentionedJid) {
                            const jids = buttonsOptions.mentionedJid.split(',').map((jid) => jid.trim()).filter(Boolean);
                            if (jids.length > 0)
                                buttonsContextInfo.mentionedJid = jids;
                        }
                        if (Object.keys(buttonsContextInfo).length > 0) {
                            requestBody.contextInfo = buttonsContextInfo;
                        }
                        const buttonsVersion = this.getNode().typeVersion;
                        let buttonsJson = '';
                        if (buttonsVersion >= 2) {
                            const buttonsSpecifyMode = this.getNodeParameter('buttonsSpecifyMode', i, 'fields');
                            if (buttonsSpecifyMode === 'json') {
                                buttonsJson = this.getNodeParameter('buttonsListJson', i, '');
                            }
                        }
                        else {
                            buttonsJson = buttonsOptions.buttonsJson || '';
                        }
                        if (buttonsJson) {
                            requestBody.buttons = parseJsonField(buttonsJson, 'Buttons (JSON)');
                        }
                        else if (buttonsList.buttons && Array.isArray(buttonsList.buttons)) {
                            const buttons = buttonsList.buttons.map((btn) => {
                                const button = {};
                                if (btn.buttonText)
                                    button.buttonText = btn.buttonText;
                                if (btn.buttonId)
                                    button.buttonId = btn.buttonId;
                                if (btn.type && btn.type !== 'quickReply')
                                    button.type = btn.type;
                                if (btn.url)
                                    button.url = btn.url;
                                if (btn.phoneNumber)
                                    button.phoneNumber = btn.phoneNumber;
                                if (btn.copyCode)
                                    button.copyCode = btn.copyCode;
                                if (btn.type === 'copy' && btn.buttonText)
                                    button.copyCodeText = btn.buttonText;
                                return button;
                            });
                            if (buttons.length > 0) {
                                requestBody.buttons = buttons;
                            }
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/buttons', requestBody, i);
                    }
                    else if (operation === 'sendCarousel') {
                        const phone = this.getNodeParameter('phone', i);
                        const header = this.getNodeParameter('carouselHeader', i, '');
                        const body = this.getNodeParameter('carouselBody', i);
                        const footer = this.getNodeParameter('carouselFooter', i, '');
                        const cardsMode = this.getNodeParameter('carouselCardsMode', i, 'fields');
                        const carouselOptions = this.getNodeParameter('carouselOptions', i, {});
                        const requestBody = { phone, body };
                        if (header)
                            requestBody.header = header;
                        if (footer)
                            requestBody.footer = footer;
                        if (carouselOptions.carouselType)
                            requestBody.carouselType = carouselOptions.carouselType;
                        if (carouselOptions.messageVersion)
                            requestBody.messageVersion = carouselOptions.messageVersion;
                        if (carouselOptions.id)
                            requestBody.id = carouselOptions.id;
                        if (carouselOptions.async !== undefined)
                            requestBody.async = carouselOptions.async;
                        if (cardsMode === 'json') {
                            const cardsJson = this.getNodeParameter('carouselCardsJson', i, '');
                            requestBody.cards = parseJsonField(cardsJson, 'Cards (JSON)');
                        }
                        else {
                            const carouselCards = this.getNodeParameter('carouselCards', i, {});
                            if (carouselCards.cards && Array.isArray(carouselCards.cards)) {
                                const cards = carouselCards.cards.map((card) => {
                                    const c = {};
                                    if (card.header)
                                        c.header = card.header;
                                    if (card.body)
                                        c.body = card.body;
                                    if (card.footer)
                                        c.footer = card.footer;
                                    if (card.headerType === 'image' && card.image) {
                                        c.headerType = 'image';
                                        c.image = card.image;
                                    }
                                    else if (card.headerType === 'video' && card.video) {
                                        c.headerType = 'video';
                                        c.video = card.video;
                                    }
                                    else if (card.header) {
                                        c.headerType = 'text';
                                    }
                                    const cardButtons = card.buttons;
                                    if ((cardButtons === null || cardButtons === void 0 ? void 0 : cardButtons.items) && Array.isArray(cardButtons.items)) {
                                        c.buttons = cardButtons.items.map((btn) => {
                                            const b = {};
                                            if (btn.buttonText)
                                                b.buttonText = btn.buttonText;
                                            if (btn.type)
                                                b.type = btn.type;
                                            if (btn.buttonId)
                                                b.buttonId = btn.buttonId;
                                            if (btn.url)
                                                b.url = btn.url;
                                            if (btn.copyCode)
                                                b.copyCode = btn.copyCode;
                                            if (btn.phoneNumber)
                                                b.phoneNumber = btn.phoneNumber;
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
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/carousel', requestBody, i);
                    }
                    else if (operation === 'sendPix') {
                        const phone = this.getNodeParameter('phone', i);
                        const keyType = this.getNodeParameter('pixKeyType', i);
                        const key = this.getNodeParameter('pixKey', i);
                        const name = this.getNodeParameter('pixName', i, '');
                        const pixOptions = this.getNodeParameter('pixOptions', i, {});
                        const requestBody = { phone, keyType, key };
                        if (name)
                            requestBody.name = name;
                        if (pixOptions.currency)
                            requestBody.currency = pixOptions.currency;
                        if (pixOptions.amount)
                            requestBody.amount = pixOptions.amount;
                        if (pixOptions.description)
                            requestBody.description = pixOptions.description;
                        if (pixOptions.instructions)
                            requestBody.instructions = pixOptions.instructions;
                        if (pixOptions.buttonParamsJSON) {
                            requestBody.buttonParams = parseJsonField(pixOptions.buttonParamsJSON, 'Button Params (JSON)');
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/pix', requestBody, i);
                    }
                    else if (operation === 'sendButtonsReply') {
                        const phone = this.getNodeParameter('phone', i);
                        const stanzaId = this.getNodeParameter('buttonsReplyStanzaId', i);
                        const selectedButtonId = this.getNodeParameter('buttonsReplySelectedButtonId', i, '');
                        const selectedDisplayText = this.getNodeParameter('buttonsReplySelectedDisplayText', i, '');
                        const kind = this.getNodeParameter('buttonsReplyKind', i, 'legacy');
                        const buttonsReplyOptions = this.getNodeParameter('buttonsReplyOptions', i, {});
                        const requestBody = { phone, stanzaId, kind };
                        if (selectedButtonId)
                            requestBody.selectedButtonId = selectedButtonId;
                        if (selectedDisplayText)
                            requestBody.selectedDisplayText = selectedDisplayText;
                        if (buttonsReplyOptions.participant)
                            requestBody.participant = buttonsReplyOptions.participant;
                        if (buttonsReplyOptions.cardIndex)
                            requestBody.cardIndex = buttonsReplyOptions.cardIndex;
                        if (buttonsReplyOptions.id)
                            requestBody.id = buttonsReplyOptions.id;
                        if (buttonsReplyOptions.async !== undefined)
                            requestBody.async = buttonsReplyOptions.async;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/buttons/reply', requestBody, i);
                    }
                    else if (operation === 'sendPollVote') {
                        const pollId = this.getNodeParameter('pollVoteId', i);
                        const optionsInput = this.getNodeParameter('pollVoteOptions', i);
                        const options = splitCommaList(optionsInput);
                        const pollVoteOptions = this.getNodeParameter('pollVoteAdditionalOptions', i, {});
                        const requestBody = { pollId, options };
                        if (pollVoteOptions.id)
                            requestBody.id = pollVoteOptions.id;
                        if (pollVoteOptions.async !== undefined)
                            requestBody.async = pollVoteOptions.async;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/poll/vote', requestBody, i);
                    }
                    else if (operation === 'sendRing') {
                        const phone = this.getNodeParameter('phone', i);
                        const ringOptions = this.getNodeParameter('ringOptions', i, {});
                        const requestBody = { phone };
                        if (ringOptions.check !== undefined)
                            requestBody.check = ringOptions.check;
                        if (ringOptions.durationSeconds)
                            requestBody.durationSeconds = ringOptions.durationSeconds;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/ring', requestBody, i);
                    }
                    else if (operation === 'sendList') {
                        const phone = this.getNodeParameter('phone', i);
                        const buttonText = this.getNodeParameter('listButtonText', i);
                        const description = this.getNodeParameter('listDescription', i, '');
                        const title = this.getNodeParameter('listTitle', i, '');
                        const footer = this.getNodeParameter('listFooter', i, '');
                        const listSections = this.getNodeParameter('listSections', i, {});
                        const listOptions = this.getNodeParameter('listOptions', i, {});
                        const requestBody = { phone, buttonText };
                        if (description)
                            requestBody.text = description;
                        if (title)
                            requestBody.title = title;
                        if (footer)
                            requestBody.footer = footer;
                        if (listOptions.id)
                            requestBody.id = listOptions.id;
                        if (listOptions.check !== undefined)
                            requestBody.check = listOptions.check;
                        const listContextInfo = {};
                        applyReplyTo(listContextInfo, listOptions);
                        if (listOptions.mentionedJid) {
                            const jids = listOptions.mentionedJid.split(',').map((jid) => jid.trim()).filter(Boolean);
                            if (jids.length > 0)
                                listContextInfo.mentionedJid = jids;
                        }
                        if (Object.keys(listContextInfo).length > 0) {
                            requestBody.contextInfo = listContextInfo;
                        }
                        const listVersion = this.getNode().typeVersion;
                        let listSectionsJson = '';
                        if (listVersion >= 2) {
                            const listSpecifyMode = this.getNodeParameter('listSpecifyMode', i, 'fields');
                            if (listSpecifyMode === 'json') {
                                listSectionsJson = this.getNodeParameter('listSectionsSourceJson', i, '');
                            }
                        }
                        else {
                            listSectionsJson = listOptions.listSectionsJson || '';
                        }
                        if (listSectionsJson) {
                            requestBody.sections = parseJsonField(listSectionsJson, 'Sections (JSON)');
                        }
                        else if (listSections.sections && Array.isArray(listSections.sections)) {
                            const sections = listSections.sections.map((section) => {
                                const sec = {};
                                if (section.title)
                                    sec.title = section.title;
                                const rowsData = section.rows;
                                if ((rowsData === null || rowsData === void 0 ? void 0 : rowsData.items) && Array.isArray(rowsData.items)) {
                                    sec.rows = rowsData.items.map((row) => {
                                        const r = {};
                                        if (row.title)
                                            r.title = row.title;
                                        if (row.desc)
                                            r.desc = row.desc;
                                        if (row.rowId)
                                            r.rowId = row.rowId;
                                        return r;
                                    });
                                }
                                return sec;
                            });
                            if (sections.length > 0) {
                                requestBody.sections = sections;
                            }
                        }
                        if (listOptions.listItemsJson) {
                            requestBody.list = parseJsonField(listOptions.listItemsJson, 'List (JSON)');
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/list', requestBody, i);
                    }
                    else if (operation === 'sendTemplate') {
                        const phone = this.getNodeParameter('phone', i);
                        const templateName = this.getNodeParameter('templateName', i);
                        const languageCode = this.getNodeParameter('templateLanguageCode', i);
                        const templateVariables = this.getNodeParameter('templateVariableValues', i, {});
                        const templateComponents = this.getNodeParameter('templateComponents', i, {});
                        const templateComponentsJson = this.getNodeParameter('templateComponentsJson', i, '');
                        const templateOptions = this.getNodeParameter('templateOptions', i, {});
                        const requestBody = {
                            phone,
                            templateName,
                            languageCode,
                        };
                        const templateVersion = this.getNode().typeVersion;
                        const templateMode = templateVersion >= 2
                            ? this.getNodeParameter('templateSpecifyMode', i, 'variables')
                            : '';
                        const templateUseJson = templateVersion >= 2 ? templateMode === 'json' : Boolean(templateComponentsJson);
                        const templateUseVariables = templateVersion >= 2 ? templateMode === 'variables' : true;
                        const templateUseComponents = templateVersion >= 2 ? templateMode === 'components' : true;
                        if (templateUseJson) {
                            requestBody.components = parseJsonField(templateComponentsJson, 'Template Components (JSON)');
                        }
                        else if (templateUseVariables) {
                            const rawVarEntries = templateVariables.variables || [];
                            const seenSlots = new Set();
                            for (const rawVar of rawVarEntries) {
                                const slot = String((_a = rawVar.slot) !== null && _a !== void 0 ? _a : '');
                                if (!slot)
                                    continue;
                                if (seenSlots.has(slot)) {
                                    const slotParts = slot.split('|');
                                    const slotLabel = slotParts.length > 3
                                        ? `${slotParts[0]} · {{${slotParts[3]}}} · ${slotParts[1]}`
                                        : slot;
                                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Duplicate template variable: "${slotLabel}" is configured more than once. Each slot can only be filled once.`, { itemIndex: i });
                                }
                                seenSlots.add(slot);
                            }
                            const inferredComponents = buildTemplateComponentsFromVariables(templateVariables);
                            if (inferredComponents.length > 0) {
                                requestBody.components = inferredComponents;
                            }
                            else if (templateUseComponents) {
                                const builtComponents = buildTemplateComponents(templateComponents);
                                if (builtComponents.length > 0) {
                                    requestBody.components = builtComponents;
                                }
                            }
                        }
                        else if (templateUseComponents) {
                            const builtComponents = buildTemplateComponents(templateComponents);
                            if (builtComponents.length > 0) {
                                requestBody.components = builtComponents;
                            }
                        }
                        if (templateOptions.id)
                            requestBody.id = templateOptions.id;
                        if (templateOptions.stanzaId)
                            requestBody.stanzaId = templateOptions.stanzaId;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/template', requestBody, i);
                    }
                    else if (operation === 'listTemplates') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/chat/templates', i);
                    }
                    else if (operation === 'downloadImage') {
                        const downloadPayload = {
                            url: this.getNodeParameter('downloadUrl', i),
                            mediaKey: this.getNodeParameter('downloadMediaKey', i),
                            mimeType: this.getNodeParameter('downloadMimeType', i),
                            fileSha256: this.getNodeParameter('downloadFileSha256', i),
                            fileLength: this.getNodeParameter('downloadFileLength', i),
                        };
                        const directPath = this.getNodeParameter('downloadDirectPath', i, '');
                        const fileEncSha256 = this.getNodeParameter('downloadFileEncSha256', i, '');
                        const generateLink = this.getNodeParameter('downloadGenerateLink', i);
                        if (directPath)
                            downloadPayload.directPath = directPath;
                        if (fileEncSha256)
                            downloadPayload.fileEncSha256 = fileEncSha256;
                        if (generateLink !== undefined)
                            downloadPayload.generateLink = generateLink;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/downloadimage', downloadPayload, i);
                    }
                    else if (operation === 'downloadAudio') {
                        const downloadPayload = {
                            url: this.getNodeParameter('downloadUrl', i),
                            mediaKey: this.getNodeParameter('downloadMediaKey', i),
                            mimeType: this.getNodeParameter('downloadMimeType', i),
                            fileSha256: this.getNodeParameter('downloadFileSha256', i),
                            fileLength: this.getNodeParameter('downloadFileLength', i),
                        };
                        const directPath = this.getNodeParameter('downloadDirectPath', i, '');
                        const fileEncSha256 = this.getNodeParameter('downloadFileEncSha256', i, '');
                        const generateLink = this.getNodeParameter('downloadGenerateLink', i);
                        if (directPath)
                            downloadPayload.directPath = directPath;
                        if (fileEncSha256)
                            downloadPayload.fileEncSha256 = fileEncSha256;
                        if (generateLink !== undefined)
                            downloadPayload.generateLink = generateLink;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/downloadaudio', downloadPayload, i);
                    }
                    else if (operation === 'downloadDocument') {
                        const downloadPayload = {
                            url: this.getNodeParameter('downloadUrl', i),
                            mediaKey: this.getNodeParameter('downloadMediaKey', i),
                            mimeType: this.getNodeParameter('downloadMimeType', i),
                            fileSha256: this.getNodeParameter('downloadFileSha256', i),
                            fileLength: this.getNodeParameter('downloadFileLength', i),
                        };
                        const directPath = this.getNodeParameter('downloadDirectPath', i, '');
                        const fileEncSha256 = this.getNodeParameter('downloadFileEncSha256', i, '');
                        const generateLink = this.getNodeParameter('downloadGenerateLink', i);
                        if (directPath)
                            downloadPayload.directPath = directPath;
                        if (fileEncSha256)
                            downloadPayload.fileEncSha256 = fileEncSha256;
                        if (generateLink !== undefined)
                            downloadPayload.generateLink = generateLink;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/downloaddocument', downloadPayload, i);
                    }
                    else if (operation === 'downloadVideo') {
                        const downloadPayload = {
                            url: this.getNodeParameter('downloadUrl', i),
                            mediaKey: this.getNodeParameter('downloadMediaKey', i),
                            mimeType: this.getNodeParameter('downloadMimeType', i),
                            fileSha256: this.getNodeParameter('downloadFileSha256', i),
                            fileLength: this.getNodeParameter('downloadFileLength', i),
                        };
                        const directPath = this.getNodeParameter('downloadDirectPath', i, '');
                        const fileEncSha256 = this.getNodeParameter('downloadFileEncSha256', i, '');
                        const generateLink = this.getNodeParameter('downloadGenerateLink', i);
                        if (directPath)
                            downloadPayload.directPath = directPath;
                        if (fileEncSha256)
                            downloadPayload.fileEncSha256 = fileEncSha256;
                        if (generateLink !== undefined)
                            downloadPayload.generateLink = generateLink;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/downloadvideo', downloadPayload, i);
                    }
                    else if (operation === 'edit') {
                        const messageId = this.getNodeParameter('messageId', i);
                        const phone = this.getNodeParameter('chatJid', i);
                        const newText = this.getNodeParameter('newText', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/edit', {
                            id: messageId,
                            phone,
                            body: newText,
                        }, i);
                    }
                    else if (operation === 'delete') {
                        const messageId = this.getNodeParameter('messageId', i);
                        const phone = this.getNodeParameter('chatJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/delete', {
                            id: messageId,
                            phone,
                        }, i);
                    }
                    else if (operation === 'react') {
                        const messageId = this.getNodeParameter('messageId', i);
                        const phone = this.getNodeParameter('chatJid', i);
                        const emoji = this.getNodeParameter('emoji', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/react', {
                            id: messageId,
                            phone,
                            body: emoji,
                        }, i);
                    }
                    else if (operation === 'markRead') {
                        const phone = this.getNodeParameter('phone', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/mark-all-read', {
                            phone,
                        }, i);
                    }
                    else if (operation === 'markMessageRead') {
                        const messageIdsInput = this.getNodeParameter('messageIds', i);
                        const chatJid = this.getNodeParameter('markReadChatJid', i);
                        const senderJid = this.getNodeParameter('markReadSenderJid', i, '');
                        const messageIds = splitCommaList(messageIdsInput);
                        const body = {
                            id: messageIds,
                            chat: chatJid,
                        };
                        if (senderJid)
                            body.sender = senderJid;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/markread', body, i);
                    }
                    else if (operation === 'archive') {
                        const phone = this.getNodeParameter('phone', i);
                        const archiveAction = this.getNodeParameter('archiveAction', i);
                        const shouldArchive = archiveAction === 'archive';
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/archive', {
                            phone,
                            archive: shouldArchive,
                        }, i);
                    }
                    else if (operation === 'mute') {
                        const phone = this.getNodeParameter('phone', i);
                        const muteAction = this.getNodeParameter('muteAction', i);
                        const shouldMute = muteAction === 'mute';
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/mute', {
                            phone,
                            mute: shouldMute,
                        }, i);
                    }
                    else if (operation === 'pin') {
                        const phone = this.getNodeParameter('phone', i);
                        const pinAction = this.getNodeParameter('pinAction', i);
                        const shouldPin = pinAction === 'pin';
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/pin', {
                            phone,
                            pin: shouldPin,
                        }, i);
                    }
                    else if (operation === 'presence') {
                        const phone = this.getNodeParameter('phone', i);
                        const state = this.getNodeParameter('presenceState', i);
                        const media = this.getNodeParameter('presenceMedia', i, '');
                        const body = { phone, state };
                        if (media)
                            body.media = media;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/presence', body, i);
                    }
                    else if (operation === 'listConversations') {
                        const filters = this.getNodeParameter('listConversationsFilters', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/chat/conversations', {}, filters, i);
                    }
                    else if (operation === 'listMessages') {
                        const filters = this.getNodeParameter('listMessagesFilters', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/chat/messages', {}, filters, i);
                    }
                    else if (operation === 'getConversationMessages') {
                        const jid = this.getNodeParameter('conversationJid', i);
                        const options = this.getNodeParameter('conversationMessagesOptions', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', `/chat/conversations/${encodeURIComponent(jid)}/messages`, {}, options, i);
                    }
                    else if (operation === 'searchConversation') {
                        const jid = this.getNodeParameter('conversationJid', i);
                        const options = this.getNodeParameter('searchConversationOptions', i, {});
                        const query = {
                            ...options,
                            q: this.getNodeParameter('searchTerm', i),
                        };
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', `/chat/conversations/${encodeURIComponent(jid)}/search`, {}, query, i);
                    }
                    else if (operation === 'getMessageMedia') {
                        const messageId = this.getNodeParameter('targetMessageId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', `/chat/messages/${encodeURIComponent(messageId)}/media`, i);
                    }
                    else if (operation === 'exportHistory') {
                        const options = this.getNodeParameter('exportHistoryOptions', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/chat/export', {}, options, i);
                    }
                    else if (operation === 'getConversationAttribution') {
                        const jid = this.getNodeParameter('conversationJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', `/chat/conversations/${encodeURIComponent(jid)}/attribution`, i);
                    }
                    else if (operation === 'clearConversation') {
                        const jid = this.getNodeParameter('conversationJid', i);
                        const options = this.getNodeParameter('conversationCleanupOptions', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', `/chat/conversations/${encodeURIComponent(jid)}/clear`, options, i);
                    }
                    else if (operation === 'deleteConversation') {
                        const jid = this.getNodeParameter('conversationJid', i);
                        const options = this.getNodeParameter('conversationCleanupOptions', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', `/chat/conversations/${encodeURIComponent(jid)}/delete`, options, i);
                    }
                    else if (operation === 'listLabels') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/chat/labels', i);
                    }
                    else if (operation === 'getConversationLabels') {
                        const jid = this.getNodeParameter('conversationJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', `/chat/conversations/${encodeURIComponent(jid)}/labels`, i);
                    }
                    else if (operation === 'setConversationLabels') {
                        const jid = this.getNodeParameter('conversationJid', i);
                        const collection = this.getNodeParameter('conversationLabels', i, {});
                        const entries = collection.label || [];
                        const labels = entries.map((entry) => {
                            const label = { label: entry.label };
                            if (entry.color)
                                label.color = entry.color;
                            return label;
                        });
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', `/chat/conversations/${encodeURIComponent(jid)}/labels`, { labels }, i);
                    }
                    else if (operation === 'listWaLabels') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/chat/wa-labels', i);
                    }
                    else if (operation === 'createWaLabel' || operation === 'updateWaLabel') {
                        const name = this.getNodeParameter('waLabelName', i);
                        const options = this.getNodeParameter('waLabelOptions', i, {});
                        const body = { name, ...options };
                        if (operation === 'createWaLabel') {
                            responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/wa-labels', body, i);
                        }
                        else {
                            const labelId = this.getNodeParameter('waLabelId', i);
                            responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', `/chat/wa-labels/${encodeURIComponent(labelId)}`, body, i);
                        }
                    }
                    else if (operation === 'deleteWaLabel') {
                        const labelId = this.getNodeParameter('waLabelId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'DELETE', `/chat/wa-labels/${encodeURIComponent(labelId)}`, i);
                    }
                    else if (operation === 'getConversationWaLabels') {
                        const jid = this.getNodeParameter('conversationJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', `/chat/conversations/${encodeURIComponent(jid)}/wa-labels`, i);
                    }
                    else if (operation === 'setConversationWaLabels') {
                        const jid = this.getNodeParameter('conversationJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', `/chat/conversations/${encodeURIComponent(jid)}/wa-labels`, { labelIds: parseWaLabelIds(this.getNodeParameter('waLabelIds', i, '')) }, i);
                    }
                    else if (operation === 'setMessageWaLabels') {
                        const messageId = this.getNodeParameter('targetMessageId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', `/chat/messages/${encodeURIComponent(messageId)}/wa-labels`, { labelIds: parseWaLabelIds(this.getNodeParameter('waLabelIds', i, '')) }, i);
                    }
                    else if (operation === 'forward') {
                        const options = this.getNodeParameter('forwardOptions', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/forward', {
                            phone: this.getNodeParameter('phone', i),
                            toPhone: this.getNodeParameter('forwardToPhone', i),
                            id: this.getNodeParameter('forwardMessageId', i),
                            ...options,
                        }, i);
                    }
                    else if (operation === 'star') {
                        const starAction = this.getNodeParameter('starAction', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/star', {
                            phone: this.getNodeParameter('phone', i),
                            id: this.getNodeParameter('starMessageId', i),
                            starred: starAction === 'star',
                        }, i);
                    }
                    else if (operation === 'unread') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/unread', { phone: this.getNodeParameter('phone', i) }, i);
                    }
                    else if (operation === 'pinMessage') {
                        const pinAction = this.getNodeParameter('pinMessageAction', i);
                        const shouldPin = pinAction === 'pin';
                        const body = {
                            phone: this.getNodeParameter('phone', i),
                            id: this.getNodeParameter('pinMessageId', i),
                            pinned: shouldPin,
                        };
                        if (shouldPin) {
                            body.duration = this.getNodeParameter('pinMessageDuration', i);
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/pin-message', body, i);
                    }
                    else if (operation === 'sendListReply') {
                        const options = this.getNodeParameter('listReplyOptions', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/send/list/reply', {
                            phone: this.getNodeParameter('phone', i),
                            stanzaId: this.getNodeParameter('listReplyStanzaId', i),
                            selectedRowId: this.getNodeParameter('listReplySelectedRowId', i),
                            ...options,
                        }, i);
                    }
                    else if (operation === 'listStickers') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/chat/stickers', i);
                    }
                    else if (operation === 'deleteSticker') {
                        const sha = this.getNodeParameter('stickerSha', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'DELETE', `/chat/stickers/${encodeURIComponent(sha)}`, i);
                    }
                    else if (operation === 'createTemplate') {
                        const components = parseJsonField(this.getNodeParameter('managedTemplateComponents', i), 'Components');
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chat/templates', {
                            name: this.getNodeParameter('managedTemplateName', i),
                            language: this.getNodeParameter('templateLanguage', i),
                            category: this.getNodeParameter('templateCategory', i),
                            components,
                        }, i);
                    }
                    else if (operation === 'updateTemplate') {
                        const templateId = this.getNodeParameter('templateId', i);
                        const components = parseJsonField(this.getNodeParameter('managedTemplateComponents', i), 'Components');
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', `/chat/templates/${encodeURIComponent(templateId)}`, { components }, i);
                    }
                    else if (operation === 'deleteTemplate') {
                        const templateId = this.getNodeParameter('templateId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'DELETE', `/chat/templates/${encodeURIComponent(templateId)}`, { name: this.getNodeParameter('managedTemplateName', i) }, i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'user') {
                    if (operation === 'getInfo') {
                        const phonesInput = this.getNodeParameter('phones', i);
                        const phones = phonesInput.split(',').map((p) => p.trim());
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/user/info', { phone: phones }, i);
                    }
                    else if (operation === 'checkWhatsApp') {
                        const phonesInput = this.getNodeParameter('phones', i);
                        const phones = phonesInput.split(',').map((p) => p.trim());
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/user/check', { phone: phones }, i);
                    }
                    else if (operation === 'getLid') {
                        const phone = this.getNodeParameter('lidPhone', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/user/lid/get', {}, { phone }, i);
                    }
                    else if (operation === 'getLidPost') {
                        const phone = this.getNodeParameter('lidPhone', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/user/lid/get', { phone }, i);
                    }
                    else if (operation === 'listLid') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/user/lid/list', i);
                    }
                    else if (operation === 'reverseLid') {
                        const lid = this.getNodeParameter('lidValue', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/user/lid/reverse', {}, { lid }, i);
                    }
                    else if (operation === 'reverseLidPost') {
                        const lid = this.getNodeParameter('lidValue', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/user/lid/reverse', { lid }, i);
                    }
                    else if (operation === 'getAvatar') {
                        const phone = this.getNodeParameter('phone', i);
                        const preview = this.getNodeParameter('preview', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/user/avatar', { phone, preview }, i);
                    }
                    else if (operation === 'getContacts') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/user/contacts', i);
                    }
                    else if (operation === 'setPresence') {
                        const presence = this.getNodeParameter('presence', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/user/presence', { type: presence }, i);
                    }
                    else if (operation === 'getPrivacySettings') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/user/privacy/settings', i);
                    }
                    else if (operation === 'getProfileName') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/user/profile/name', i);
                    }
                    else if (operation === 'updatePrivacySettings') {
                        const privacySettings = this.getNodeParameter('privacySettings', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', '/user/privacy/settings', privacySettings, i);
                    }
                    else if (operation === 'setProfileName') {
                        const profileName = this.getNodeParameter('profileName', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', '/user/profile/name', { pushName: profileName }, i);
                    }
                    else if (operation === 'setProfileStatus') {
                        const statusText = this.getNodeParameter('statusText', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', '/user/profile/status', { status: statusText }, i);
                    }
                    else if (operation === 'block') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/user/block', { phone: this.getNodeParameter('blockPhone', i) }, i);
                    }
                    else if (operation === 'unblock') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/user/unblock', { phone: this.getNodeParameter('blockPhone', i) }, i);
                    }
                    else if (operation === 'getContact') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/user/contact', {}, { contactId: this.getNodeParameter('contactId', i) }, i);
                    }
                    else if (operation === 'setProfileAvatar') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', '/user/profile/avatar', { image: this.getNodeParameter('profileAvatarImage', i) }, i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'webhook') {
                    if (operation === 'list') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/webhook', i);
                    }
                    else if (operation === 'create') {
                        const url = this.getNodeParameter('url', i);
                        const events = this.getNodeParameter('events', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/webhook', { url, events }, i);
                    }
                    else if (operation === 'update') {
                        const webhookId = this.getNodeParameter('webhookId', i);
                        const updateFields = this.getNodeParameter('updateFields', i);
                        const body = {};
                        if (updateFields.url)
                            body.url = updateFields.url;
                        if (updateFields.events)
                            body.events = updateFields.events;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', `/webhook/${webhookId}`, body, i);
                    }
                    else if (operation === 'delete') {
                        const webhookId = this.getNodeParameter('webhookId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'DELETE', `/webhook/${webhookId}`, i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'chatwoot') {
                    if (operation === 'configure') {
                        const url = this.getNodeParameter('url', i);
                        const accountId = this.getNodeParameter('accountId', i);
                        const configOptions = this.getNodeParameter('configOptions', i, {});
                        const body = {
                            url,
                            accountId,
                        };
                        if (configOptions.enabled !== undefined)
                            body.enabled = configOptions.enabled;
                        if (configOptions.chatwootToken)
                            body.token = configOptions.chatwootToken;
                        if (configOptions.nameInbox)
                            body.nameInbox = configOptions.nameInbox;
                        if (configOptions.chatwootInboxId !== undefined) {
                            body.chatwootInboxId = configOptions.chatwootInboxId;
                        }
                        if (configOptions.signMsg !== undefined)
                            body.signMsg = configOptions.signMsg;
                        if (configOptions.signDelimiter)
                            body.signDelimiter = configOptions.signDelimiter;
                        if (configOptions.reopenConversation !== undefined) {
                            body.reopenConversation = configOptions.reopenConversation;
                        }
                        if (configOptions.conversationPending !== undefined) {
                            body.conversationPending = configOptions.conversationPending;
                        }
                        if (configOptions.mergeBrazilContacts !== undefined) {
                            body.mergeBrazilContacts = configOptions.mergeBrazilContacts;
                        }
                        if (configOptions.ignoreJids)
                            body.ignoreJids = configOptions.ignoreJids;
                        if (configOptions.ignoreGroups !== undefined)
                            body.ignoreGroups = configOptions.ignoreGroups;
                        if (configOptions.enableTypingIndicator !== undefined) {
                            body.enableTypingIndicator = configOptions.enableTypingIndicator;
                        }
                        if (configOptions.transcriptionEnabled !== undefined) {
                            body.transcriptionEnabled = configOptions.transcriptionEnabled;
                        }
                        if (configOptions.transcriptionProvider) {
                            body.transcriptionProvider = configOptions.transcriptionProvider;
                        }
                        if (configOptions.openaiApiKey)
                            body.openaiApiKey = configOptions.openaiApiKey;
                        if (configOptions.openaiModel)
                            body.openaiModel = configOptions.openaiModel;
                        if (configOptions.openaiApiBaseUrl) {
                            body.openaiApiBaseUrl = configOptions.openaiApiBaseUrl;
                        }
                        if (configOptions.groqApiKey)
                            body.groqApiKey = configOptions.groqApiKey;
                        if (configOptions.groqModel)
                            body.groqModel = configOptions.groqModel;
                        if (configOptions.groqApiBaseUrl) {
                            body.groqApiBaseUrl = configOptions.groqApiBaseUrl;
                        }
                        if (configOptions.proxyUrl)
                            body.proxyUrl = configOptions.proxyUrl;
                        if (configOptions.chatwootDbEnabled !== undefined) {
                            body.chatwootDbEnabled = configOptions.chatwootDbEnabled;
                        }
                        if (configOptions.chatwootDbHost)
                            body.chatwootDbHost = configOptions.chatwootDbHost;
                        if (configOptions.chatwootDbPort !== undefined) {
                            body.chatwootDbPort = configOptions.chatwootDbPort;
                        }
                        if (configOptions.chatwootDbName)
                            body.chatwootDbName = configOptions.chatwootDbName;
                        if (configOptions.chatwootDbUser)
                            body.chatwootDbUser = configOptions.chatwootDbUser;
                        if (configOptions.chatwootDbPass)
                            body.chatwootDbPass = configOptions.chatwootDbPass;
                        if (configOptions.messageDeliveryTimeoutSeconds !== undefined) {
                            body.messageDeliveryTimeoutSeconds = configOptions.messageDeliveryTimeoutSeconds;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chatwoot/config', body, i);
                    }
                    else if (operation === 'getConfig') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/chatwoot/config', i);
                    }
                    else if (operation === 'deleteConfig') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'DELETE', '/chatwoot/config', i);
                    }
                    else if (operation === 'status') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/chatwoot/status', i);
                    }
                    else if (operation === 'test') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chatwoot/test', i);
                    }
                    else if (operation === 'createInbox') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chatwoot/create-inbox', i);
                    }
                    else if (operation === 'updateInbox') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PATCH', '/chatwoot/update-inbox', i);
                    }
                    else if (operation === 'cleanup') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/chatwoot/cleanup', i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'group') {
                    if (operation === 'list') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/group/list', i);
                    }
                    else if (operation === 'getInfo') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/group/info', {}, { groupJid }, i);
                    }
                    else if (operation === 'getInviteLink') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        const reset = this.getNodeParameter('resetInvite', i);
                        const query = { groupJid };
                        if (reset)
                            query.reset = true;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/group/invitelink', {}, query, i);
                    }
                    else if (operation === 'create') {
                        const name = this.getNodeParameter('groupName', i);
                        const participantsInput = this.getNodeParameter('participants', i);
                        const participants = splitCommaList(participantsInput);
                        const options = this.getNodeParameter('groupCreateOptions', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/create', { name, participants, ...options }, i);
                    }
                    else if (operation === 'announce') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        const announce = this.getNodeParameter('announceEnabled', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/announce', { groupJid, announce }, i);
                    }
                    else if (operation === 'ephemeral') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        const duration = this.getNodeParameter('ephemeralDuration', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/ephemeral', { groupJid, duration }, i);
                    }
                    else if (operation === 'inviteInfo') {
                        const code = this.getNodeParameter('inviteCode', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/inviteinfo', { code }, i);
                    }
                    else if (operation === 'join') {
                        const code = this.getNodeParameter('inviteCode', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/join', { code }, i);
                    }
                    else if (operation === 'leave') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/leave', { groupJid }, i);
                    }
                    else if (operation === 'locked') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        const locked = this.getNodeParameter('lockedEnabled', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/locked', { groupJid, locked }, i);
                    }
                    else if (operation === 'setName') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        const name = this.getNodeParameter('newGroupName', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/name', { groupJid, name }, i);
                    }
                    else if (operation === 'setPhoto') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        const image = this.getNodeParameter('groupPhoto', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/photo', { groupJid, image }, i);
                    }
                    else if (operation === 'removePhoto') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/photo/remove', { groupJid }, i);
                    }
                    else if (operation === 'setTopic') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        const topic = this.getNodeParameter('groupTopic', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/topic', { groupJid, topic }, i);
                    }
                    else if (operation === 'updateParticipants') {
                        const groupJid = this.getNodeParameter('groupJid', i);
                        const action = this.getNodeParameter('participantAction', i);
                        const participantsInput = this.getNodeParameter('participantPhones', i);
                        const phone = splitCommaList(participantsInput);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/updateparticipants', { groupJid, action, phone }, i);
                    }
                    else if (operation === 'setJoinApproval') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/joinapproval', {
                            groupJid: this.getNodeParameter('groupJid', i),
                            enabled: this.getNodeParameter('groupJoinApprovalEnabled', i),
                        }, i);
                    }
                    else if (operation === 'listJoinRequests') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/group/joinrequests', {}, { groupJid: this.getNodeParameter('groupJid', i) }, i);
                    }
                    else if (operation === 'decideJoinRequests') {
                        const participantsInput = this.getNodeParameter('groupJoinRequestParticipants', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/group/joinrequests', {
                            groupJid: this.getNodeParameter('groupJid', i),
                            participants: splitCommaList(participantsInput),
                            action: this.getNodeParameter('groupJoinRequestAction', i),
                        }, i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'community') {
                    if (operation === 'list') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/community/list', i);
                    }
                    else if (operation === 'getInfo') {
                        const communityJid = this.getNodeParameter('communityJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/community/info', {}, { communityJid }, i);
                    }
                    else if (operation === 'getSubGroups') {
                        const communityJid = this.getNodeParameter('communityJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/community/subgroups', {}, { communityJid }, i);
                    }
                    else if (operation === 'getParticipants') {
                        const communityJid = this.getNodeParameter('communityJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/community/participants', {}, { communityJid }, i);
                    }
                    else if (operation === 'create') {
                        const name = this.getNodeParameter('communityName', i);
                        const participantsInput = this.getNodeParameter('communityParticipants', i, '');
                        const options = this.getNodeParameter('communityCreateOptions', i, {});
                        const body = { name };
                        const participants = splitCommaList(participantsInput);
                        if (participants.length > 0)
                            body.participants = participants;
                        if (options.announce !== undefined)
                            body.announce = options.announce;
                        if (options.locked !== undefined)
                            body.locked = options.locked;
                        if (options.joinApprovalRequired !== undefined) {
                            body.joinApprovalRequired = options.joinApprovalRequired;
                        }
                        if (options.defaultMembershipApprovalMode) {
                            body.defaultMembershipApprovalMode = options.defaultMembershipApprovalMode;
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/community/create', body, i);
                    }
                    else if (operation === 'update') {
                        const communityJid = this.getNodeParameter('communityJid', i);
                        const updateFields = this.getNodeParameter('communityUpdateFields', i, {});
                        if (Object.keys(updateFields).length === 0) {
                            throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'No fields to update. Add at least one field under "Fields to Update".', { itemIndex: i });
                        }
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/community/update', { communityJid, ...updateFields }, i);
                    }
                    else if (operation === 'delete') {
                        const communityJid = this.getNodeParameter('communityJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/community/delete', { communityJid }, i);
                    }
                    else if (operation === 'link') {
                        const parentJid = this.getNodeParameter('parentJid', i);
                        const childJid = this.getNodeParameter('childJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/community/link', { parentJid, childJid }, i);
                    }
                    else if (operation === 'unlink') {
                        const parentJid = this.getNodeParameter('parentJid', i);
                        const childJid = this.getNodeParameter('childJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/community/unlink', { parentJid, childJid }, i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'status') {
                    if (operation === 'sendText') {
                        const text = this.getNodeParameter('statusText', i);
                        const backgroundColor = this.getNodeParameter('statusBackgroundColor', i, '');
                        const textColor = this.getNodeParameter('statusTextColor', i, '');
                        const font = this.getNodeParameter('statusFont', i);
                        const id = this.getNodeParameter('statusId', i, '');
                        const body = { text };
                        if (backgroundColor)
                            body.backgroundColor = backgroundColor;
                        if (textColor)
                            body.textColor = textColor;
                        if (!Number.isNaN(font))
                            body.font = font;
                        if (id)
                            body.id = id;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/status/send-text', body, i);
                    }
                    else if (operation === 'sendImage') {
                        const image = this.getNodeParameter('statusImage', i);
                        const caption = this.getNodeParameter('statusImageCaption', i, '');
                        const mimeType = this.getNodeParameter('statusImageMimeType', i, '');
                        const id = this.getNodeParameter('statusImageId', i, '');
                        const body = { image };
                        if (caption)
                            body.caption = caption;
                        if (mimeType)
                            body.mimeType = mimeType;
                        if (id)
                            body.id = id;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/status/send-image', body, i);
                    }
                    else if (operation === 'sendVideo') {
                        const video = this.getNodeParameter('statusVideo', i);
                        const caption = this.getNodeParameter('statusVideoCaption', i, '');
                        const mimeType = this.getNodeParameter('statusVideoMimeType', i, '');
                        const id = this.getNodeParameter('statusVideoId', i, '');
                        const body = { video };
                        if (caption)
                            body.caption = caption;
                        if (mimeType)
                            body.mimeType = mimeType;
                        if (id)
                            body.id = id;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/status/send-video', body, i);
                    }
                    else if (operation === 'delete') {
                        const id = this.getNodeParameter('deleteStatusId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/status/delete', { id }, i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'folder') {
                    if (operation === 'listInstances') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/folder/instances', i);
                    }
                    else if (operation === 'createInstance') {
                        const extra = this.getNodeParameter('folderInstanceAdditionalFields', i, {});
                        const body = {
                            name: this.getNodeParameter('folderInstanceName', i),
                            token: this.getNodeParameter('folderInstanceToken', i),
                        };
                        if (extra.bindAddress)
                            body.bindAddress = extra.bindAddress;
                        if (extra.expiration)
                            body.expiration = extra.expiration;
                        for (const key of ['metadata', 'proxyConfig', 's3Config']) {
                            const parsed = parseJsonField(extra[key], key);
                            if (Object.keys(parsed).length > 0)
                                body[key] = parsed;
                        }
                        Object.assign(body, parseJsonField(this.getNodeParameter('folderInstanceData', i, '') || extra.folderInstanceData, 'Instance Data (JSON)'));
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/folder/instances', body, i);
                    }
                    else if (operation === 'updateMetadata') {
                        const metadata = parseJsonField(this.getNodeParameter('folderMetadata', i), 'Metadata (JSON)');
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PATCH', '/folder/metadata', { metadata }, i);
                    }
                    else if (operation === 'deleteInstance') {
                        const instanceId = this.getNodeParameter('folderInstanceId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'DELETE', `/folder/instances/${instanceId}`, i);
                    }
                    else if (operation === 'deleteInstanceFull') {
                        const instanceId = this.getNodeParameter('folderInstanceId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'DELETE', `/folder/instances/${instanceId}/full`, i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'newsletter') {
                    if (operation === 'list') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/newsletter/list', i);
                    }
                    else if (operation === 'follow') {
                        const phone = this.getNodeParameter('newsletterJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/follow', { phone }, i);
                    }
                    else if (operation === 'unfollow') {
                        const phone = this.getNodeParameter('newsletterJid', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/unfollow', { phone }, i);
                    }
                    else if (operation === 'react') {
                        const phone = this.getNodeParameter('newsletterJid', i);
                        const serverId = this.getNodeParameter('newsletterServerId', i);
                        const reaction = this.getNodeParameter('newsletterReaction', i);
                        const options = this.getNodeParameter('newsletterReactOptions', i, {});
                        const body = { phone, serverId, reaction };
                        if (options.id)
                            body.id = options.id;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/react', body, i);
                    }
                    else if (operation === 'sendText') {
                        const phone = this.getNodeParameter('newsletterJid', i);
                        const text = this.getNodeParameter('newsletterText', i);
                        const options = this.getNodeParameter('newsletterTextOptions', i, {});
                        const body = { phone, body: text };
                        if (options.id)
                            body.id = options.id;
                        if (options.linkPreview !== undefined)
                            body.linkPreview = options.linkPreview;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/send/text', body, i);
                    }
                    else if (operation === 'sendImage') {
                        const phone = this.getNodeParameter('newsletterJid', i);
                        const image = this.getNodeParameter('newsletterImage', i);
                        const options = this.getNodeParameter('newsletterImageOptions', i, {});
                        const body = { phone, image };
                        if (options.caption)
                            body.caption = options.caption;
                        if (options.fileName)
                            body.fileName = options.fileName;
                        if (options.mimeType)
                            body.mimeType = options.mimeType;
                        if (options.id)
                            body.id = options.id;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/send/image', body, i);
                    }
                    else if (operation === 'sendVideo') {
                        const phone = this.getNodeParameter('newsletterJid', i);
                        const video = this.getNodeParameter('newsletterVideo', i);
                        const options = this.getNodeParameter('newsletterVideoOptions', i, {});
                        const body = { phone, video };
                        if (options.caption)
                            body.caption = options.caption;
                        if (options.fileName)
                            body.fileName = options.fileName;
                        if (options.mimeType)
                            body.mimeType = options.mimeType;
                        if (options.id)
                            body.id = options.id;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/send/video', body, i);
                    }
                    else if (operation === 'sendDocument') {
                        const phone = this.getNodeParameter('newsletterJid', i);
                        const document = this.getNodeParameter('newsletterDocument', i);
                        const fileName = this.getNodeParameter('newsletterFileName', i);
                        const options = this.getNodeParameter('newsletterDocumentOptions', i, {});
                        const body = { phone, document, fileName };
                        if (options.caption)
                            body.caption = options.caption;
                        if (options.mimeType)
                            body.mimeType = options.mimeType;
                        if (options.id)
                            body.id = options.id;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/send/document', body, i);
                    }
                    else if (operation === 'sendAudio') {
                        const phone = this.getNodeParameter('newsletterJid', i);
                        const audio = this.getNodeParameter('newsletterAudio', i);
                        const options = this.getNodeParameter('newsletterAudioOptions', i, {});
                        const body = { phone, audio, ...options };
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/send/audio', body, i);
                    }
                    else if (operation === 'sendSticker') {
                        const phone = this.getNodeParameter('newsletterJid', i);
                        const sticker = this.getNodeParameter('newsletterSticker', i);
                        const options = this.getNodeParameter('newsletterStickerOptions', i, {});
                        const body = { phone, sticker, ...options };
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/send/sticker', body, i);
                    }
                    else if (operation === 'getInfo') {
                        const lookupBy = this.getNodeParameter('newsletterLookupBy', i);
                        const query = lookupBy === 'invite'
                            ? { invite: this.getNodeParameter('newsletterInvite', i) }
                            : { jid: this.getNodeParameter('newsletterInfoJid', i) };
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/newsletter/info', {}, query, i);
                    }
                    else if (operation === 'getMessages') {
                        const options = this.getNodeParameter('newsletterMessagesOptions', i, {});
                        const query = {
                            jid: this.getNodeParameter('newsletterJid', i),
                            ...options,
                        };
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/newsletter/messages', {}, query, i);
                    }
                    else if (operation === 'create') {
                        const options = this.getNodeParameter('newsletterCreateOptions', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/create', { name: this.getNodeParameter('newsletterName', i), ...options }, i);
                    }
                    else if (operation === 'update') {
                        const fields = this.getNodeParameter('newsletterUpdateFields', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/update', { jid: this.getNodeParameter('newsletterJid', i), ...fields }, i);
                    }
                    else if (operation === 'delete') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/delete', { jid: this.getNodeParameter('newsletterJid', i) }, i);
                    }
                    else if (operation === 'mute') {
                        const muteAction = this.getNodeParameter('newsletterMuteAction', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/newsletter/mute', {
                            jid: this.getNodeParameter('newsletterJid', i),
                            mute: muteAction === 'mute',
                        }, i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'paidTraffic') {
                    if (operation === 'getConfig') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/paid-traffic/config', i);
                    }
                    else if (operation === 'saveConfig') {
                        const fbGraphAccessToken = this.getNodeParameter('fbGraphAccessToken', i, '');
                        const autoEnrichEnabled = this.getNodeParameter('autoEnrichEnabled', i);
                        const body = {
                            fbGraphAccessToken,
                            autoEnrichEnabled,
                        };
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/paid-traffic/config', body, i);
                    }
                    else if (operation === 'getConversionEvents') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/paid-traffic/conversion-events', i);
                    }
                    else if (operation === 'getLeads') {
                        const query = {};
                        const search = this.getNodeParameter('leadsSearch', i, '');
                        const dateFrom = this.getNodeParameter('leadsDateFrom', i, '');
                        const dateTo = this.getNodeParameter('leadsDateTo', i, '');
                        const campaign = this.getNodeParameter('leadsCampaign', i, '');
                        const adset = this.getNodeParameter('leadsAdset', i, '');
                        const creative = this.getNodeParameter('leadsCreative', i, '');
                        const limit = this.getNodeParameter('leadsLimit', i);
                        const offset = this.getNodeParameter('leadsOffset', i);
                        const sort = this.getNodeParameter('leadsSort', i, '');
                        const order = this.getNodeParameter('leadsOrder', i, '');
                        if (search)
                            query.search = search;
                        if (dateFrom)
                            query.dateFrom = dateFrom;
                        if (dateTo)
                            query.dateTo = dateTo;
                        if (campaign)
                            query.campaign = campaign;
                        if (adset)
                            query.adset = adset;
                        if (creative)
                            query.creative = creative;
                        if (limit)
                            query.limit = limit;
                        if (offset)
                            query.offset = offset;
                        if (sort)
                            query.sort = sort;
                        if (order)
                            query.order = order;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/paid-traffic/leads', {}, query, i);
                    }
                    else if (operation === 'exportLeads') {
                        const search = this.getNodeParameter('leadsSearch', i, '');
                        const query = {};
                        if (search)
                            query.search = search;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/paid-traffic/leads/export', {}, query, i);
                    }
                    else if (operation === 'getStats') {
                        const weekStart = this.getNodeParameter('statsWeekStart', i, '');
                        const query = {};
                        if (weekStart)
                            query.weekStart = weekStart;
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/paid-traffic/stats', {}, query, i);
                    }
                    else if (operation === 'enrichLead') {
                        const leadId = this.getNodeParameter('leadId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', `/paid-traffic/leads/${leadId}/enrich`, i);
                    }
                    else if (operation === 'sendConversion') {
                        const leadId = this.getNodeParameter('leadId', i);
                        const eventName = this.getNodeParameter('conversionEventName', i);
                        const value = this.getNodeParameter('conversionValue', i);
                        const currency = this.getNodeParameter('conversionCurrency', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', `/paid-traffic/leads/${leadId}/send-conversion`, {
                            eventName,
                            value,
                            currency,
                        }, i);
                    }
                    else if (operation === 'getContacts') {
                        const filters = this.getNodeParameter('contactsFilters', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/paid-traffic/contacts', {}, filters, i);
                    }
                    else if (operation === 'getFunnel') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/paid-traffic/funnel', i);
                    }
                    else if (operation === 'saveFunnel') {
                        const collection = this.getNodeParameter('funnelStages', i, {});
                        const entries = collection.stages || [];
                        const stages = entries.map((entry, position) => {
                            var _a;
                            const stage = {
                                position,
                                label: entry.label,
                                eventNames: splitCommaList(String((_a = entry.eventNames) !== null && _a !== void 0 ? _a : '')),
                            };
                            if (entry.id)
                                stage.id = entry.id;
                            if (entry.color)
                                stage.color = entry.color;
                            return stage;
                        });
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'PUT', '/paid-traffic/funnel', { stages }, i);
                    }
                    else if (operation === 'getTrackingEvents') {
                        const options = this.getNodeParameter('trackingEventsOptions', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/paid-traffic/tracking-events', {}, options, i);
                    }
                    else if (operation === 'getCampaigns') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', '/paid-traffic/campaigns', i);
                    }
                    else if (operation === 'saveCampaign') {
                        const extra = this.getNodeParameter('campaignAdditionalFields', i, {});
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/paid-traffic/campaigns', {
                            slug: this.getNodeParameter('campaignSlug', i),
                            destinationPhone: this.getNodeParameter('campaignDestinationPhone', i),
                            pageDomain: this.getNodeParameter('campaignPageDomain', i),
                            ...extra,
                        }, i);
                    }
                    else if (operation === 'deleteCampaign') {
                        const campaignId = this.getNodeParameter('trackingCampaignId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'DELETE', `/paid-traffic/campaigns/${encodeURIComponent(campaignId)}`, i);
                    }
                    else if (operation === 'getLead') {
                        const leadId = this.getNodeParameter('leadId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', `/paid-traffic/leads/${encodeURIComponent(leadId)}`, i);
                    }
                    else if (operation === 'getLeadJourney') {
                        const leadId = this.getNodeParameter('leadId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', `/paid-traffic/leads/${encodeURIComponent(leadId)}/journey`, i);
                    }
                    else if (operation === 'getConversionHistory') {
                        const leadId = this.getNodeParameter('leadId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', `/paid-traffic/leads/${encodeURIComponent(leadId)}/conversion-history`, i);
                    }
                    else if (operation === 'getLeadUserDataCache') {
                        const leadId = this.getNodeParameter('leadId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'GET', `/paid-traffic/leads/${encodeURIComponent(leadId)}/user-data-cache`, i);
                    }
                    else if (operation === 'resolveLeadLid') {
                        const leadId = this.getNodeParameter('leadId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', `/paid-traffic/leads/${encodeURIComponent(leadId)}/resolve-lid`, i);
                    }
                    else if (operation === 'sendLeadWebhook') {
                        const leadId = this.getNodeParameter('leadId', i);
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', `/paid-traffic/leads/${encodeURIComponent(leadId)}/webhook`, i);
                    }
                    else if (operation === 'testConversion') {
                        responseData = await GenericFunctions_1.fzapApiRequest.call(this, 'POST', '/paid-traffic/test-conversion', i);
                    }
                    else {
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else if (resource === 'download') {
                    if (operation === 'getFile') {
                        const downloadToken = this.getNodeParameter('downloadToken', i);
                        const binaryProperty = this.getNodeParameter('downloadBinaryProperty', i, 'data');
                        const baseUrl = credentials.baseUrl.replace(/\/$/, '');
                        const options = {
                            method: 'GET',
                            url: `${baseUrl}/download/${downloadToken}`,
                            encoding: 'arraybuffer',
                            returnFullResponse: true,
                            ignoreHttpStatusErrors: true,
                        };
                        const response = await this.helpers.httpRequest(options);
                        if (response.statusCode >= 400) {
                            throw new n8n_workflow_1.NodeOperationError(this.getNode(), ((_b = response.body) === null || _b === void 0 ? void 0 : _b.error) || ((_c = response.body) === null || _c === void 0 ? void 0 : _c.message) || `HTTP ${response.statusCode}`, { itemIndex: i });
                        }
                        const binaryData = await this.helpers.prepareBinaryData(response.body);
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
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown operation: ${operation}`);
                    }
                }
                else {
                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Unknown resource: ${resource}`);
                }
                const executionData = this.helpers.constructExecutionMetaData(this.helpers.returnJsonArray(responseData), { itemData: { item: i } });
                returnData.push(...executionData);
            }
            catch (error) {
                if (this.continueOnFail()) {
                    returnData.push({
                        json: { error: error.message },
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
exports.FZAP = FZAP;
//# sourceMappingURL=FZAP.node.js.map