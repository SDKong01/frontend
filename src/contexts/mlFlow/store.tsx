import React, { createContext, useRef, useMemo, useReducer, useCallback, useEffect } from "react";
import { MLFlow, FormStep } from "@/types/MLFlow"
import { mlFlowReducer } from "./reducers";
import { State } from "./states";
import { Action } from "./actions";

import { mockChurnMLFlow } from "@/services/senna/mlFlow/mocks/mock_churn";

export type MLFlowContextType = {
    state: State;
    dispatch: React.Dispatch<Action>;
    updateMLFlow: (mlFlow: Partial<MLFlow>) => void;
    updateSteps: (steps: FormStep[]) => void;
    setTemporaryNextCallback: (callback: () => void) => void;
    setTemporaryBackCallback: (callback: () => void) => void;
    setNextButtonLabel: (label: string) => void;
    setBackButtonLabel: (label: string) => void;
    setLoading: (loading: boolean) => void;
    nextButtonHandler: () => void;
    backButtonHandler: () => void;
    nextButtonRef: React.RefObject<HTMLButtonElement | null> | null;
    backButtonRef: React.RefObject<HTMLButtonElement | null> | null;
    applyMockDelay: () => Promise<void>;
    mockDelayEnabled: boolean;
}

const initialState: State = {
    mlFlow: mockChurnMLFlow,
    step: 0,
    innerStep: 0,
    steps: [],
    nextButtonRef: null,
    backButtonRef: null,
    temporaryNextCallback: null,
    temporaryBackCallback: null,
    nextButtonLabel: "Next",
    backButtonLabel: "Back",
    isLoading: false,
};

const MLFlowContext = createContext<MLFlowContextType>({
    state: initialState,
    dispatch: () => null,
    updateMLFlow: () => null,
    updateSteps: () => null,
    setTemporaryNextCallback: () => null,
    setTemporaryBackCallback: () => null,
    nextButtonHandler: () => null,
    backButtonHandler: () => null,
    setNextButtonLabel: () => null,
    setBackButtonLabel: () => null,
    setLoading: () => null,
    nextButtonRef: null,
    backButtonRef: null,
    applyMockDelay: async () => { },
    mockDelayEnabled: false,
});

export const MLFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const nextButtonRef = useRef<HTMLButtonElement>(null);
    const backButtonRef = useRef<HTMLButtonElement>(null);
    const [state, dispatch] = useReducer(mlFlowReducer, {
        ...initialState,
        nextButtonRef,
        backButtonRef
    });

    // Execute pending callbacks after state updates
    useEffect(() => {
        if (state.pendingNextCallback) {
            state.pendingNextCallback();
            dispatch({ type: "CLEAR_PENDING_CALLBACKS" });
        }
        if (state.pendingBackCallback) {
            state.pendingBackCallback();
            dispatch({ type: "CLEAR_PENDING_CALLBACKS" });
        }
    }, [state.pendingNextCallback, state.pendingBackCallback]);

    const updateMLFlow = useCallback((mlFlow: Partial<MLFlow>) => {
        dispatch({ type: "UPDATE_MLFLOW", payload: { ...state.mlFlow, ...mlFlow } });
    }, [state.mlFlow]);

    const updateSteps = useCallback((steps: FormStep[]) => {
        dispatch({ type: "UPDATE_STEPS", payload: steps });
    }, []);

    const setTemporaryNextCallback = useCallback((callback: () => void) => {
        dispatch({ type: "SET_TEMPORARY_NEXT_CALLBACK", payload: callback });
    }, []);

    const setTemporaryBackCallback = useCallback((callback: () => void) => {
        dispatch({ type: "SET_TEMPORARY_BACK_CALLBACK", payload: callback });
    }, []);

    const nextButtonHandler = useCallback(() => {
        dispatch({ type: "NEXT_BUTTON" });
    }, []);

    const backButtonHandler = useCallback(() => {
        dispatch({ type: "BACK_BUTTON" });
    }, []);

    const setNextButtonLabel = useCallback((label: string) => {
        dispatch({ type: "SET_NEXT_BUTTON_LABEL", payload: label });
    }, []);

    const setBackButtonLabel = useCallback((label: string) => {
        dispatch({ type: "SET_BACK_BUTTON_LABEL", payload: label });
    }, []);

    const setLoading = useCallback((loading: boolean) => {
        dispatch({ type: "SET_LOADING", payload: loading });
    }, []);

    const mockDelayEnabled = process.env.NEXT_PUBLIC_USE_DATASET_MOCKS === "true";

    const parseDelayMs = useCallback((value: string | undefined, fallbackMs: number) => {
        const parsedSeconds = value ? Number(value) : NaN;
        if (!Number.isFinite(parsedSeconds) || parsedSeconds < 0) {
            return fallbackMs;
        }
        return parsedSeconds * 1000;
    }, []);

    const shortMockDelay = parseDelayMs(process.env.NEXT_PUBLIC_SHORT_MOCK_DELAY, 1_000);
    const longMockDelay = parseDelayMs(process.env.NEXT_PUBLIC_LONG_MOCK_DELAY, shortMockDelay);

    const applyMockDelay = useCallback(async () => {
        if (!mockDelayEnabled) return;
        const delay = state.step === 2 ? longMockDelay : shortMockDelay;
        if (!delay) return;
        await new Promise((resolve) => setTimeout(resolve, delay));
    }, [mockDelayEnabled, longMockDelay, shortMockDelay, state.step]);

    const value = useMemo(() => ({
        state,
        dispatch,
        updateMLFlow,
        updateSteps,
        setTemporaryNextCallback,
        setTemporaryBackCallback,
        nextButtonHandler,
        backButtonHandler,
        setNextButtonLabel,
        setBackButtonLabel,
        setLoading,
        nextButtonRef,
        backButtonRef,
        applyMockDelay,
        mockDelayEnabled,
    }), [
        state,
        updateMLFlow,
        updateSteps,
        setTemporaryNextCallback,
        setTemporaryBackCallback,
        nextButtonHandler,
        backButtonHandler,
        setNextButtonLabel,
        setBackButtonLabel,
        setLoading,
        applyMockDelay,
        mockDelayEnabled,
    ]);

    return (
        <MLFlowContext.Provider
            value={value}
        >
            {children}
        </MLFlowContext.Provider>
    );
};

export const useMLFlowContext = () => {
    const context = React.useContext(MLFlowContext);
    if (!context) {
        throw new Error("useMLFlowContext must be used within a MLFlowProvider");
    }
    return context;
};

export default MLFlowContext;