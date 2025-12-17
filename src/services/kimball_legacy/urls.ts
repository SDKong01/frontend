export const pipelineUrl = "v1/pipeline";
export const deployPipelineUrl = (pipeline_id: string) => `v1/pipeline-executor/${pipeline_id}/deploy`;
export const triggerPipelineUrl = (dag_id: string) => `v1/pipeline-executor/${dag_id}/trigger`;

export const ktablesUrl = "v1/ktables";

export const connectorsUrl = 'v1/connectors';
export const queryUrl = 'v1/query';

export const dataModelsUrl = "v1/data-model";