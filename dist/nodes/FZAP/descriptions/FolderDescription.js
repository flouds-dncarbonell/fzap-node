"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.folderFields = exports.folderOperations = void 0;
exports.folderOperations = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
            show: {
                resource: ['folder'],
            },
        },
        options: [
            {
                name: 'Create Instance',
                value: 'createInstance',
                description: 'Create an instance in a folder',
                action: 'Create folder instance',
            },
            {
                name: 'Delete Instance',
                value: 'deleteInstance',
                description: 'Remove instance from folder',
                action: 'Delete folder instance',
            },
            {
                name: 'Delete Instance (Full)',
                value: 'deleteInstanceFull',
                description: 'Delete instance completely',
                action: 'Delete folder instance fully',
            },
            {
                name: 'List Instances',
                value: 'listInstances',
                description: 'List instances in folders',
                action: 'List folder instances',
            },
            {
                name: 'Update Metadata',
                value: 'updateMetadata',
                description: 'Replace the metadata of the authenticated folder',
                action: 'Update folder metadata',
            },
        ],
        default: 'listInstances',
    },
];
exports.folderFields = [
    {
        displayName: 'Instance ID',
        name: 'folderInstanceId',
        type: 'string',
        required: true,
        default: '',
        displayOptions: {
            show: {
                resource: ['folder'],
                operation: ['deleteInstance', 'deleteInstanceFull'],
            },
        },
    },
    {
        displayName: 'Instance Name',
        name: 'folderInstanceName',
        type: 'string',
        required: true,
        default: '',
        description: 'Name of the instance to create in the folder',
        displayOptions: {
            show: {
                resource: ['folder'],
                operation: ['createInstance'],
            },
        },
    },
    {
        displayName: 'Instance Token',
        name: 'folderInstanceToken',
        type: 'string',
        typeOptions: {
            password: true,
        },
        required: true,
        default: '',
        description: 'Token the new instance will authenticate with',
        displayOptions: {
            show: {
                resource: ['folder'],
                operation: ['createInstance'],
            },
        },
    },
    {
        displayName: 'Additional Fields',
        name: 'folderInstanceAdditionalFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        displayOptions: {
            show: {
                resource: ['folder'],
                operation: ['createInstance'],
            },
        },
        options: [
            {
                displayName: 'Bind Address',
                name: 'bindAddress',
                type: 'string',
                default: '',
                description: 'Local address the instance binds outgoing connections to',
            },
            {
                displayName: 'Expiration',
                name: 'expiration',
                type: 'number',
                default: 0,
                description: 'Expiration in seconds. 0 means it never expires.',
            },
            {
                displayName: 'Instance Data (JSON)',
                name: 'folderInstanceData',
                type: 'string',
                typeOptions: {
                    rows: 4,
                },
                default: '',
                description: 'Legacy escape hatch. Merged under the fields above, so anything set here wins. Only needed for keys this form does not expose yet.',
            },
            {
                displayName: 'Metadata (JSON)',
                name: 'metadata',
                type: 'json',
                default: '{}',
                description: 'Free-form metadata object stored with the instance',
            },
            {
                displayName: 'Proxy Config (JSON)',
                name: 'proxyConfig',
                type: 'json',
                default: '{}',
                description: 'Proxy settings for the instance. Nested shape defined by the API.',
            },
            {
                displayName: 'S3 Config (JSON)',
                name: 's3Config',
                type: 'json',
                default: '{}',
                description: 'S3 storage settings for the instance. Nested shape defined by the API.',
            },
        ],
    },
    {
        displayName: 'Metadata (JSON)',
        name: 'folderMetadata',
        type: 'json',
        required: true,
        default: '{}',
        description: 'Metadata object for the folder. This replaces the stored metadata rather than merging into it.',
        displayOptions: {
            show: {
                resource: ['folder'],
                operation: ['updateMetadata'],
            },
        },
    },
];
//# sourceMappingURL=FolderDescription.js.map