"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatFields = exports.chatOperations = void 0;
exports.chatOperations = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
            show: {
                resource: ['chat'],
            },
        },
        options: [
            {
                name: 'Archive',
                value: 'archive',
                description: 'Archive or unarchive a chat',
                action: 'Change archive status',
            },
            {
                name: 'Clear Conversation',
                value: 'clearConversation',
                description: 'Clear the messages of a conversation, keeping the chat',
                action: 'Clear a conversation',
            },
            {
                name: 'Create Template',
                value: 'createTemplate',
                description: 'Create a Cloud API message template',
                action: 'Create a template',
            },
            {
                name: 'Create WA Label',
                value: 'createWaLabel',
                description: 'Create a native WhatsApp label',
                action: 'Create a WA label',
            },
            {
                name: 'Delete Conversation',
                value: 'deleteConversation',
                description: 'Delete a conversation and its local history',
                action: 'Delete a conversation',
            },
            {
                name: 'Delete Message',
                value: 'delete',
                description: 'Delete a message',
                action: 'Delete a message',
            },
            {
                name: 'Delete Sticker',
                value: 'deleteSticker',
                description: 'Remove a sticker from the instance library',
                action: 'Delete a sticker',
            },
            {
                name: 'Delete Template',
                value: 'deleteTemplate',
                description: 'Delete a Cloud API message template',
                action: 'Delete a template',
            },
            {
                name: 'Delete WA Label',
                value: 'deleteWaLabel',
                description: 'Delete a native WhatsApp label',
                action: 'Delete a WA label',
            },
            {
                name: 'Download Audio',
                value: 'downloadAudio',
                description: 'Download audio from a message',
                action: 'Download audio',
            },
            {
                name: 'Download Document',
                value: 'downloadDocument',
                description: 'Download document from a message',
                action: 'Download document',
            },
            {
                name: 'Download Image',
                value: 'downloadImage',
                description: 'Download image from a message',
                action: 'Download image',
            },
            {
                name: 'Download Video',
                value: 'downloadVideo',
                description: 'Download video from a message',
                action: 'Download video',
            },
            {
                name: 'Edit Message',
                value: 'edit',
                description: 'Edit a sent message',
                action: 'Edit a message',
            },
            {
                name: 'Export History',
                value: 'exportHistory',
                description: 'Export the stored message history as CSV',
                action: 'Export chat history',
            },
            {
                name: 'Forward Message',
                value: 'forward',
                description: 'Forward a message to another chat',
                action: 'Forward a message',
            },
            {
                name: 'Get Conversation Attribution',
                value: 'getConversationAttribution',
                description: 'Get the paid traffic attribution of a conversation',
                action: 'Get conversation attribution',
            },
            {
                name: 'Get Conversation Labels',
                value: 'getConversationLabels',
                description: 'Get the local labels applied to a conversation',
                action: 'Get conversation labels',
            },
            {
                name: 'Get Conversation Messages',
                value: 'getConversationMessages',
                description: 'Get the stored messages of one conversation',
                action: 'Get conversation messages',
            },
            {
                name: 'Get Conversation WA Labels',
                value: 'getConversationWaLabels',
                description: 'Get the native WhatsApp labels applied to a conversation',
                action: 'Get conversation WA labels',
            },
            {
                name: 'Get Message Media',
                value: 'getMessageMedia',
                description: 'Get the media stored for a message',
                action: 'Get message media',
            },
            {
                name: 'List Conversations',
                value: 'listConversations',
                description: 'List the stored conversations of the instance',
                action: 'List conversations',
            },
            {
                name: 'List Labels',
                value: 'listLabels',
                description: 'List the local labels of the instance',
                action: 'List labels',
            },
            {
                name: 'List Messages',
                value: 'listMessages',
                description: 'List stored messages across all conversations',
                action: 'List messages',
            },
            {
                name: 'List Stickers',
                value: 'listStickers',
                description: 'List the stickers saved in the instance library',
                action: 'List stickers',
            },
            {
                name: 'List Templates',
                value: 'listTemplates',
                description: 'List approved Cloud API templates',
                action: 'List approved templates',
            },
            {
                name: 'List WA Labels',
                value: 'listWaLabels',
                description: 'List the native WhatsApp labels of the account',
                action: 'List WA labels',
            },
            {
                name: 'Mark Message Read',
                value: 'markMessageRead',
                description: 'Mark specific messages as read',
                action: 'Mark message read',
            },
            {
                name: 'Mark Read',
                value: 'markRead',
                description: 'Mark messages as read',
                action: 'Mark messages as read',
            },
            {
                name: 'Mark Unread',
                value: 'unread',
                description: 'Mark a chat as unread',
                action: 'Mark a chat as unread',
            },
            {
                name: 'Mute',
                value: 'mute',
                description: 'Mute or unmute a chat',
                action: 'Change mute status',
            },
            {
                name: 'Pin',
                value: 'pin',
                description: 'Pin or unpin a chat',
                action: 'Change pin status',
            },
            {
                name: 'Pin Message',
                value: 'pinMessage',
                description: 'Pin or unpin a message inside a chat',
                action: 'Pin a message',
            },
            {
                name: 'React',
                value: 'react',
                description: 'React to a message with emoji',
                action: 'React to a message',
            },
            {
                name: 'Search Conversation',
                value: 'searchConversation',
                description: 'Search the stored messages of one conversation',
                action: 'Search a conversation',
            },
            {
                name: 'Send Audio',
                value: 'sendAudio',
                description: 'Send an audio message',
                action: 'Send an audio message',
            },
            {
                name: 'Send Buttons',
                value: 'sendButtons',
                description: 'Send a buttons message',
                action: 'Send a buttons message',
            },
            {
                name: 'Send Buttons Reply',
                value: 'sendButtonsReply',
                description: 'Reply to a received buttons message, as if tapping a button',
                action: 'Reply to a buttons message',
            },
            {
                name: 'Send Carousel',
                value: 'sendCarousel',
                description: 'Send a carousel of cards',
                action: 'Send a carousel message',
            },
            {
                name: 'Send Contact',
                value: 'sendContact',
                description: 'Send a contact message',
                action: 'Send a contact message',
            },
            {
                name: 'Send Document',
                value: 'sendDocument',
                description: 'Send a document',
                action: 'Send a document',
            },
            {
                name: 'Send Image',
                value: 'sendImage',
                description: 'Send an image',
                action: 'Send an image',
            },
            {
                name: 'Send List',
                value: 'sendList',
                description: 'Send a list message',
                action: 'Send a list message',
            },
            {
                name: 'Send List Reply',
                value: 'sendListReply',
                description: 'Reply to a received list message, as if picking a row',
                action: 'Reply to a list message',
            },
            {
                name: 'Send Location',
                value: 'sendLocation',
                description: 'Send a location message',
                action: 'Send a location message',
            },
            {
                name: 'Send Pix',
                value: 'sendPix',
                description: 'Send a PIX payment request',
                action: 'Send a pix payment request',
            },
            {
                name: 'Send Poll',
                value: 'sendPoll',
                description: 'Send a poll to a group',
                action: 'Send a poll',
            },
            {
                name: 'Send Poll Vote',
                value: 'sendPollVote',
                description: 'Vote on an existing poll',
                action: 'Vote on a poll',
            },
            {
                name: 'Send Ring',
                value: 'sendRing',
                description: 'Send a native call offer (ring) without audio or video media',
                action: 'Send a call offer',
            },
            {
                name: 'Send Sticker',
                value: 'sendSticker',
                description: 'Send a sticker message',
                action: 'Send a sticker message',
            },
            {
                name: 'Send Template',
                value: 'sendTemplate',
                description: 'Send a pre-approved Cloud API template',
                action: 'Send a template message',
            },
            {
                name: 'Send Text',
                value: 'sendText',
                description: 'Send a text message',
                action: 'Send a text message',
            },
            {
                name: 'Send Video',
                value: 'sendVideo',
                description: 'Send a video message',
                action: 'Send a video message',
            },
            {
                name: 'Set Conversation Labels',
                value: 'setConversationLabels',
                description: 'Replace the local labels applied to a conversation',
                action: 'Set conversation labels',
            },
            {
                name: 'Set Conversation WA Labels',
                value: 'setConversationWaLabels',
                description: 'Replace the native WhatsApp labels applied to a conversation',
                action: 'Set conversation WA labels',
            },
            {
                name: 'Set Message WA Labels',
                value: 'setMessageWaLabels',
                description: 'Replace the native WhatsApp labels applied to a message',
                action: 'Set message WA labels',
            },
            {
                name: 'Set Presence',
                value: 'presence',
                description: 'Set chat presence',
                action: 'Set chat presence',
            },
            {
                name: 'Star Message',
                value: 'star',
                description: 'Star or unstar a message',
                action: 'Star a message',
            },
            {
                name: 'Update Template',
                value: 'updateTemplate',
                description: 'Update the components of a Cloud API template',
                action: 'Update a template',
            },
            {
                name: 'Update WA Label',
                value: 'updateWaLabel',
                description: 'Update a native WhatsApp label',
                action: 'Update a WA label',
            },
        ],
        default: 'sendText',
    },
];
exports.chatFields = [
    {
        displayName: 'Phone Number',
        name: 'phone',
        type: 'string',
        required: true,
        default: '',
        placeholder: '5511999999999',
        description: 'Recipient phone number with country code, without + sign',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: [
                    'sendText',
                    'sendImage',
                    'sendAudio',
                    'sendDocument',
                    'sendVideo',
                    'sendSticker',
                    'sendContact',
                    'sendLocation',
                    'sendButtons',
                    'sendButtonsReply',
                    'sendCarousel',
                    'sendPix',
                    'sendRing',
                    'sendList',
                    'sendTemplate',
                    'sendListReply',
                    'archive',
                    'markRead',
                    'mute',
                    'pin',
                    'presence',
                    'forward',
                    'star',
                    'unread',
                    'pinMessage',
                ],
            },
        },
    },
    {
        displayName: 'Text',
        name: 'text',
        type: 'string',
        typeOptions: {
            rows: 4,
        },
        required: true,
        default: '',
        description: 'The text message to send',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendText'],
            },
        },
    },
    {
        displayName: 'Image',
        name: 'image',
        type: 'string',
        required: true,
        default: '',
        description: 'Image content (base64/data URL or URL)',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendImage'],
            },
        },
    },
    {
        displayName: 'Audio',
        name: 'audio',
        type: 'string',
        required: true,
        default: '',
        description: 'Audio content (base64/data URL or URL)',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendAudio'],
            },
        },
    },
    {
        displayName: 'Document',
        name: 'document',
        type: 'string',
        required: true,
        default: '',
        description: 'Document content (base64/data URL or URL)',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendDocument'],
            },
        },
    },
    {
        displayName: 'Filename',
        name: 'filename',
        type: 'string',
        required: true,
        default: '',
        description: 'Name of the document file',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendDocument'],
            },
        },
    },
    {
        displayName: 'Video',
        name: 'video',
        type: 'string',
        required: true,
        default: '',
        description: 'Video content (base64/data URL or URL)',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendVideo'],
            },
        },
    },
    {
        displayName: 'Video Options',
        name: 'videoOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendVideo'],
            },
        },
        options: [
            {
                displayName: 'Caption',
                name: 'caption',
                type: 'string',
                default: '',
                description: 'Caption for the video',
            },
            {
                displayName: 'File Name',
                name: 'fileName',
                type: 'string',
                default: '',
                description: 'File name (used when sending as document)',
            },
            {
                displayName: 'View Once',
                name: 'viewOnce',
                type: 'boolean',
                default: false,
                description: 'Whether to send as view-once',
            },
            {
                displayName: 'Mime Type',
                name: 'mimeType',
                type: 'string',
                default: '',
                description: 'Force MIME type (e.g. video/mp4)',
            },
            {
                displayName: 'Mention All',
                name: 'mentionAll',
                type: 'boolean',
                default: false,
                description: 'Whether to mention all group participants',
            },
            {
                displayName: 'Mentioned JIDs',
                name: 'mentionedJid',
                type: 'string',
                default: '',
                description: 'Comma-separated list of JIDs to mention (e.g., 5511999999999@s.whatsapp.net)',
            },
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
            },
            {
                displayName: 'Reply To Message ID',
                name: 'replyTo',
                type: 'string',
                default: '',
                description: 'Message ID (stanzaId) of the message being quoted. Requires Reply To Participant.',
            },
            {
                displayName: 'Reply To Participant',
                name: 'replyToParticipant',
                type: 'string',
                default: '',
                description: 'JID of whoever sent the quoted message. Required whenever Reply To Message ID is set — in a one-to-one chat it is the contact itself.',
            },
        ],
    },
    {
        displayName: 'Sticker',
        name: 'sticker',
        type: 'string',
        required: true,
        default: '',
        description: 'Sticker content (base64/data URL or URL)',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendSticker'],
            },
        },
    },
    {
        displayName: 'Sticker Options',
        name: 'stickerOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendSticker'],
            },
        },
        options: [
            {
                displayName: 'PNG Thumbnail',
                name: 'pngThumbnail',
                type: 'string',
                default: '',
                description: 'Base64 thumbnail override',
            },
            {
                displayName: 'Check WhatsApp',
                name: 'check',
                type: 'boolean',
                default: false,
                description: 'Whether to validate JID before sending',
            },
            {
                displayName: 'Mention All',
                name: 'mentionAll',
                type: 'boolean',
                default: false,
                description: 'Whether to mention all group participants',
            },
            {
                displayName: 'Mentioned JIDs',
                name: 'mentionedJid',
                type: 'string',
                default: '',
                description: 'Comma-separated list of JIDs to mention (e.g., 5511999999999@s.whatsapp.net)',
            },
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
            },
            {
                displayName: 'Reply To Message ID',
                name: 'replyTo',
                type: 'string',
                default: '',
                description: 'Message ID (stanzaId) of the message being quoted. Requires Reply To Participant.',
            },
            {
                displayName: 'Reply To Participant',
                name: 'replyToParticipant',
                type: 'string',
                default: '',
                description: 'JID of whoever sent the quoted message. Required whenever Reply To Message ID is set — in a one-to-one chat it is the contact itself.',
            },
        ],
    },
    {
        displayName: 'Contact Name',
        name: 'contactName',
        type: 'string',
        required: true,
        default: '',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendContact'],
            },
        },
    },
    {
        displayName: 'VCard',
        name: 'vcard',
        type: 'string',
        typeOptions: {
            rows: 5,
        },
        required: true,
        default: '',
        description: 'VCARD string',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendContact'],
            },
        },
    },
    {
        displayName: 'Contact Options',
        name: 'contactOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendContact'],
            },
        },
        options: [
            {
                displayName: 'Check WhatsApp',
                name: 'check',
                type: 'boolean',
                default: false,
                description: 'Whether to validate JID before sending',
            },
            {
                displayName: 'Reply To Message ID',
                name: 'replyTo',
                type: 'string',
                default: '',
                description: 'Message ID (stanzaId) of the message being quoted. Requires Reply To Participant.',
            },
            {
                displayName: 'Reply To Participant',
                name: 'replyToParticipant',
                type: 'string',
                default: '',
                description: 'JID of whoever sent the quoted message. Required whenever Reply To Message ID is set — in a one-to-one chat it is the contact itself.',
            },
            {
                displayName: 'Mentioned JIDs',
                name: 'mentionedJid',
                type: 'string',
                default: '',
                description: 'Comma-separated list of JIDs to mention (e.g., 5511999999999@s.whatsapp.net)',
            },
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
            },
        ],
    },
    {
        displayName: 'Latitude',
        name: 'latitude',
        type: 'number',
        required: true,
        default: 0,
        description: 'Latitude coordinate',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendLocation'],
            },
        },
    },
    {
        displayName: 'Longitude',
        name: 'longitude',
        type: 'number',
        required: true,
        default: 0,
        description: 'Longitude coordinate',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendLocation'],
            },
        },
    },
    {
        displayName: 'Location Name',
        name: 'locationName',
        type: 'string',
        default: '',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendLocation'],
            },
        },
    },
    {
        displayName: 'Address',
        name: 'locationAddress',
        type: 'string',
        typeOptions: {
            rows: 3,
        },
        default: '',
        description: 'Full address',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendLocation'],
            },
        },
    },
    {
        displayName: 'Location URL',
        name: 'locationUrl',
        type: 'string',
        default: '',
        description: 'Associated URL',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendLocation'],
            },
        },
    },
    {
        displayName: 'Location Options',
        name: 'locationOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendLocation'],
            },
        },
        options: [
            {
                displayName: 'Check WhatsApp',
                name: 'check',
                type: 'boolean',
                default: false,
                description: 'Whether to validate JID before sending',
            },
            {
                displayName: 'Reply To Message ID',
                name: 'replyTo',
                type: 'string',
                default: '',
                description: 'Message ID (stanzaId) of the message being quoted. Requires Reply To Participant.',
            },
            {
                displayName: 'Reply To Participant',
                name: 'replyToParticipant',
                type: 'string',
                default: '',
                description: 'JID of whoever sent the quoted message. Required whenever Reply To Message ID is set — in a one-to-one chat it is the contact itself.',
            },
            {
                displayName: 'Mentioned JIDs',
                name: 'mentionedJid',
                type: 'string',
                default: '',
                description: 'Comma-separated list of JIDs to mention (e.g., 5511999999999@s.whatsapp.net)',
            },
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
            },
        ],
    },
    {
        displayName: 'Group JID',
        name: 'groupJid',
        type: 'string',
        required: true,
        default: '',
        placeholder: '120363417042313103@g.us',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPoll'],
            },
        },
    },
    {
        displayName: 'Question',
        name: 'pollHeader',
        type: 'string',
        required: true,
        default: '',
        description: 'Poll question',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPoll'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'pollOptions',
        type: 'string',
        required: true,
        default: '',
        description: 'Comma-separated poll options',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPoll'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'pollAdditionalOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPoll'],
            },
        },
        options: [
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
            },
        ],
    },
    {
        displayName: 'Mode',
        name: 'buttonsMode',
        type: 'options',
        options: [
            { name: 'Buttons', value: 'buttons' },
            { name: 'Interactive', value: 'interactive' },
        ],
        default: 'interactive',
        description: 'Buttons mode: "interactive" supports URL/Call/Copy actions',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
            },
        },
    },
    {
        displayName: 'Header',
        name: 'buttonsHeader',
        type: 'string',
        default: '',
        description: 'Header text',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
            },
        },
    },
    {
        displayName: 'Text',
        name: 'buttonsText',
        type: 'string',
        typeOptions: {
            rows: 3,
        },
        default: '',
        description: 'Main body text',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
            },
        },
    },
    {
        displayName: 'Footer',
        name: 'buttonsFooter',
        type: 'string',
        default: '',
        description: 'Footer text',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
            },
        },
    },
    {
        displayName: 'Media',
        name: 'buttonsMediaType',
        type: 'options',
        options: [
            { name: 'None', value: 'none' },
            { name: 'Image', value: 'image' },
            { name: 'Video', value: 'video' },
        ],
        default: 'none',
        description: 'Optional media to include with buttons',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
            },
        },
    },
    {
        displayName: 'Image',
        name: 'buttonsImage',
        type: 'string',
        default: '',
        required: true,
        description: 'Image URL or base64',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
                buttonsMediaType: ['image'],
            },
        },
    },
    {
        displayName: 'Video',
        name: 'buttonsVideo',
        type: 'string',
        default: '',
        required: true,
        description: 'Video URL or base64',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
                buttonsMediaType: ['video'],
            },
        },
    },
    {
        displayName: 'Specify Buttons',
        name: 'buttonsSpecifyMode',
        type: 'options',
        options: [
            {
                name: 'Using Fields Below',
                value: 'fields',
                description: 'Build each button with the visual editor',
            },
            {
                name: 'Using JSON',
                value: 'json',
                description: 'Pass a ready-made array of buttons, e.g. coming from a previous node',
            },
        ],
        default: 'fields',
        description: 'How to provide the buttons',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
                '@version': [2],
            },
        },
    },
    {
        displayName: 'Buttons',
        name: 'buttonsList',
        type: 'fixedCollection',
        typeOptions: {
            multipleValues: true,
            maxValue: 3,
        },
        default: {},
        description: 'Up to 3 buttons',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
                buttonsSpecifyMode: ['fields'],
            },
        },
        options: [
            {
                name: 'buttons',
                displayName: 'Button',
                values: [
                    {
                        displayName: 'Type',
                        name: 'type',
                        type: 'options',
                        options: [
                            {
                                name: 'Quick Reply',
                                value: 'quickReply',
                                description: 'Simple reply button',
                            },
                            {
                                name: 'URL',
                                value: 'url',
                                description: 'Opens a URL when clicked',
                            },
                            {
                                name: 'Call',
                                value: 'call',
                                description: 'Initiates a phone call',
                            },
                            {
                                name: 'Copy',
                                value: 'copy',
                                description: 'Copies text/code to clipboard',
                            },
                        ],
                        default: 'quickReply',
                        description: 'Button type (URL/Call/Copy only work in interactive mode)',
                    },
                    {
                        displayName: 'Button Text',
                        name: 'buttonText',
                        type: 'string',
                        default: '',
                        required: true,
                        description: 'Text displayed on the button',
                    },
                    {
                        displayName: 'Button ID',
                        name: 'buttonId',
                        type: 'string',
                        default: '',
                        description: 'Optional button ID (auto-generated if omitted)',
                    },
                    {
                        displayName: 'URL',
                        name: 'url',
                        type: 'string',
                        default: '',
                        required: true,
                        description: 'URL to open when button is clicked',
                        displayOptions: {
                            show: {
                                type: ['url'],
                            },
                        },
                    },
                    {
                        displayName: 'Phone Number',
                        name: 'phoneNumber',
                        type: 'string',
                        default: '',
                        required: true,
                        placeholder: '5511999999999',
                        description: 'Phone number to call (with country code)',
                        displayOptions: {
                            show: {
                                type: ['call'],
                            },
                        },
                    },
                    {
                        displayName: 'Copy Code',
                        name: 'copyCode',
                        type: 'string',
                        default: '',
                        required: true,
                        description: 'Code or text to copy to clipboard',
                        displayOptions: {
                            show: {
                                type: ['copy'],
                            },
                        },
                    },
                ],
            },
        ],
    },
    {
        displayName: 'Buttons (JSON)',
        name: 'buttonsListJson',
        type: 'string',
        typeOptions: {
            rows: 6,
        },
        default: '',
        required: true,
        placeholder: `[
  { "type": "quickReply", "buttonText": "Quero este", "buttonId": "pro" },
  { "type": "url", "buttonText": "Saiba mais", "url": "https://exemplo.com" },
  { "type": "call", "buttonText": "Ligar", "phoneNumber": "5511999999999" }
]`,
        description: 'Array of buttons, up to 3. URL, Call and Copy types only work in Interactive mode.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
                '@version': [2],
                buttonsSpecifyMode: ['json'],
            },
        },
    },
    {
        displayName: 'Buttons Options',
        name: 'buttonsOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtons'],
            },
        },
        options: [
            {
                displayName: 'Buttons (JSON)',
                name: 'buttonsJson',
                type: 'string',
                typeOptions: {
                    rows: 4,
                },
                default: '',
                description: 'JSON array of buttons (alternative to visual editor). If provided, this takes precedence over the visual editor.',
                displayOptions: {
                    show: {
                        '@version': [1],
                    },
                },
            },
            {
                displayName: 'Caption',
                name: 'caption',
                type: 'string',
                default: '',
                description: 'Caption shown with media',
            },
            {
                displayName: 'Check WhatsApp',
                name: 'check',
                type: 'boolean',
                default: false,
                description: 'Whether to validate JID via IsOnWhatsApp before sending',
            },
            {
                displayName: 'File Name',
                name: 'fileName',
                type: 'string',
                default: '',
                description: 'Media file name',
            },
            {
                displayName: 'Mime Type',
                name: 'mimeType',
                type: 'string',
                default: '',
                description: 'Media MIME type (e.g., image/jpeg, video/mp4)',
            },
            {
                displayName: 'Reply To Message ID',
                name: 'replyTo',
                type: 'string',
                default: '',
                description: 'Message ID (stanzaId) of the message being quoted. Requires Reply To Participant.',
            },
            {
                displayName: 'Reply To Participant',
                name: 'replyToParticipant',
                type: 'string',
                default: '',
                description: 'JID of whoever sent the quoted message. Required whenever Reply To Message ID is set — in a one-to-one chat it is the contact itself.',
            },
            {
                displayName: 'Title',
                name: 'title',
                type: 'string',
                default: '',
                description: 'Buttons title (legacy field)',
            },
        ],
    },
    {
        displayName: 'Title',
        name: 'listTitle',
        type: 'string',
        default: '',
        description: 'List title',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendList'],
            },
        },
    },
    {
        displayName: 'Text',
        name: 'listDescription',
        type: 'string',
        typeOptions: {
            rows: 3,
        },
        default: '',
        description: 'List text/description',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendList'],
            },
        },
    },
    {
        displayName: 'Footer',
        name: 'listFooter',
        type: 'string',
        default: '',
        description: 'Footer text',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendList'],
            },
        },
    },
    {
        displayName: 'Button Text',
        name: 'listButtonText',
        type: 'string',
        required: true,
        default: '',
        description: 'Text for the button that opens the list',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendList'],
            },
        },
    },
    {
        displayName: 'Specify Sections',
        name: 'listSpecifyMode',
        type: 'options',
        options: [
            {
                name: 'Using Fields Below',
                value: 'fields',
                description: 'Build each section and row with the visual editor',
            },
            {
                name: 'Using JSON',
                value: 'json',
                description: 'Pass a ready-made array of sections, e.g. coming from a previous node',
            },
        ],
        default: 'fields',
        description: 'How to provide the sections',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendList'],
                '@version': [2],
            },
        },
    },
    {
        displayName: 'Sections',
        name: 'listSections',
        type: 'fixedCollection',
        typeOptions: {
            multipleValues: true,
        },
        default: {},
        description: 'List sections with rows',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendList'],
                listSpecifyMode: ['fields'],
            },
        },
        options: [
            {
                name: 'sections',
                displayName: 'Section',
                values: [
                    {
                        displayName: 'Section Title',
                        name: 'title',
                        type: 'string',
                        default: '',
                        description: 'Title of this section',
                    },
                    {
                        displayName: 'Rows',
                        name: 'rows',
                        type: 'fixedCollection',
                        typeOptions: {
                            multipleValues: true,
                        },
                        default: {},
                        description: 'Items in this section',
                        options: [
                            {
                                name: 'items',
                                displayName: 'Row',
                                values: [
                                    {
                                        displayName: 'Title',
                                        name: 'title',
                                        type: 'string',
                                        default: '',
                                        required: true,
                                        description: 'Row title',
                                    },
                                    {
                                        displayName: 'Description',
                                        name: 'desc',
                                        type: 'string',
                                        default: '',
                                        description: 'Row description',
                                    },
                                    {
                                        displayName: 'Row ID',
                                        name: 'rowId',
                                        type: 'string',
                                        default: '',
                                        description: 'Optional row ID (auto-generated if omitted)',
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    },
    {
        displayName: 'Sections (JSON)',
        name: 'listSectionsSourceJson',
        type: 'string',
        typeOptions: {
            rows: 8,
        },
        default: '',
        required: true,
        placeholder: `[
  {
    "title": "Planos",
    "rows": [
      { "title": "Pro", "desc": "Tudo do Básico, mais relatórios", "rowId": "pro" },
      { "title": "Básico", "desc": "Para começar", "rowId": "basico" }
    ]
  }
]`,
        description: 'Array of sections, each with its rows',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendList'],
                '@version': [2],
                listSpecifyMode: ['json'],
            },
        },
    },
    {
        displayName: 'List Options',
        name: 'listOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendList'],
            },
        },
        options: [
            {
                displayName: 'Check WhatsApp',
                name: 'check',
                type: 'boolean',
                default: false,
                description: 'Whether to validate JID via IsOnWhatsApp before sending',
            },
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
            },
            {
                displayName: 'List (JSON)',
                name: 'listItemsJson',
                type: 'string',
                typeOptions: {
                    rows: 5,
                },
                default: '',
                description: 'JSON array of list rows (legacy flat format)',
            },
            {
                displayName: 'Mentioned JIDs',
                name: 'mentionedJid',
                type: 'string',
                default: '',
                description: 'Comma-separated list of JIDs to mention (e.g., 5511999999999@s.whatsapp.net)',
            },
            {
                displayName: 'Reply To Message ID',
                name: 'replyTo',
                type: 'string',
                default: '',
                description: 'Message ID (stanzaId) of the message being quoted. Requires Reply To Participant.',
            },
            {
                displayName: 'Reply To Participant',
                name: 'replyToParticipant',
                type: 'string',
                default: '',
                description: 'JID of whoever sent the quoted message. Required whenever Reply To Message ID is set — in a one-to-one chat it is the contact itself.',
            },
            {
                displayName: 'Sections (JSON)',
                name: 'listSectionsJson',
                type: 'string',
                typeOptions: {
                    rows: 5,
                },
                default: '',
                description: 'JSON array of list sections (alternative to visual editor). If provided, this takes precedence.',
                displayOptions: {
                    show: {
                        '@version': [1],
                    },
                },
            },
        ],
    },
    {
        displayName: 'Template Name or ID',
        name: 'templateName',
        type: 'options',
        typeOptions: {
            loadOptionsMethod: 'getTemplateNames',
            loadOptionsDependsOn: ['accessMode', 'instanceToken'],
        },
        required: true,
        default: '',
        allowArbitraryValues: true,
        description: 'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendTemplate'],
            },
        },
    },
    {
        displayName: 'Template Language Name or ID',
        name: 'templateLanguageCode',
        type: 'options',
        typeOptions: {
            loadOptionsMethod: 'getTemplateLanguages',
            loadOptionsDependsOn: ['templateName', 'accessMode', 'instanceToken'],
        },
        required: true,
        default: '',
        allowArbitraryValues: true,
        description: 'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendTemplate'],
            },
        },
    },
    {
        displayName: 'Specify Components',
        name: 'templateSpecifyMode',
        type: 'options',
        options: [
            {
                name: 'Using Template Variables',
                value: 'variables',
                description: 'Fill the slots inferred from the selected approved template',
            },
            {
                name: 'Using Components Editor',
                value: 'components',
                description: 'Build the components by hand, for templates with no inferred slots',
            },
            {
                name: 'Using JSON',
                value: 'json',
                description: 'Pass ready-made components, e.g. coming from a previous node',
            },
        ],
        default: 'variables',
        description: 'How to provide the template components',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendTemplate'],
            },
        },
    },
    {
        displayName: 'Add one entry per slot the template declares. Open Variable Slot to see them: text slots read as BODY · {{name}} · text followed by the sentence they land in, and media headers as HEADER · IMAGE. The list only loads after Template Name and Template Language are set.',
        name: 'templateVariablesNotice',
        type: 'notice',
        default: '',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendTemplate'],
                templateSpecifyMode: ['variables'],
            },
        },
    },
    {
        displayName: 'Template Variables',
        name: 'templateVariableValues',
        type: 'fixedCollection',
        typeOptions: {
            multipleValues: true,
        },
        placeholder: 'Add Variable',
        default: {},
        description: 'Variables inferred from the selected approved template',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendTemplate'],
                templateSpecifyMode: ['variables'],
            },
        },
        options: [
            {
                name: 'variables',
                displayName: 'Variable',
                values: [
                    {
                        displayName: 'Variable Slot Name or ID',
                        name: 'slot',
                        type: 'options',
                        typeOptions: {
                            loadOptionsMethod: 'getTemplateVariables',
                            loadOptionsDependsOn: [
                                'templateName',
                                'templateLanguageCode',
                                'accessMode',
                                'instanceToken',
                            ],
                        },
                        required: true,
                        default: '',
                        allowArbitraryValues: true,
                        description: 'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
                    },
                    {
                        displayName: 'Value',
                        name: 'value',
                        type: 'string',
                        default: '',
                        description: 'Text to substitute into this slot',
                        displayOptions: {
                            show: {
                                slot: [{ _cnd: { regex: '^([={].*|[^|]*\\|(text|coupon_code)\\|.*)$' } }],
                            },
                        },
                    },
                    {
                        displayName: 'Media Link',
                        name: 'mediaLink',
                        type: 'string',
                        default: '',
                        description: 'Public URL of the image, video or document for this slot',
                        displayOptions: {
                            show: {
                                slot: [{ _cnd: { regex: '^([={].*|[^|]*\\|(image|video|document)\\|.*)$' } }],
                            },
                        },
                    },
                    {
                        displayName: 'File Name',
                        name: 'fileName',
                        type: 'string',
                        default: '',
                        description: 'Filename shown to the recipient. Documents only.',
                        displayOptions: {
                            show: {
                                slot: [{ _cnd: { regex: '^([={].*|[^|]*\\|document\\|.*)$' } }],
                            },
                        },
                    },
                    {
                        displayName: 'Payload',
                        name: 'payload',
                        type: 'string',
                        default: '',
                        description: 'Payload sent back when the recipient taps this quick reply button',
                        displayOptions: {
                            show: {
                                slot: [{ _cnd: { regex: '^([={].*|[^|]*\\|payload\\|.*)$' } }],
                            },
                        },
                    },
                ],
            },
        ],
    },
    {
        displayName: 'Components',
        name: 'templateComponents',
        type: 'fixedCollection',
        typeOptions: {
            multipleValues: true,
        },
        default: {},
        description: 'Template components and parameter values',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendTemplate'],
                templateSpecifyMode: ['components'],
            },
        },
        options: [
            {
                name: 'components',
                displayName: 'Component',
                values: [
                    {
                        displayName: 'Component Type',
                        name: 'type',
                        type: 'options',
                        options: [
                            {
                                name: 'Body',
                                value: 'body',
                            },
                            {
                                name: 'Button',
                                value: 'button',
                            },
                            {
                                name: 'Header',
                                value: 'header',
                            },
                        ],
                        default: 'body',
                        description: 'Component to send parameters for',
                    },
                    {
                        displayName: 'Button Index',
                        name: 'index',
                        type: 'string',
                        default: '0',
                        description: '0-based button index from the approved template',
                        displayOptions: {
                            show: {
                                type: ['button'],
                            },
                        },
                    },
                    {
                        displayName: 'Button Sub Type',
                        name: 'subType',
                        type: 'options',
                        options: [
                            {
                                name: 'Copy Code',
                                value: 'copy_code',
                            },
                            {
                                name: 'Flow',
                                value: 'flow',
                            },
                            {
                                name: 'Phone Number',
                                value: 'phone_number',
                            },
                            {
                                name: 'Quick Reply',
                                value: 'quick_reply',
                            },
                            {
                                name: 'URL',
                                value: 'url',
                            },
                        ],
                        default: 'quick_reply',
                        description: 'Button subtype from the approved template',
                        displayOptions: {
                            show: {
                                type: ['button'],
                            },
                        },
                    },
                    {
                        displayName: 'Parameters',
                        name: 'parameters',
                        type: 'fixedCollection',
                        typeOptions: {
                            multipleValues: true,
                        },
                        default: {},
                        description: 'Parameter values in the expected order',
                        options: [
                            {
                                name: 'parameters',
                                displayName: 'Parameter',
                                values: [
                                    {
                                        displayName: 'Parameter Type',
                                        name: 'type',
                                        type: 'options',
                                        options: [
                                            {
                                                name: 'Document',
                                                value: 'document',
                                            },
                                            {
                                                name: 'Image',
                                                value: 'image',
                                            },
                                            {
                                                name: 'Payload',
                                                value: 'payload',
                                            },
                                            {
                                                name: 'Text',
                                                value: 'text',
                                            },
                                            {
                                                name: 'Video',
                                                value: 'video',
                                            },
                                        ],
                                        default: 'text',
                                        description: 'Parameter type expected by the template slot',
                                    },
                                    {
                                        displayName: 'Parameter Name',
                                        name: 'parameterName',
                                        type: 'string',
                                        default: '',
                                        description: 'Named placeholder, for example nome_paciente',
                                        displayOptions: {
                                            show: {
                                                type: ['text'],
                                            },
                                        },
                                    },
                                    {
                                        displayName: 'Text',
                                        name: 'text',
                                        type: 'string',
                                        default: '',
                                        description: 'Text value for this parameter',
                                        displayOptions: {
                                            show: {
                                                type: ['text'],
                                            },
                                        },
                                    },
                                    {
                                        displayName: 'Payload',
                                        name: 'payload',
                                        type: 'string',
                                        default: '',
                                        description: 'Payload value for quick reply buttons',
                                        displayOptions: {
                                            show: {
                                                type: ['payload'],
                                            },
                                        },
                                    },
                                    {
                                        displayName: 'Media Link',
                                        name: 'mediaLink',
                                        type: 'string',
                                        default: '',
                                        description: 'Public URL for image, video, or document media',
                                        displayOptions: {
                                            show: {
                                                type: ['document', 'image', 'video'],
                                            },
                                        },
                                    },
                                    {
                                        displayName: 'File Name',
                                        name: 'fileName',
                                        type: 'string',
                                        default: '',
                                        description: 'Optional filename when using document parameters',
                                        displayOptions: {
                                            show: {
                                                type: ['document'],
                                            },
                                        },
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    },
    {
        displayName: 'Components (JSON)',
        name: 'templateComponentsJson',
        type: 'string',
        typeOptions: {
            rows: 8,
        },
        default: '',
        placeholder: `[
  {
    "type": "body",
    "parameters": [
      { "type": "text", "text": "Daniel" },
      { "type": "text", "text": "12345" }
    ]
  }
]`,
        description: 'Optional override. If provided, this JSON takes precedence over the visual components editor.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendTemplate'],
                templateSpecifyMode: ['json'],
            },
        },
    },
    {
        displayName: 'Template Notes',
        name: 'templateNotice',
        type: 'notice',
        default: '',
        description: 'Priority: Components (JSON) overrides Template Variables, which overrides manual Components. Use Template Variables when the selected template exposes inferred slots.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendTemplate'],
                '@version': [1],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'templateOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendTemplate'],
            },
        },
        options: [
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
            },
            {
                displayName: 'Reply To Message ID',
                name: 'stanzaId',
                type: 'string',
                default: '',
                description: 'Message ID (stanzaId) of the message being quoted. Requires Reply To Participant.',
            },
        ],
    },
    {
        displayName: 'Media URL',
        name: 'downloadUrl',
        type: 'string',
        required: true,
        default: '',
        description: 'WhatsApp media URL',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['downloadImage', 'downloadAudio', 'downloadDocument', 'downloadVideo'],
            },
        },
    },
    {
        displayName: 'Direct Path',
        name: 'downloadDirectPath',
        type: 'string',
        default: '',
        description: 'WhatsApp media direct path',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['downloadImage', 'downloadAudio', 'downloadDocument', 'downloadVideo'],
            },
        },
    },
    {
        displayName: 'Media Key',
        name: 'downloadMediaKey',
        type: 'string',
        required: true,
        default: '',
        description: 'Media encryption key',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['downloadImage', 'downloadAudio', 'downloadDocument', 'downloadVideo'],
            },
        },
    },
    {
        displayName: 'Mime Type',
        name: 'downloadMimeType',
        type: 'string',
        required: true,
        default: '',
        description: 'Media MIME type',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['downloadImage', 'downloadAudio', 'downloadDocument', 'downloadVideo'],
            },
        },
    },
    {
        displayName: 'File SHA256',
        name: 'downloadFileSha256',
        type: 'string',
        required: true,
        default: '',
        description: 'File SHA256 hash',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['downloadImage', 'downloadAudio', 'downloadDocument', 'downloadVideo'],
            },
        },
    },
    {
        displayName: 'File Encrypted SHA256',
        name: 'downloadFileEncSha256',
        type: 'string',
        default: '',
        description: 'Encrypted file SHA256 hash',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['downloadImage', 'downloadAudio', 'downloadDocument', 'downloadVideo'],
            },
        },
    },
    {
        displayName: 'File Length',
        name: 'downloadFileLength',
        type: 'number',
        required: true,
        default: 0,
        description: 'File size in bytes',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['downloadImage', 'downloadAudio', 'downloadDocument', 'downloadVideo'],
            },
        },
    },
    {
        displayName: 'Generate Link',
        name: 'downloadGenerateLink',
        type: 'boolean',
        default: false,
        description: 'Whether to generate a temporary download link instead of base64',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['downloadImage', 'downloadAudio', 'downloadDocument', 'downloadVideo'],
            },
        },
    },
    {
        displayName: 'Message ID',
        name: 'messageId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the message to edit',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['edit', 'delete', 'react'],
            },
        },
    },
    {
        displayName: 'Chat JID',
        name: 'chatJid',
        type: 'string',
        required: true,
        default: '',
        placeholder: '5511999999999@s.whatsapp.net',
        description: 'Chat JID where the message is',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['edit', 'delete', 'react'],
            },
        },
    },
    {
        displayName: 'New Text',
        name: 'newText',
        type: 'string',
        typeOptions: {
            rows: 4,
        },
        required: true,
        default: '',
        description: 'The new text for the message',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['edit'],
            },
        },
    },
    {
        displayName: 'Emoji',
        name: 'emoji',
        type: 'string',
        required: true,
        default: '👍',
        description: 'Emoji to react with (empty to remove reaction)',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['react'],
            },
        },
    },
    {
        displayName: 'Action',
        name: 'archiveAction',
        type: 'options',
        options: [
            { name: 'Archive', value: 'archive' },
            { name: 'Unarchive', value: 'unarchive' },
        ],
        default: 'archive',
        description: 'Choose whether to archive or unarchive the chat',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['archive'],
            },
        },
    },
    {
        displayName: 'Action',
        name: 'muteAction',
        type: 'options',
        options: [
            { name: 'Mute', value: 'mute' },
            { name: 'Unmute', value: 'unmute' },
        ],
        default: 'mute',
        description: 'Choose whether to mute or unmute the chat',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['mute'],
            },
        },
    },
    {
        displayName: 'Action',
        name: 'pinAction',
        type: 'options',
        options: [
            { name: 'Pin', value: 'pin' },
            { name: 'Unpin', value: 'unpin' },
        ],
        default: 'pin',
        description: 'Choose whether to pin or unpin the chat',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['pin'],
            },
        },
    },
    {
        displayName: 'Message IDs',
        name: 'messageIds',
        type: 'string',
        required: true,
        default: '',
        description: 'Comma-separated message IDs to mark as read',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['markMessageRead'],
            },
        },
    },
    {
        displayName: 'Chat JID',
        name: 'markReadChatJid',
        type: 'string',
        required: true,
        default: '',
        description: 'Chat JID for the messages',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['markMessageRead'],
            },
        },
    },
    {
        displayName: 'Sender JID',
        name: 'markReadSenderJid',
        type: 'string',
        default: '',
        description: 'Sender JID (optional)',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['markMessageRead'],
            },
        },
    },
    {
        displayName: 'Presence State',
        name: 'presenceState',
        type: 'options',
        options: [
            { name: 'Composing', value: 'composing' },
            { name: 'Paused', value: 'paused' },
            { name: 'Recording', value: 'recording' },
            { name: 'Available', value: 'available' },
            { name: 'Unavailable', value: 'unavailable' },
        ],
        required: true,
        default: 'composing',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['presence'],
            },
        },
    },
    {
        displayName: 'Media',
        name: 'presenceMedia',
        type: 'string',
        default: '',
        description: 'Media type for presence (e.g. audio)',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['presence'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'options',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendText', 'sendImage', 'sendAudio', 'sendDocument'],
            },
        },
        options: [
            {
                displayName: 'Caption',
                name: 'caption',
                type: 'string',
                default: '',
                description: 'Caption for media messages',
                displayOptions: {
                    hide: {
                        '/operation': ['sendText'],
                    },
                },
            },
            {
                displayName: 'Check WhatsApp',
                name: 'check',
                type: 'boolean',
                default: false,
                description: 'Whether to validate JID via IsOnWhatsApp before sending',
            },
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
                displayOptions: {
                    show: {
                        '/operation': ['sendText', 'sendImage', 'sendAudio', 'sendDocument'],
                    },
                },
            },
            {
                displayName: 'Link Preview',
                name: 'linkPreview',
                type: 'boolean',
                default: false,
                description: 'Whether to enable automatic link preview for URLs in the message',
                displayOptions: {
                    show: {
                        '/operation': ['sendText'],
                    },
                },
            },
            {
                displayName: 'Mention All',
                name: 'mentionAll',
                type: 'boolean',
                default: false,
                description: 'Whether to mention all group members (only works in groups)',
                displayOptions: {
                    show: {
                        '/operation': ['sendText', 'sendImage', 'sendAudio', 'sendDocument'],
                    },
                },
            },
            {
                displayName: 'Mentioned JIDs',
                name: 'mentionedJid',
                type: 'string',
                default: '',
                description: 'Comma-separated list of JIDs to mention (e.g., 5511999999999@s.whatsapp.net)',
                displayOptions: {
                    show: {
                        '/operation': ['sendText', 'sendImage', 'sendAudio', 'sendDocument'],
                    },
                },
            },
            {
                displayName: 'File Name',
                name: 'fileName',
                type: 'string',
                default: '',
                description: 'Custom file name for the media',
                displayOptions: {
                    show: {
                        '/operation': ['sendImage', 'sendAudio'],
                    },
                },
            },
            {
                displayName: 'Mime Type',
                name: 'mimeType',
                type: 'string',
                default: '',
                displayOptions: {
                    show: {
                        '/operation': ['sendImage', 'sendAudio', 'sendDocument'],
                    },
                },
            },
            {
                displayName: 'PTT (Voice Note)',
                name: 'ptt',
                type: 'boolean',
                default: true,
                description: 'Whether to send audio as voice note (PTT)',
                displayOptions: {
                    show: {
                        '/operation': ['sendAudio'],
                    },
                },
            },
            {
                displayName: 'Reply To Message ID',
                name: 'replyTo',
                type: 'string',
                default: '',
                description: 'Message ID (stanzaId) of the message being quoted. Requires Reply To Participant.',
            },
            {
                displayName: 'Reply To Participant',
                name: 'replyToParticipant',
                type: 'string',
                default: '',
                description: 'JID of the original message sender (required when replying in groups, e.g., 5511999999999@s.whatsapp.net)',
            },
            {
                displayName: 'Typing Time (Ms)',
                name: 'typingTime',
                type: 'number',
                default: 0,
                description: 'Simulated typing time in milliseconds before sending (0-25000)',
            },
            {
                displayName: 'View Once',
                name: 'viewOnce',
                type: 'boolean',
                default: false,
                description: 'Whether to send the message as view-once',
                displayOptions: {
                    show: {
                        '/operation': ['sendImage', 'sendAudio'],
                    },
                },
            },
        ],
    },
    {
        displayName: 'Header',
        name: 'carouselHeader',
        type: 'string',
        default: '',
        description: 'Header of the carousel. Not rendered by WhatsApp on Android.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendCarousel'],
            },
        },
    },
    {
        displayName: 'Body',
        name: 'carouselBody',
        type: 'string',
        typeOptions: {
            rows: 3,
        },
        required: true,
        default: '',
        placeholder: 'Confira nossas opções',
        description: 'Main text shown above the cards',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendCarousel'],
            },
        },
    },
    {
        displayName: 'Footer',
        name: 'carouselFooter',
        type: 'string',
        default: '',
        description: 'Footer of the carousel',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendCarousel'],
            },
        },
    },
    {
        displayName: 'Specify Cards',
        name: 'carouselCardsMode',
        type: 'options',
        options: [
            {
                name: 'Using Fields Below',
                value: 'fields',
                description: 'Build each card with the visual editor',
            },
            {
                name: 'Using JSON',
                value: 'json',
                description: 'Pass a ready-made array of cards, e.g. coming from a previous node',
            },
        ],
        default: 'fields',
        description: 'How to provide the cards',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendCarousel'],
            },
        },
    },
    {
        displayName: 'Cards',
        name: 'carouselCards',
        type: 'fixedCollection',
        typeOptions: {
            multipleValues: true,
        },
        default: {},
        description: 'Between 2 and 10 cards. Each card takes up to 2 buttons.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendCarousel'],
                carouselCardsMode: ['fields'],
            },
        },
        options: [
            {
                name: 'cards',
                displayName: 'Card',
                values: [
                    {
                        displayName: 'Media Type',
                        name: 'headerType',
                        type: 'options',
                        options: [
                            { name: 'None', value: 'none' },
                            { name: 'Image', value: 'image' },
                            { name: 'Video', value: 'video' },
                        ],
                        default: 'none',
                        description: 'Media shown at the top of the card',
                    },
                    {
                        displayName: 'Image',
                        name: 'image',
                        type: 'string',
                        default: '',
                        description: 'Image URL, base64 or data URI',
                        displayOptions: {
                            show: {
                                headerType: ['image'],
                            },
                        },
                    },
                    {
                        displayName: 'Video',
                        name: 'video',
                        type: 'string',
                        default: '',
                        description: 'Video URL, base64 or data URI',
                        displayOptions: {
                            show: {
                                headerType: ['video'],
                            },
                        },
                    },
                    {
                        displayName: 'Header',
                        name: 'header',
                        type: 'string',
                        default: '',
                        description: 'Title of the card',
                    },
                    {
                        displayName: 'Body',
                        name: 'body',
                        type: 'string',
                        default: '',
                        description: 'Main text of the card',
                    },
                    {
                        displayName: 'Footer',
                        name: 'footer',
                        type: 'string',
                        default: '',
                        description: 'Footer of the card',
                    },
                    {
                        displayName: 'Buttons',
                        name: 'buttons',
                        type: 'fixedCollection',
                        typeOptions: {
                            multipleValues: true,
                        },
                        default: {},
                        description: 'Up to 2 buttons. Do not mix Quick Reply with URL/Copy/Call in the same card: WhatsApp Web fails to render the whole carousel when a card does that.',
                        options: [
                            {
                                name: 'items',
                                displayName: 'Button',
                                values: [
                                    {
                                        displayName: 'Type',
                                        name: 'type',
                                        type: 'options',
                                        options: [
                                            { name: 'Quick Reply', value: 'quick_reply' },
                                            { name: 'URL', value: 'cta_url' },
                                            { name: 'Call', value: 'cta_call' },
                                            { name: 'Copy', value: 'cta_copy' },
                                        ],
                                        default: 'quick_reply',
                                        description: 'Type of the native button',
                                    },
                                    {
                                        displayName: 'Button Text',
                                        name: 'buttonText',
                                        type: 'string',
                                        default: '',
                                        required: true,
                                        description: 'Text displayed on the button',
                                    },
                                    {
                                        displayName: 'URL',
                                        name: 'url',
                                        type: 'string',
                                        default: '',
                                        required: true,
                                        description: 'URL to open when the button is tapped',
                                        displayOptions: {
                                            show: {
                                                type: ['cta_url'],
                                            },
                                        },
                                    },
                                    {
                                        displayName: 'Phone Number',
                                        name: 'phoneNumber',
                                        type: 'string',
                                        default: '',
                                        required: true,
                                        placeholder: '5511999999999',
                                        description: 'Number opened in the dialer when the button is tapped',
                                        displayOptions: {
                                            show: {
                                                type: ['cta_call'],
                                            },
                                        },
                                    },
                                    {
                                        displayName: 'Copy Code',
                                        name: 'copyCode',
                                        type: 'string',
                                        default: '',
                                        required: true,
                                        description: 'Code copied to the clipboard when the button is tapped',
                                        displayOptions: {
                                            show: {
                                                type: ['cta_copy'],
                                            },
                                        },
                                    },
                                    {
                                        displayName: 'Button ID',
                                        name: 'buttonId',
                                        type: 'string',
                                        default: '',
                                        description: 'Button ID (auto-generated if omitted)',
                                        displayOptions: {
                                            show: {
                                                type: ['quick_reply'],
                                            },
                                        },
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    },
    {
        displayName: 'Cards (JSON)',
        name: 'carouselCardsJson',
        type: 'string',
        typeOptions: {
            rows: 8,
        },
        default: '',
        required: true,
        placeholder: `[
  {
    "headerType": "image",
    "image": "https://exemplo.com/a.png",
    "header": "Plano Pro",
    "body": "Tudo do Básico, mais relatórios",
    "footer": "R$ 99/mês",
    "buttons": [
      { "type": "quick_reply", "buttonText": "Quero este", "buttonId": "pro" }
    ]
  },
  {
    "header": "Plano Básico",
    "body": "Para começar",
    "buttons": [
      { "type": "cta_url", "buttonText": "Saiba mais", "url": "https://exemplo.com" }
    ]
  }
]`,
        description: 'Array of cards, between 2 and 10. Each card takes up to 2 buttons.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendCarousel'],
                carouselCardsMode: ['json'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'carouselOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendCarousel'],
            },
        },
        options: [
            {
                displayName: 'Async',
                name: 'async',
                type: 'boolean',
                default: false,
                description: 'Whether to reply immediately and send in the background with retry',
            },
            {
                displayName: 'Carousel Type',
                name: 'carouselType',
                type: 'options',
                options: [
                    { name: 'Horizontal Scroll Cards', value: 'HSCROLL_CARDS' },
                    { name: 'Album Image', value: 'ALBUM_IMAGE' },
                ],
                default: 'HSCROLL_CARDS',
                description: 'Layout of the carousel',
            },
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
            },
            {
                displayName: 'Message Version',
                name: 'messageVersion',
                type: 'number',
                default: 1,
                description: 'Message version (defaults to 1)',
            },
        ],
    },
    {
        displayName: 'Key Type',
        name: 'pixKeyType',
        type: 'options',
        required: true,
        options: [
            { name: 'CNPJ', value: 'cnpj' },
            { name: 'CPF', value: 'cpf' },
            { name: 'Email', value: 'email' },
            { name: 'Phone', value: 'phone' },
            { name: 'Random', value: 'random' },
        ],
        default: 'phone',
        description: 'Type of the PIX key',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPix'],
            },
        },
    },
    {
        displayName: 'Key',
        name: 'pixKey',
        type: 'string',
        required: true,
        default: '',
        description: 'The PIX key itself',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPix'],
            },
        },
    },
    {
        displayName: 'Merchant Name',
        name: 'pixName',
        type: 'string',
        default: '',
        description: 'Name of the merchant shown in the payment request',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPix'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'pixOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPix'],
            },
        },
        options: [
            {
                displayName: 'Amount',
                name: 'amount',
                type: 'number',
                default: 0,
                description: 'Amount to charge. Leave at 0 to send a request without a set amount.',
            },
            {
                displayName: 'Button Params (JSON)',
                name: 'buttonParamsJSON',
                type: 'string',
                typeOptions: {
                    rows: 4,
                },
                default: '',
                description: 'Raw payment params JSON. If provided, it replaces the key, amount and description fields and is sent as-is.',
            },
            {
                displayName: 'Currency',
                name: 'currency',
                type: 'string',
                default: '',
                placeholder: 'BRL',
                description: 'Currency of the payment request',
            },
            {
                displayName: 'Description',
                name: 'description',
                type: 'string',
                default: '',
                description: 'Description of the item being charged',
            },
            {
                displayName: 'Instructions',
                name: 'instructions',
                type: 'string',
                default: '',
                description: 'Payment instructions shown to the payer (falls back to the description)',
            },
        ],
    },
    {
        displayName: 'Stanza ID',
        name: 'buttonsReplyStanzaId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the original buttons message being replied to',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtonsReply'],
            },
        },
    },
    {
        displayName: 'Selected Button ID',
        name: 'buttonsReplySelectedButtonId',
        type: 'string',
        default: '',
        description: 'ID of the tapped button. Either this or the display text is required.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtonsReply'],
            },
        },
    },
    {
        displayName: 'Selected Display Text',
        name: 'buttonsReplySelectedDisplayText',
        type: 'string',
        default: '',
        description: 'Label of the tapped button. Either this or the button ID is required.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtonsReply'],
            },
        },
    },
    {
        displayName: 'Kind',
        name: 'buttonsReplyKind',
        type: 'options',
        options: [
            {
                name: 'Legacy',
                value: 'legacy',
                description: 'Original message was a buttons message',
            },
            {
                name: 'Template',
                value: 'template',
                description: 'Original message was an interactive message, including a carousel',
            },
        ],
        default: 'legacy',
        description: 'Format of the original message being replied to',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtonsReply'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'buttonsReplyOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendButtonsReply'],
            },
        },
        options: [
            {
                displayName: 'Async',
                name: 'async',
                type: 'boolean',
                default: false,
                description: 'Whether to reply immediately and send in the background with retry',
            },
            {
                displayName: 'Card Index',
                name: 'cardIndex',
                type: 'number',
                default: 0,
                description: 'Index of the tapped card, when replying to a carousel',
            },
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
            },
            {
                displayName: 'Participant',
                name: 'participant',
                type: 'string',
                default: '',
                placeholder: '5511999999999@s.whatsapp.net',
                description: 'JID of whoever sent the original buttons message. Required in groups.',
            },
        ],
    },
    {
        displayName: 'Poll ID',
        name: 'pollVoteId',
        type: 'string',
        required: true,
        default: '',
        description: 'Message ID of the poll being voted on',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPollVote'],
            },
        },
    },
    {
        displayName: 'Selected Options',
        name: 'pollVoteOptions',
        type: 'string',
        required: true,
        default: '',
        description: 'Comma-separated options to vote for. Each one must match an option of the poll exactly.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPollVote'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'pollVoteAdditionalOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendPollVote'],
            },
        },
        options: [
            {
                displayName: 'Async',
                name: 'async',
                type: 'boolean',
                default: false,
                description: 'Whether to reply immediately and send in the background with retry',
            },
            {
                displayName: 'Custom Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom message ID (auto-generated if omitted)',
            },
        ],
    },
    {
        displayName: 'Options',
        name: 'ringOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendRing'],
            },
        },
        options: [
            {
                displayName: 'Check Number',
                name: 'check',
                type: 'boolean',
                default: false,
                description: 'Whether to validate the number on WhatsApp before ringing',
            },
            {
                displayName: 'Duration (Seconds)',
                name: 'durationSeconds',
                type: 'number',
                default: 30,
                description: 'How long to keep ringing before hanging up',
            },
        ],
    },
    {
        displayName: 'Conversation JID',
        name: 'conversationJid',
        type: 'string',
        required: true,
        default: '',
        placeholder: '5511999999999@s.whatsapp.net',
        description: 'Full JID of the conversation. Contacts end in @s.whatsapp.net, groups in @g.us and channels in @newsletter.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: [
                    'getConversationMessages',
                    'searchConversation',
                    'getConversationAttribution',
                    'getConversationLabels',
                    'setConversationLabels',
                    'getConversationWaLabels',
                    'setConversationWaLabels',
                    'clearConversation',
                    'deleteConversation',
                ],
            },
        },
    },
    {
        displayName: 'Filters',
        name: 'listConversationsFilters',
        type: 'collection',
        placeholder: 'Add Filter',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['listConversations'],
            },
        },
        options: [
            {
                displayName: 'Date From',
                name: 'date_from',
                type: 'string',
                default: '',
                placeholder: '2026-01-01',
                description: 'Only conversations with messages from this date on',
            },
            {
                displayName: 'Date To',
                name: 'date_to',
                type: 'string',
                default: '',
                placeholder: '2026-01-31',
                description: 'Only conversations with messages up to this date',
            },
            {
                displayName: 'Label',
                name: 'label',
                type: 'string',
                default: '',
                description: 'Only conversations carrying this local label',
            },
            {
                displayName: 'Limit',
                name: 'limit',
                type: 'number',
                typeOptions: {
                    minValue: 1,
                },
                default: 50,
                description: 'Max number of results to return',
            },
            {
                displayName: 'Pending Older Than (Seconds)',
                name: 'pendingOlderThan',
                type: 'number',
                default: 0,
                description: 'With Pending Only, restrict to conversations waiting for a reply for longer than this',
            },
            {
                displayName: 'Pending Only',
                name: 'pendingOnly',
                type: 'boolean',
                default: false,
                description: 'Whether to return only conversations whose last message was not sent by you',
            },
            {
                displayName: 'Scope',
                name: 'filter',
                type: 'options',
                options: [
                    { name: 'All', value: 'all' },
                    { name: 'Channels', value: 'channels' },
                    { name: 'Contacts', value: 'contacts' },
                    { name: 'Groups', value: 'groups' },
                ],
                default: 'all',
                description: 'Which kinds of chat to include',
            },
        ],
    },
    {
        displayName: 'Filters',
        name: 'listMessagesFilters',
        type: 'collection',
        placeholder: 'Add Filter',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['listMessages'],
            },
        },
        options: [
            {
                displayName: 'Conversation JID',
                name: 'jid',
                type: 'string',
                default: '',
                placeholder: '5511999999999@s.whatsapp.net',
                description: 'Restrict to a single conversation. Requires Scope set to Contact.',
            },
            {
                displayName: 'Date From',
                name: 'date_from',
                type: 'string',
                default: '',
                placeholder: '2026-01-01',
                description: 'Only messages from this date on',
            },
            {
                displayName: 'Date To',
                name: 'date_to',
                type: 'string',
                default: '',
                placeholder: '2026-01-31',
                description: 'Only messages up to this date',
            },
            {
                displayName: 'From Me',
                name: 'fromMe',
                type: 'boolean',
                default: false,
                description: 'Whether to return only messages you sent',
            },
            {
                displayName: 'Limit',
                name: 'limit',
                type: 'number',
                typeOptions: {
                    minValue: 1,
                },
                default: 50,
                description: 'Max number of results to return',
            },
            {
                displayName: 'Scope',
                name: 'scope',
                type: 'options',
                options: [
                    { name: 'All', value: 'all' },
                    { name: 'Channels', value: 'channels' },
                    { name: 'Contact', value: 'contact' },
                    { name: 'Contacts', value: 'contacts' },
                    { name: 'Groups', value: 'groups' },
                ],
                default: 'all',
                description: 'Which kinds of chat to include',
            },
        ],
    },
    {
        displayName: 'Options',
        name: 'conversationMessagesOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['getConversationMessages'],
            },
        },
        options: [
            {
                displayName: 'After (Timestamp)',
                name: 'after',
                type: 'number',
                default: 0,
                description: 'Return messages newer than this Unix timestamp',
            },
            {
                displayName: 'After ID',
                name: 'afterId',
                type: 'number',
                default: 0,
                description: 'Return messages after this internal message ID',
            },
            {
                displayName: 'Around ID',
                name: 'aroundId',
                type: 'number',
                default: 0,
                description: 'Center the page around this internal message ID',
            },
            {
                displayName: 'Before (Timestamp)',
                name: 'before',
                type: 'number',
                default: 0,
                description: 'Return messages older than this Unix timestamp',
            },
            {
                displayName: 'Before ID',
                name: 'beforeId',
                type: 'number',
                default: 0,
                description: 'Return messages before this internal message ID',
            },
            {
                displayName: 'Limit',
                name: 'limit',
                type: 'number',
                typeOptions: {
                    minValue: 1,
                },
                default: 50,
                description: 'Max number of results to return',
            },
        ],
    },
    {
        displayName: 'Search Term',
        name: 'searchTerm',
        type: 'string',
        required: true,
        default: '',
        description: 'Text to look for in the stored messages of the conversation',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['searchConversation'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'searchConversationOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['searchConversation'],
            },
        },
        options: [
            {
                displayName: 'Limit',
                name: 'limit',
                type: 'number',
                typeOptions: {
                    minValue: 1,
                },
                default: 50,
                description: 'Max number of results to return',
            },
        ],
    },
    {
        displayName: 'Options',
        name: 'exportHistoryOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['exportHistory'],
            },
        },
        options: [
            {
                displayName: 'Conversation JID',
                name: 'jid',
                type: 'string',
                default: '',
                placeholder: '5511999999999@s.whatsapp.net',
                description: 'Restrict the export to a single conversation. Requires Scope set to Contact.',
            },
            {
                displayName: 'Date From',
                name: 'date_from',
                type: 'string',
                default: '',
                placeholder: '2026-01-01',
                description: 'Only messages from this date on',
            },
            {
                displayName: 'Date To',
                name: 'date_to',
                type: 'string',
                default: '',
                placeholder: '2026-01-31',
                description: 'Only messages up to this date',
            },
            {
                displayName: 'Scope',
                name: 'scope',
                type: 'options',
                options: [
                    { name: 'All', value: 'all' },
                    { name: 'Contact', value: 'contact' },
                    { name: 'Contacts', value: 'contacts' },
                    { name: 'Groups', value: 'groups' },
                ],
                default: 'all',
                description: 'Which kinds of chat to include in the export',
            },
        ],
    },
    {
        displayName: 'Options',
        name: 'conversationCleanupOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['clearConversation', 'deleteConversation'],
            },
        },
        options: [
            {
                displayName: 'Delete Media',
                name: 'deleteMedia',
                type: 'boolean',
                default: false,
                description: 'Whether to also remove the media files stored for the conversation',
            },
        ],
    },
    {
        displayName: 'Message ID',
        name: 'targetMessageId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the message to act on',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['getMessageMedia', 'setMessageWaLabels'],
            },
        },
    },
    {
        displayName: 'Labels',
        name: 'conversationLabels',
        type: 'fixedCollection',
        typeOptions: {
            multipleValues: true,
        },
        placeholder: 'Add Label',
        default: {},
        description: 'Full set of local labels for the conversation. Existing labels are replaced.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['setConversationLabels'],
            },
        },
        options: [
            {
                displayName: 'Label',
                name: 'label',
                values: [
                    {
                        displayName: 'Name',
                        name: 'label',
                        type: 'string',
                        default: '',
                        description: 'Label text',
                    },
                    {
                        displayName: 'Color',
                        name: 'color',
                        type: 'color',
                        default: '',
                        description: 'Optional color for the label',
                    },
                ],
            },
        ],
    },
    {
        displayName: 'Label Name',
        name: 'waLabelName',
        type: 'string',
        required: true,
        default: '',
        description: 'Name of the native WhatsApp label',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['createWaLabel', 'updateWaLabel'],
            },
        },
    },
    {
        displayName: 'Label ID',
        name: 'waLabelId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the native WhatsApp label',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['updateWaLabel', 'deleteWaLabel'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'waLabelOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['createWaLabel', 'updateWaLabel'],
            },
        },
        options: [
            {
                displayName: 'Color Index',
                name: 'color',
                type: 'number',
                default: 0,
                description: 'Index of the WhatsApp label palette (0-19). WhatsApp picks the actual color from this index.',
            },
        ],
    },
    {
        displayName: 'Label IDs',
        name: 'waLabelIds',
        type: 'string',
        default: '',
        placeholder: '1,2,3',
        description: 'Comma-separated IDs of the native labels to apply. Existing labels are replaced. Leave empty to clear.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['setConversationWaLabels', 'setMessageWaLabels'],
            },
        },
    },
    {
        displayName: 'Message ID',
        name: 'forwardMessageId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the message to forward, as it exists in the source chat',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['forward'],
            },
        },
    },
    {
        displayName: 'To Phone Number',
        name: 'forwardToPhone',
        type: 'string',
        required: true,
        default: '',
        placeholder: '5511999999999',
        description: 'Destination chat. The Phone Number field above is the source chat.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['forward'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'forwardOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['forward'],
            },
        },
        options: [
            {
                displayName: 'Async',
                name: 'async',
                type: 'boolean',
                default: false,
                description: 'Whether to queue the forward and return before WhatsApp confirms it',
            },
        ],
    },
    {
        displayName: 'Message ID',
        name: 'starMessageId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the message to star or unstar',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['star'],
            },
        },
    },
    {
        displayName: 'Action',
        name: 'starAction',
        type: 'options',
        options: [
            { name: 'Star', value: 'star' },
            { name: 'Unstar', value: 'unstar' },
        ],
        default: 'star',
        description: 'Whether to star or unstar the message',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['star'],
            },
        },
    },
    {
        displayName: 'Message ID',
        name: 'pinMessageId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the message to pin or unpin',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['pinMessage'],
            },
        },
    },
    {
        displayName: 'Action',
        name: 'pinMessageAction',
        type: 'options',
        options: [
            { name: 'Pin', value: 'pin' },
            { name: 'Unpin', value: 'unpin' },
        ],
        default: 'pin',
        description: 'Whether to pin or unpin the message',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['pinMessage'],
            },
        },
    },
    {
        displayName: 'Duration',
        name: 'pinMessageDuration',
        type: 'options',
        options: [
            { name: '24 Hours', value: '24h' },
            { name: '7 Days', value: '7d' },
            { name: '30 Days', value: '30d' },
        ],
        default: '7d',
        description: 'How long the message stays pinned. WhatsApp only accepts these three values.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['pinMessage'],
                pinMessageAction: ['pin'],
            },
        },
    },
    {
        displayName: 'Stanza ID',
        name: 'listReplyStanzaId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the list message being replied to',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendListReply'],
            },
        },
    },
    {
        displayName: 'Selected Row ID',
        name: 'listReplySelectedRowId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the row being picked, as declared when the list was sent',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendListReply'],
            },
        },
    },
    {
        displayName: 'Options',
        name: 'listReplyOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['sendListReply'],
            },
        },
        options: [
            {
                displayName: 'Async',
                name: 'async',
                type: 'boolean',
                default: false,
                description: 'Whether to queue the reply and return before WhatsApp confirms it',
            },
            {
                displayName: 'Message ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'Custom ID for the reply message',
            },
            {
                displayName: 'Participant',
                name: 'participant',
                type: 'string',
                default: '',
                description: 'JID of who sent the list, when replying inside a group',
            },
            {
                displayName: 'Selected Description',
                name: 'selectedDescription',
                type: 'string',
                default: '',
                description: 'Description of the picked row, echoed back to the sender',
            },
            {
                displayName: 'Selected Title',
                name: 'selectedTitle',
                type: 'string',
                default: '',
                description: 'Title of the picked row, echoed back to the sender',
            },
        ],
    },
    {
        displayName: 'Sticker Hash',
        name: 'stickerSha',
        type: 'string',
        required: true,
        default: '',
        description: 'SHA of the sticker to remove, as returned by List Stickers',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['deleteSticker'],
            },
        },
    },
    {
        displayName: 'Template Name',
        name: 'managedTemplateName',
        type: 'string',
        required: true,
        default: '',
        description: 'Name of the Cloud API template',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['createTemplate', 'deleteTemplate'],
            },
        },
    },
    {
        displayName: 'Template ID',
        name: 'templateId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the Cloud API template',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['updateTemplate', 'deleteTemplate'],
            },
        },
    },
    {
        displayName: 'Language',
        name: 'templateLanguage',
        type: 'string',
        required: true,
        default: 'pt_BR',
        description: 'Language code of the template, such as pt_BR or en_US',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['createTemplate'],
            },
        },
    },
    {
        displayName: 'Category',
        name: 'templateCategory',
        type: 'options',
        options: [
            { name: 'Authentication', value: 'AUTHENTICATION' },
            { name: 'Marketing', value: 'MARKETING' },
            { name: 'Utility', value: 'UTILITY' },
        ],
        default: 'UTILITY',
        description: 'Category Meta uses to classify and price the template',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['createTemplate'],
            },
        },
    },
    {
        displayName: 'Components',
        name: 'managedTemplateComponents',
        type: 'json',
        required: true,
        default: '[]',
        description: 'Template components, in the Cloud API format. This one stays JSON: Meta defines the shape and it varies per header, body, footer and button type.',
        displayOptions: {
            show: {
                resource: ['chat'],
                operation: ['createTemplate', 'updateTemplate'],
            },
        },
    },
];
//# sourceMappingURL=ChatDescription.js.map