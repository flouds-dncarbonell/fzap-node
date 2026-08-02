"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paidTrafficFields = exports.paidTrafficOperations = void 0;
exports.paidTrafficOperations = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
            },
        },
        options: [
            {
                name: 'Delete Campaign',
                value: 'deleteCampaign',
                description: 'Delete a redirect tracking campaign',
                action: 'Delete a tracking campaign',
            },
            {
                name: 'Enrich Lead',
                value: 'enrichLead',
                description: 'Manually enrich a lead',
                action: 'Enrich a lead',
            },
            {
                name: 'Get Campaigns',
                value: 'getCampaigns',
                description: 'List the redirect tracking campaigns',
                action: 'Get tracking campaigns',
            },
            {
                name: 'Get Config',
                value: 'getConfig',
                description: 'Get paid traffic configuration',
                action: 'Get paid traffic config',
            },
            {
                name: 'Get Contacts',
                value: 'getContacts',
                description: 'List contacts deduplicated across leads, one row per person',
                action: 'Get contacts',
            },
            {
                name: 'Get Conversion Events',
                value: 'getConversionEvents',
                description: 'List conversion events',
                action: 'Get conversion events',
            },
            {
                name: 'Get Conversion History',
                value: 'getConversionHistory',
                description: 'Get the conversions already sent for a lead',
                action: 'Get lead conversion history',
            },
            {
                name: 'Get Funnel',
                value: 'getFunnel',
                description: 'Get the configured funnel stages with their counts',
                action: 'Get the funnel',
            },
            {
                name: 'Get Lead',
                value: 'getLead',
                description: 'Get a single lead by ID',
                action: 'Get a lead',
            },
            {
                name: 'Get Lead Journey',
                value: 'getLeadJourney',
                description: 'Get the full event timeline of a lead',
                action: 'Get a lead journey',
            },
            {
                name: 'Get Lead User Data Cache',
                value: 'getLeadUserDataCache',
                description: 'Get the cached Meta user data assembled for a lead',
                action: 'Get lead user data cache',
            },
            {
                name: 'Get Leads',
                value: 'getLeads',
                description: 'List paid traffic leads',
                action: 'Get paid traffic leads',
            },
            {
                name: 'Get Leads Export',
                value: 'exportLeads',
                description: 'Export paid traffic leads to CSV',
                action: 'Export paid traffic leads',
            },
            {
                name: 'Get Stats',
                value: 'getStats',
                description: 'Get paid traffic statistics',
                action: 'Get paid traffic stats',
            },
            {
                name: 'Get Tracking Events',
                value: 'getTrackingEvents',
                description: 'List redirect clicks not yet matched to a conversation',
                action: 'Get tracking events',
            },
            {
                name: 'Resolve Lead LID',
                value: 'resolveLeadLid',
                description: 'Resolve the WhatsApp LID of a lead',
                action: 'Resolve a lead LID',
            },
            {
                name: 'Save Campaign',
                value: 'saveCampaign',
                description: 'Create or update a redirect tracking campaign',
                action: 'Save a tracking campaign',
            },
            {
                name: 'Save Config',
                value: 'saveConfig',
                description: 'Save paid traffic configuration',
                action: 'Save paid traffic config',
            },
            {
                name: 'Save Funnel',
                value: 'saveFunnel',
                description: 'Replace the funnel stage configuration',
                action: 'Save the funnel',
            },
            {
                name: 'Send Conversion',
                value: 'sendConversion',
                description: 'Send conversion event to Meta',
                action: 'Send conversion event',
            },
            {
                name: 'Send Lead Webhook',
                value: 'sendLeadWebhook',
                description: 'Fire the lead webhook manually',
                action: 'Send a lead webhook',
            },
            {
                name: 'Test Conversion',
                value: 'testConversion',
                description: 'Test the connection to the Meta conversions API',
                action: 'Test the conversion connection',
            },
        ],
        default: 'getConfig',
    },
];
exports.paidTrafficFields = [
    {
        displayName: 'Lead ID',
        name: 'leadId',
        type: 'string',
        required: true,
        default: '',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: [
                    'enrichLead',
                    'sendConversion',
                    'getLead',
                    'getLeadJourney',
                    'getConversionHistory',
                    'resolveLeadLid',
                    'getLeadUserDataCache',
                    'sendLeadWebhook',
                ],
            },
        },
    },
    {
        displayName: 'Search',
        name: 'leadsSearch',
        type: 'string',
        default: '',
        description: 'Search term',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getLeads', 'exportLeads'],
            },
        },
    },
    {
        displayName: 'Date From',
        name: 'leadsDateFrom',
        type: 'string',
        default: '',
        description: 'Start date (YYYY-MM-DD)',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getLeads'],
            },
        },
    },
    {
        displayName: 'Date To',
        name: 'leadsDateTo',
        type: 'string',
        default: '',
        description: 'End date (YYYY-MM-DD)',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getLeads'],
            },
        },
    },
    {
        displayName: 'Campaign',
        name: 'leadsCampaign',
        type: 'string',
        default: '',
        description: 'Campaign filter',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getLeads'],
            },
        },
    },
    {
        displayName: 'Ad Set',
        name: 'leadsAdset',
        type: 'string',
        default: '',
        description: 'Ad set filter',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getLeads'],
            },
        },
    },
    {
        displayName: 'Creative',
        name: 'leadsCreative',
        type: 'string',
        default: '',
        description: 'Creative filter',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getLeads'],
            },
        },
    },
    {
        displayName: 'Limit',
        name: 'leadsLimit',
        type: 'number',
        default: 0,
        description: 'Number of records to return',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getLeads'],
            },
        },
    },
    {
        displayName: 'Offset',
        name: 'leadsOffset',
        type: 'number',
        default: 0,
        description: 'Offset for pagination',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getLeads'],
            },
        },
    },
    {
        displayName: 'Sort',
        name: 'leadsSort',
        type: 'string',
        default: '',
        description: 'Sort field',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getLeads'],
            },
        },
    },
    {
        displayName: 'Order',
        name: 'leadsOrder',
        type: 'options',
        options: [
            { name: 'Ascending', value: 'asc' },
            { name: 'Descending', value: 'desc' },
        ],
        default: 'desc',
        description: 'Sort order',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getLeads'],
            },
        },
    },
    {
        displayName: 'Week Start',
        name: 'statsWeekStart',
        type: 'string',
        default: '',
        description: 'Week start date (YYYY-MM-DD)',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getStats'],
            },
        },
    },
    {
        displayName: 'Facebook Graph Access Token',
        name: 'fbGraphAccessToken',
        type: 'string',
        typeOptions: { password: true },
        default: '',
        description: 'Meta Graph API access token',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['saveConfig'],
            },
        },
    },
    {
        displayName: 'Auto Enrich Enabled',
        name: 'autoEnrichEnabled',
        type: 'boolean',
        default: false,
        description: 'Whether auto-enrich is enabled',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['saveConfig'],
            },
        },
    },
    {
        displayName: 'Event Name',
        name: 'conversionEventName',
        type: 'string',
        required: true,
        default: '',
        description: 'Conversion event name',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['sendConversion'],
            },
        },
    },
    {
        displayName: 'Value',
        name: 'conversionValue',
        type: 'number',
        required: true,
        default: 0,
        description: 'Conversion value',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['sendConversion'],
            },
        },
    },
    {
        displayName: 'Currency',
        name: 'conversionCurrency',
        type: 'string',
        required: true,
        default: '',
        description: 'Currency code (e.g. USD)',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['sendConversion'],
            },
        },
    },
    {
        displayName: 'Filters',
        name: 'contactsFilters',
        type: 'collection',
        placeholder: 'Add Filter',
        default: {},
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getContacts'],
            },
        },
        options: [
            {
                displayName: 'Ad Set',
                name: 'adset',
                type: 'string',
                default: '',
                description: 'Only contacts attributed to this ad set',
            },
            {
                displayName: 'Campaign',
                name: 'campaign',
                type: 'string',
                default: '',
                description: 'Only contacts attributed to this campaign',
            },
            {
                displayName: 'Creative',
                name: 'creative',
                type: 'string',
                default: '',
                description: 'Only contacts attributed to this creative',
            },
            {
                displayName: 'Date From',
                name: 'date_from',
                type: 'string',
                default: '',
                placeholder: '2026-01-01',
                description: 'Only contacts captured from this date on',
            },
            {
                displayName: 'Date To',
                name: 'date_to',
                type: 'string',
                default: '',
                placeholder: '2026-01-31',
                description: 'Only contacts captured up to this date',
            },
            {
                displayName: 'Limit',
                name: 'limit',
                type: 'number',
                typeOptions: {
                    minValue: 1,
                    maxValue: 200,
                },
                default: 50,
                description: 'Max number of results to return',
            },
            {
                displayName: 'Offset',
                name: 'offset',
                type: 'number',
                default: 0,
                description: 'How many results to skip, for paging',
            },
            {
                displayName: 'Search',
                name: 'q',
                type: 'string',
                default: '',
                description: 'Free-text search over name and phone',
            },
        ],
    },
    {
        displayName: 'Options',
        name: 'trackingEventsOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['getTrackingEvents'],
            },
        },
        options: [
            {
                displayName: 'Limit',
                name: 'limit',
                type: 'number',
                typeOptions: {
                    minValue: 1,
                    maxValue: 200,
                },
                default: 50,
                description: 'Max number of results to return',
            },
        ],
    },
    {
        displayName: 'Stages',
        name: 'funnelStages',
        type: 'fixedCollection',
        typeOptions: {
            multipleValues: true,
        },
        placeholder: 'Add Stage',
        default: {},
        description: 'Full funnel definition. The stored stages are replaced by this list.',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['saveFunnel'],
            },
        },
        options: [
            {
                name: 'stages',
                displayName: 'Stage',
                values: [
                    {
                        displayName: 'Label',
                        name: 'label',
                        type: 'string',
                        default: '',
                        description: 'Name shown for this stage in the funnel',
                    },
                    {
                        displayName: 'Event Names',
                        name: 'eventNames',
                        type: 'string',
                        default: '',
                        placeholder: 'Lead,Purchase',
                        description: 'Comma-separated events that count as reaching this stage',
                    },
                    {
                        displayName: 'Color',
                        name: 'color',
                        type: 'color',
                        default: '',
                        description: 'Color of the stage bar',
                    },
                    {
                        displayName: 'Stage ID',
                        name: 'id',
                        type: 'string',
                        default: '',
                        description: 'ID of an existing stage, to update it instead of creating a new one. Leave empty for new stages.',
                    },
                ],
            },
        ],
    },
    {
        displayName: 'Campaign ID',
        name: 'trackingCampaignId',
        type: 'string',
        required: true,
        default: '',
        description: 'ID of the tracking campaign',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['deleteCampaign'],
            },
        },
    },
    {
        displayName: 'Slug',
        name: 'campaignSlug',
        type: 'string',
        required: true,
        default: '',
        placeholder: 'promo-black-friday',
        description: 'Unique slug used in the redirect URL',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['saveCampaign'],
            },
        },
    },
    {
        displayName: 'Destination Phone',
        name: 'campaignDestinationPhone',
        type: 'string',
        required: true,
        default: '',
        placeholder: '5511999999999',
        description: 'WhatsApp number the redirect sends the visitor to',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['saveCampaign'],
            },
        },
    },
    {
        displayName: 'Page Domain',
        name: 'campaignPageDomain',
        type: 'string',
        required: true,
        default: '',
        placeholder: 'example.com',
        description: 'Domain hosting the redirect script. It is added to the tracking allowlist automatically — without it the click returns 403.',
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['saveCampaign'],
            },
        },
    },
    {
        displayName: 'Additional Fields',
        name: 'campaignAdditionalFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        displayOptions: {
            show: {
                resource: ['paidTraffic'],
                operation: ['saveCampaign'],
            },
        },
        options: [
            {
                displayName: 'Active',
                name: 'active',
                type: 'boolean',
                default: true,
                description: 'Whether the campaign accepts clicks',
            },
            {
                displayName: 'Ad ID',
                name: 'adId',
                type: 'string',
                default: '',
                description: 'Meta ad ID recorded with the click',
            },
            {
                displayName: 'Ad Name',
                name: 'adName',
                type: 'string',
                default: '',
                description: 'Meta ad name recorded with the click',
            },
            {
                displayName: 'Ad Set ID',
                name: 'adsetId',
                type: 'string',
                default: '',
                description: 'Meta ad set ID recorded with the click',
            },
            {
                displayName: 'Ad Set Name',
                name: 'adsetName',
                type: 'string',
                default: '',
                description: 'Meta ad set name recorded with the click',
            },
            {
                displayName: 'Campaign ID',
                name: 'id',
                type: 'string',
                default: '',
                description: 'ID of an existing campaign, to update it instead of creating a new one',
            },
            {
                displayName: 'Default Message',
                name: 'defaultMessage',
                type: 'string',
                typeOptions: {
                    rows: 3,
                },
                default: '',
                description: 'Message pre-filled in the WhatsApp chat the visitor lands in',
            },
            {
                displayName: 'Meta Campaign ID',
                name: 'campaignId',
                type: 'string',
                default: '',
                description: 'Meta campaign ID recorded with the click',
            },
            {
                displayName: 'Meta Campaign Name',
                name: 'campaignName',
                type: 'string',
                default: '',
                description: 'Meta campaign name recorded with the click',
            },
            {
                displayName: 'Name',
                name: 'name',
                type: 'string',
                default: '',
                description: 'Human-readable name for the campaign',
            },
            {
                displayName: 'Placement',
                name: 'placement',
                type: 'string',
                default: '',
                description: 'Placement recorded with the click',
            },
            {
                displayName: 'UTM Campaign',
                name: 'utmCampaign',
                type: 'string',
                default: '',
                description: 'UTM campaign recorded with the click',
            },
            {
                displayName: 'UTM Content',
                name: 'utmContent',
                type: 'string',
                default: '',
                description: 'UTM content recorded with the click',
            },
            {
                displayName: 'UTM Medium',
                name: 'utmMedium',
                type: 'string',
                default: '',
                description: 'UTM medium recorded with the click',
            },
            {
                displayName: 'UTM Source',
                name: 'utmSource',
                type: 'string',
                default: '',
                description: 'UTM source recorded with the click',
            },
            {
                displayName: 'UTM Term',
                name: 'utmTerm',
                type: 'string',
                default: '',
                description: 'UTM term recorded with the click',
            },
        ],
    },
];
//# sourceMappingURL=PaidTrafficDescription.js.map