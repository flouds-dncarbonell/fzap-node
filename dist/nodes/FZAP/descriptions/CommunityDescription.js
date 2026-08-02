"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.communityFields = exports.communityOperations = void 0;
exports.communityOperations = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
            show: {
                resource: ['community'],
            },
        },
        options: [
            {
                name: 'Create',
                value: 'create',
                description: 'Create a new community',
                action: 'Create a community',
            },
            {
                name: 'Delete',
                value: 'delete',
                description: 'Leave a community with the connected account',
                action: 'Delete a community',
            },
            {
                name: 'Get Info',
                value: 'getInfo',
                description: 'Get community information',
                action: 'Get community info',
            },
            {
                name: 'Get Participants',
                value: 'getParticipants',
                description: 'List participants across all groups linked to a community',
                action: 'Get community participants',
            },
            {
                name: 'Get Subgroups',
                value: 'getSubGroups',
                description: 'List groups linked to a community',
                action: 'Get community subgroups',
            },
            {
                name: 'Link Group',
                value: 'link',
                description: 'Link an existing group to a community',
                action: 'Link a group to a community',
            },
            {
                name: 'List',
                value: 'list',
                description: 'List communities the account belongs to',
                action: 'List communities',
            },
            {
                name: 'Unlink Group',
                value: 'unlink',
                description: 'Unlink a group from a community',
                action: 'Unlink a group from a community',
            },
            {
                name: 'Update',
                value: 'update',
                description: 'Update community name, topic or settings',
                action: 'Update a community',
            },
        ],
        default: 'list',
    },
];
exports.communityFields = [
    {
        displayName: 'Community JID',
        name: 'communityJid',
        type: 'string',
        required: true,
        default: '',
        placeholder: '120363500000000001@g.us',
        description: 'JID of the community. Must be a group JID (@g.us) that is a community parent.',
        displayOptions: {
            show: {
                resource: ['community'],
                operation: ['getInfo', 'getParticipants', 'getSubGroups', 'update', 'delete'],
            },
        },
    },
    {
        displayName: 'Community creation only works on personal WhatsApp accounts. The API rejects it when the connected instance is a WhatsApp Business account.',
        name: 'createCommunityNotice',
        type: 'notice',
        default: '',
        displayOptions: {
            show: {
                resource: ['community'],
                operation: ['create'],
            },
        },
    },
    {
        displayName: 'Name',
        name: 'communityName',
        type: 'string',
        required: true,
        default: '',
        description: 'Name for the new community. WhatsApp limits it to 25 characters.',
        displayOptions: {
            show: {
                resource: ['community'],
                operation: ['create'],
            },
        },
    },
    {
        displayName: 'Participants',
        name: 'communityParticipants',
        type: 'string',
        default: '',
        description: 'Comma-separated participant phone numbers or JIDs. Optional — the API adds them in a separate step after the community exists, so a failure here still leaves the community created.',
        displayOptions: {
            show: {
                resource: ['community'],
                operation: ['create'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'communityCreateOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['community'],
                operation: ['create'],
            },
        },
        options: [
            {
                displayName: 'Announce',
                name: 'announce',
                type: 'boolean',
                default: false,
                description: 'Whether only admins can send messages to the announcement group',
            },
            {
                displayName: 'Default Membership Approval Mode',
                name: 'defaultMembershipApprovalMode',
                type: 'string',
                default: '',
                placeholder: 'request_required',
                description: 'Default membership approval mode for the community. Leave empty to use the API default, "request_required".',
            },
            {
                displayName: 'Join Approval Required',
                name: 'joinApprovalRequired',
                type: 'boolean',
                default: false,
                description: 'Whether new members need admin approval to join',
            },
            {
                displayName: 'Locked',
                name: 'locked',
                type: 'boolean',
                default: false,
                description: 'Whether only admins can edit the community info',
            },
        ],
    },
    {
        displayName: 'Announce, Locked and Join Approval Required are applied after the community is created. If WhatsApp rejects one of them the community still exists, without that setting — use Update to reapply it.',
        name: 'createCommunitySettingsNotice',
        type: 'notice',
        default: '',
        displayOptions: {
            show: {
                resource: ['community'],
                operation: ['create'],
            },
        },
    },
    {
        displayName: 'Fields to Update',
        name: 'communityUpdateFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        description: 'At least one field is required. The API rejects an update with no fields.',
        displayOptions: {
            show: {
                resource: ['community'],
                operation: ['update'],
            },
        },
        options: [
            {
                displayName: 'Announce',
                name: 'announce',
                type: 'boolean',
                default: false,
                description: 'Whether only admins can send messages to the announcement group',
            },
            {
                displayName: 'Join Approval Required',
                name: 'joinApprovalRequired',
                type: 'boolean',
                default: false,
                description: 'Whether new members need admin approval to join',
            },
            {
                displayName: 'Locked',
                name: 'locked',
                type: 'boolean',
                default: false,
                description: 'Whether only admins can edit the community info',
            },
            {
                displayName: 'Name',
                name: 'name',
                type: 'string',
                default: '',
                description: 'New community name. WhatsApp limits it to 25 characters.',
            },
            {
                displayName: 'Topic',
                name: 'topic',
                type: 'string',
                default: '',
                description: 'Community topic/description',
            },
        ],
    },
    {
        displayName: 'WhatsApp has no global community delete. This makes the connected account leave the community; the community keeps existing for its other members.',
        name: 'deleteCommunityNotice',
        type: 'notice',
        default: '',
        displayOptions: {
            show: {
                resource: ['community'],
                operation: ['delete'],
            },
        },
    },
    {
        displayName: 'Parent JID',
        name: 'parentJid',
        type: 'string',
        required: true,
        default: '',
        placeholder: '120363500000000001@g.us',
        description: 'JID of the community to link the group into',
        displayOptions: {
            show: {
                resource: ['community'],
                operation: ['link', 'unlink'],
            },
        },
    },
    {
        displayName: 'Child JID',
        name: 'childJid',
        type: 'string',
        required: true,
        default: '',
        placeholder: '120363500000000002@g.us',
        description: 'JID of the group to link or unlink',
        displayOptions: {
            show: {
                resource: ['community'],
                operation: ['link', 'unlink'],
            },
        },
    },
];
//# sourceMappingURL=CommunityDescription.js.map