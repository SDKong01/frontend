import { MLFlow, FormStep } from "@/types/MLFlow"

export type Action = 
    | { type: "UPDATE_MLFLOW"; payload: MLFlow }
    | { type: "NEXT_BUTTON" }
    | { type: "BACK_BUTTON" }
    | { type: "SET_STEP"; payload: number }
    | { type: "RESET" }
    | { type: "UPDATE_STEPS"; payload: FormStep[] }
    | { type: "SET_TEMPORARY_NEXT_CALLBACK"; payload: () => void }
    | { type: "SET_TEMPORARY_BACK_CALLBACK"; payload: () => void }
    | { type: "SET_NEXT_BUTTON_LABEL"; payload: string }
    | { type: "SET_BACK_BUTTON_LABEL"; payload: string }
    | { type: "SET_LOADING"; payload: boolean }
    | { type: "UPDATE_EXTRA_PARAMS"; payload: Record<string, any> }
    | { type: "UPSERT_A_STEP"; payload: FormStep}
    | { type: "CLEAR_PENDING_CALLBACKS" }
    ;
