import { State } from "./states";
import { Action } from "./actions";

export function pipelineReducer(state: State, action: Action): State {
    switch (action.type) {
        case "SET_STEP":
            return { ...state, step: action.payload };
        case "NEXT_BUTTON":
            return { ...state, step: state.step + 1 };
        case "BACK_BUTTON":
            return { ...state, step: state.step - 1 };
        case "UPDATE_PIPELINE":
            return { ...state, pipeline: action.payload };
        case "PUSH_SCHEMA":
            return {
                ...state,
                schemasStack: [...state.schemasStack, action.payload],
            };
        case "POP_SCHEMA":
            return {
                ...state,
                schemasStack: state.schemasStack.slice(0, -1),
            };
        case "TOP_SCHEMA":
            return {
                ...state,
                schemasStack: state.schemasStack.length > 0 ? [state.schemasStack[state.schemasStack.length - 1]] : [],
            };
        case "PUSH_PREVIEW_DATA":
            return {
                ...state,
                previewDataStack: [...state.previewDataStack, action.payload],
            };
        case "POP_PREVIEW_DATA":
            return {
                ...state,
                previewDataStack: state.previewDataStack.slice(0, -1),
            };
        case "TOP_PREVIEW_DATA":
            return {
                ...state,
                previewDataStack: state.previewDataStack.length > 0 ? [state.previewDataStack[state.previewDataStack.length - 1]] : [],
            };
        case "CLEAR_SCHEMAS_STACK":
            return {
                ...state,
                schemasStack: [],
            };
        case "CLEAR_PREVIEW_DATA_STACK":
            return {
                ...state,
                previewDataStack: [],
            };
        default:
            return state;
    }
}