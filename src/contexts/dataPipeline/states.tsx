
import { Pipeline, Schemas, PreviewData } from "@/types/dataPipeline";

export type State = {
    pipeline: Pipeline;
    step: number;
    schemasStack: Schemas[];
    previewDataStack: PreviewData[];
}




