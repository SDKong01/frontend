import { State } from "./states";
import { Action } from "./actions";

export const mlFlowReducer = (state: State, action: Action): State => {
    switch (action.type) {
        case "UPDATE_MLFLOW":
            return { ...state, mlFlow: { ...state.mlFlow, ...action.payload } };
        case "NEXT_BUTTON":
            if (state.temporaryNextCallback) {
                // Don't execute callback here, just mark it for execution
                return { ...state, pendingNextCallback: state.temporaryNextCallback, temporaryNextCallback: null };
            } else {
                const currentStepNumber = state.step;
                const currentStep = state.steps[currentStepNumber];
                if (currentStep.substeps && currentStep.substeps.length > 0) {
                    const innerStep = state.innerStep + 1;
                    if (innerStep < currentStep.substeps.length) {
                        return { ...state, innerStep };
                    } else {
                        return { ...state, step: Math.min(state.step + 1, state.steps.length - 1), innerStep: 0 };
                    }
                } else {
                    return { ...state, step: Math.min(state.step + 1, state.steps.length - 1) };
                }
            }
        case "BACK_BUTTON":
            if (state.temporaryBackCallback) {
                // Don't execute callback here, just mark it for execution
                return { ...state, pendingBackCallback: state.temporaryBackCallback, temporaryBackCallback: null };
            } else {
                const currentStepNumber = state.step;
                const currentStep = state.steps[currentStepNumber];
                if (currentStep.substeps && currentStep.substeps.length > 0) {
                    const innerStep = state.innerStep - 1;
                    if (innerStep >= 0) {
                        return { ...state, innerStep };
                    } else {
                        return { ...state, step: Math.max(state.step - 1, 0), innerStep: 0 };
                    }
                } else {
                    return { ...state, step: Math.max(state.step - 1, 0) };
                }
            }
        case "CLEAR_PENDING_CALLBACKS":
            return { ...state, pendingNextCallback: null, pendingBackCallback: null };
        case "SET_STEP":
            return { ...state, step: Math.max(0, Math.min(action.payload, state.steps.length - 1)) };
        case "SET_TEMPORARY_NEXT_CALLBACK":
            return { ...state, temporaryNextCallback: action.payload };
        case "SET_TEMPORARY_BACK_CALLBACK":
            return { ...state, temporaryBackCallback: action.payload };
        case "RESET":
            return {
                ...state,
                mlFlow: {
                    id: "",
                    name: "",
                    description: "",
                    analysis_type: "",
                    analysis_sub_type: "",
                    created_at: "",
                    updated_at: "",
                    computed: {},
                    parameters: {},
                    dataset_source: {}
                },
                step: 0,
                temporaryNextCallback: null,
                temporaryBackCallback: null,
            };
        case "UPDATE_STEPS":
            return { ...state, steps: action.payload };
        case "SET_NEXT_BUTTON_LABEL":
            return { ...state, nextButtonLabel: action.payload };
        case "SET_BACK_BUTTON_LABEL":
            return { ...state, backButtonLabel: action.payload };
        case "SET_LOADING":
            return { ...state, isLoading: action.payload };
        case "UPDATE_EXTRA_PARAMS":
            return { ...state, extraParams: { ...state.extraParams, ...action.payload } };
        case "UPSERT_A_STEP":
            const stepIndex = state.steps.findIndex(step => step.name === action.payload.name);
            let updatedSteps;
            if (stepIndex !== -1) {
                updatedSteps = [...state.steps];
                updatedSteps[stepIndex] = action.payload;
            } else {
                updatedSteps = [...state.steps, action.payload];
            }
            return { ...state, steps: updatedSteps };
        default:
            return state;
    }
};