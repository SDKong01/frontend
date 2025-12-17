import { Pipeline, Schemas, PreviewData } from "@/types/dataPipeline";

export type Action = 
    | { type: "SET_STEP"; payload: number }
    | { type: "NEXT_BUTTON";  }
    | { type: "BACK_BUTTON";  }
    | { type: "UPDATE_PIPELINE"; payload: Pipeline }
    | { type: "PUSH_SCHEMA"; payload: Schemas }
    | { type: "POP_SCHEMA"; }
    | { type: "TOP_SCHEMA"; }
    | { type: "PUSH_PREVIEW_DATA"; payload: PreviewData }
    | { type: "POP_PREVIEW_DATA"; }
    | { type: "TOP_PREVIEW_DATA"; }
    | { type: "CLEAR_SCHEMAS_STACK"; }
    | { type: "CLEAR_PREVIEW_DATA_STACK"; };