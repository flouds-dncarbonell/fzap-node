import type { IExecuteFunctions, ILoadOptionsFunctions, INodeExecutionData, INodeType, INodeTypeDescription, INodePropertyOptions } from 'n8n-workflow';
export declare class FZAP implements INodeType {
    description: INodeTypeDescription;
    methods: {
        loadOptions: {
            getInstances(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]>;
            getTemplateNames(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]>;
            getTemplateLanguages(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]>;
            getTemplateVariables(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]>;
        };
    };
    execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]>;
}
