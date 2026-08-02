"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.newsletterFields = exports.newsletterOperations = void 0;
exports.newsletterOperations = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
            show: {
                resource: ['newsletter'],
            },
        },
        options: [
            {
                name: 'Create',
                value: 'create',
                description: 'Create a new newsletter',
                action: 'Create a newsletter',
            },
            {
                name: 'Delete',
                value: 'delete',
                description: 'Delete a newsletter you own',
                action: 'Delete a newsletter',
            },
            {
                name: 'Follow',
                value: 'follow',
                description: 'Follow a newsletter',
                action: 'Follow a newsletter',
            },
            {
                name: 'Get Info',
                value: 'getInfo',
                description: 'Get the metadata of a newsletter, by JID or invite link',
                action: 'Get newsletter info',
            },
            {
                name: 'Get Messages',
                value: 'getMessages',
                description: 'Get published messages with their view and reaction counts',
                action: 'Get newsletter messages',
            },
            {
                name: 'List',
                value: 'list',
                description: 'List subscribed newsletters',
                action: 'List newsletters',
            },
            {
                name: 'Mute',
                value: 'mute',
                description: 'Mute or unmute a newsletter',
                action: 'Change newsletter mute status',
            },
            {
                name: 'React',
                value: 'react',
                description: 'React to a message published in a newsletter',
                action: 'React to a newsletter message',
            },
            {
                name: 'Send Audio',
                value: 'sendAudio',
                description: 'Publish an audio message to a newsletter',
                action: 'Send an audio message to a newsletter',
            },
            {
                name: 'Send Document',
                value: 'sendDocument',
                description: 'Publish a document to a newsletter',
                action: 'Send a document to a newsletter',
            },
            {
                name: 'Send Image',
                value: 'sendImage',
                description: 'Publish an image to a newsletter',
                action: 'Send an image to a newsletter',
            },
            {
                name: 'Send Sticker',
                value: 'sendSticker',
                description: 'Publish a sticker to a newsletter',
                action: 'Send a sticker to a newsletter',
            },
            {
                name: 'Send Text',
                value: 'sendText',
                description: 'Publish a text message to a newsletter',
                action: 'Send a text message to a newsletter',
            },
            {
                name: 'Send Video',
                value: 'sendVideo',
                description: 'Publish a video to a newsletter',
                action: 'Send a video to a newsletter',
            },
            {
                name: 'Unfollow',
                value: 'unfollow',
                description: 'Unfollow a newsletter',
                action: 'Unfollow a newsletter',
            },
            {
                name: 'Update',
                value: 'update',
                description: 'Update the name, description, picture or reaction policy',
                action: 'Update a newsletter',
            },
        ],
        default: 'list',
    },
];
exports.newsletterFields = [
    {
        displayName: 'Newsletter JID',
        name: 'newsletterJid',
        type: 'string',
        required: true,
        default: '',
        placeholder: '120363144038483540@newsletter',
        description: 'JID of the newsletter/channel. The @newsletter suffix is added automatically when omitted. Newsletter operations require a whatsmeow session, and publishing requires permission to post in the channel.',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: [
                    'follow',
                    'unfollow',
                    'react',
                    'sendText',
                    'sendImage',
                    'sendVideo',
                    'sendDocument',
                    'sendAudio',
                    'sendSticker',
                    'getMessages',
                    'mute',
                    'update',
                    'delete',
                ],
            },
        },
    },
    {
        displayName: 'Text',
        name: 'newsletterText',
        type: 'string',
        typeOptions: {
            rows: 4,
        },
        required: true,
        default: '',
        description: 'The text message to publish',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendText'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'newsletterTextOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendText'],
            },
        },
        options: [
            {
                displayName: 'Link Preview',
                name: 'linkPreview',
                type: 'boolean',
                default: false,
                description: 'Whether to generate a preview for the first URL in the text',
            },
            {
                displayName: 'Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID. Generated automatically when empty.',
            },
        ],
    },
    {
        displayName: 'Image',
        name: 'newsletterImage',
        type: 'string',
        required: true,
        default: '',
        description: 'Image content (base64/data URL or URL)',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendImage'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'newsletterImageOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendImage'],
            },
        },
        options: [
            {
                displayName: 'Caption',
                name: 'caption',
                type: 'string',
                default: '',
                description: 'Caption shown below the image',
            },
            {
                displayName: 'File Name',
                name: 'fileName',
                type: 'string',
                default: '',
                description: 'File name for the uploaded image',
            },
            {
                displayName: 'Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID. Generated automatically when empty.',
            },
            {
                displayName: 'MIME Type',
                name: 'mimeType',
                type: 'string',
                default: '',
                placeholder: 'image/jpeg',
                description: 'MIME type of the image. Detected automatically when empty.',
            },
        ],
    },
    {
        displayName: 'Video',
        name: 'newsletterVideo',
        type: 'string',
        required: true,
        default: '',
        description: 'Video content (base64/data URL or URL)',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendVideo'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'newsletterVideoOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendVideo'],
            },
        },
        options: [
            {
                displayName: 'Caption',
                name: 'caption',
                type: 'string',
                default: '',
                description: 'Caption shown below the video',
            },
            {
                displayName: 'File Name',
                name: 'fileName',
                type: 'string',
                default: '',
                description: 'File name for the uploaded video',
            },
            {
                displayName: 'Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID. Generated automatically when empty.',
            },
            {
                displayName: 'MIME Type',
                name: 'mimeType',
                type: 'string',
                default: '',
                placeholder: 'video/mp4',
                description: 'MIME type of the video. Detected automatically when empty.',
            },
        ],
    },
    {
        displayName: 'Document',
        name: 'newsletterDocument',
        type: 'string',
        required: true,
        default: '',
        description: 'Document content (base64/data URL or URL)',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendDocument'],
            },
        },
    },
    {
        displayName: 'File Name',
        name: 'newsletterFileName',
        type: 'string',
        required: true,
        default: '',
        placeholder: 'newsletter-update.pdf',
        description: 'File name shown to subscribers. Required for base64 payloads.',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendDocument'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'newsletterDocumentOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendDocument'],
            },
        },
        options: [
            {
                displayName: 'Caption',
                name: 'caption',
                type: 'string',
                default: '',
                description: 'Caption shown with the document',
            },
            {
                displayName: 'Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID. Generated automatically when empty.',
            },
            {
                displayName: 'MIME Type',
                name: 'mimeType',
                type: 'string',
                default: '',
                placeholder: 'application/pdf',
                description: 'MIME type of the document. Detected automatically when empty.',
            },
        ],
    },
    {
        displayName: 'Server ID',
        name: 'newsletterServerId',
        type: 'number',
        required: true,
        default: 0,
        description: 'Server ID of the newsletter message to react to. Newsletter messages are addressed by this numeric ID, not by message ID.',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['react'],
            },
        },
    },
    {
        displayName: 'Reaction',
        name: 'newsletterReaction',
        type: 'string',
        required: true,
        default: '',
        placeholder: '👍',
        description: 'Emoji to react with. Use "remove" to remove an existing reaction.',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['react'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'newsletterReactOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['react'],
            },
        },
        options: [
            {
                displayName: 'Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom ID for the reaction message. Generated automatically when empty.',
            },
        ],
    },
    {
        displayName: 'Look Up By',
        name: 'newsletterLookupBy',
        type: 'options',
        options: [
            { name: 'JID', value: 'jid' },
            { name: 'Invite Link or Code', value: 'invite' },
        ],
        default: 'jid',
        description: 'How to identify the newsletter',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['getInfo'],
            },
        },
    },
    {
        displayName: 'Newsletter JID',
        name: 'newsletterInfoJid',
        type: 'string',
        required: true,
        default: '',
        placeholder: '120363144038483540@newsletter',
        description: 'JID of the newsletter. The @newsletter suffix is added automatically when omitted.',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['getInfo'],
                newsletterLookupBy: ['jid'],
            },
        },
    },
    {
        displayName: 'Invite',
        name: 'newsletterInvite',
        type: 'string',
        required: true,
        default: '',
        placeholder: 'https://whatsapp.com/channel/0029Va...',
        description: 'Invite link or bare code. The full link is accepted and trimmed to the code.',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['getInfo'],
                newsletterLookupBy: ['invite'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'newsletterMessagesOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['getMessages'],
            },
        },
        options: [
            {
                displayName: 'Before Server ID',
                name: 'before',
                type: 'number',
                default: 0,
                description: 'Return messages published before this server ID, to page backwards',
            },
            {
                displayName: 'Count',
                name: 'count',
                type: 'number',
                typeOptions: {
                    minValue: 1,
                },
                default: 20,
                description: 'Max number of results to return',
            },
        ],
    },
    {
        displayName: 'Name',
        name: 'newsletterName',
        type: 'string',
        required: true,
        default: '',
        description: 'Name of the newsletter',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['create'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'newsletterCreateOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['create'],
            },
        },
        options: [
            {
                displayName: 'Description',
                name: 'description',
                type: 'string',
                typeOptions: {
                    rows: 3,
                },
                default: '',
                description: 'Description shown on the channel page',
            },
            {
                displayName: 'Picture',
                name: 'picture',
                type: 'string',
                default: '',
                description: 'Profile picture as base64. Any format is accepted and converted to JPEG.',
            },
        ],
    },
    {
        displayName: 'Fields to Update',
        name: 'newsletterUpdateFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        description: 'Only the fields you add are changed. The rest keep their current value.',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['update'],
            },
        },
        options: [
            {
                displayName: 'Description',
                name: 'description',
                type: 'string',
                typeOptions: {
                    rows: 3,
                },
                default: '',
                description: 'New description for the channel',
            },
            {
                displayName: 'Name',
                name: 'name',
                type: 'string',
                default: '',
                description: 'New name for the channel',
            },
            {
                displayName: 'Picture',
                name: 'picture',
                type: 'string',
                default: '',
                description: 'New profile picture as base64. Any format is accepted.',
            },
            {
                displayName: 'Reaction Policy',
                name: 'reactionCodes',
                type: 'options',
                options: [
                    { name: 'All', value: 'ALL', description: 'Any emoji is allowed' },
                    { name: 'Basic', value: 'BASIC', description: 'Only the default emoji set' },
                    { name: 'None', value: 'NONE', description: 'Reactions are disabled' },
                ],
                default: 'ALL',
                description: 'Which reactions followers may leave',
            },
        ],
    },
    {
        displayName: 'Action',
        name: 'newsletterMuteAction',
        type: 'options',
        options: [
            { name: 'Mute', value: 'mute' },
            { name: 'Unmute', value: 'unmute' },
        ],
        default: 'mute',
        description: 'Whether to mute or unmute the newsletter',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['mute'],
            },
        },
    },
    {
        displayName: 'Audio',
        name: 'newsletterAudio',
        type: 'string',
        required: true,
        default: '',
        placeholder: 'data:audio/ogg;base64,... or https://example.com/audio.ogg',
        description: 'Audio as base64 data URI or public URL',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendAudio'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'newsletterAudioOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendAudio'],
            },
        },
        options: [
            {
                displayName: 'Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom ID for the message. Generated automatically when empty.',
            },
            {
                displayName: 'Mime Type',
                name: 'mimeType',
                type: 'string',
                default: '',
                description: 'Force MIME type, e.g. audio/ogg; codecs=opus',
            },
            {
                displayName: 'PTT (Voice Note)',
                name: 'ptt',
                type: 'boolean',
                default: false,
                description: 'Whether to publish as a voice note instead of an audio file',
            },
        ],
    },
    {
        displayName: 'Sticker',
        name: 'newsletterSticker',
        type: 'string',
        required: true,
        default: '',
        placeholder: 'data:image/webp;base64,... or https://example.com/sticker.webp',
        description: 'Sticker as base64 data URI or public URL. WebP is expected.',
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendSticker'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'newsletterStickerOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['newsletter'],
                operation: ['sendSticker'],
            },
        },
        options: [
            {
                displayName: 'Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom ID for the message. Generated automatically when empty.',
            },
            {
                displayName: 'PNG Thumbnail',
                name: 'pngThumbnail',
                type: 'string',
                default: '',
                description: 'Base64 thumbnail override',
            },
        ],
    },
];
//# sourceMappingURL=NewsletterDescription.js.map