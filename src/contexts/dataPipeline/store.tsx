import React, { createContext, useReducer, useContext, useMemo, useState, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from "uuid";
import { State } from './states';
import { Pipeline, Schemas, PreviewData } from "@/types/dataPipeline";
import { pipelineReducer } from './reducers';
import { Action } from './actions';

export type PipelineContextType = {
    state: State;
    dispatch: React.Dispatch<Action>;
    updatePipeline: (pipeline: Pipeline) => void;
    updateNextButton: (nextButton: () => void) => void;
    updateBackButton: (backButton: () => void) => void;
    nextButton: () => void;
    backButton: () => void;
    updateStep: (step: number) => void;
    pushSchemas: (newSchemas: Schemas) => void;
    popSchemas: () => Schemas | null;
    topSchemas: () => Schemas | null;
    pushPreviewData: (newPreviewData: PreviewData) => void;
    popPreviewData: () => PreviewData | null;
    topPreviewData: () => PreviewData | null;
    getSchemasStackSize: () => number;
    getPreviewDataStackSize: () => number;
    clearSchemasStack: () => void;
    clearPreviewDataStack: () => void;
    onClickBack: () => void;
    onClickNext: () => void;
    setOnClickBack: (callback: () => void) => void;
    setOnClickNext: (callback: () => void) => void;
    nextButtonRef: React.MutableRefObject<() => void>;
    backButtonRef: React.MutableRefObject<() => void>;
}

const initialState: State = {
    pipeline: {
        id: uuidv4(),
        version: 1,
        name: `New Pipeline ${new Date().toLocaleDateString()}`,
        schema_stacks: [],
        preview_stacks: [],
        metadata: {},
        config: {},
        steps: [],
        data_models: [],
    } as unknown as Pipeline,
    step: 0,
    schemasStack: [],
    previewDataStack: [],
}

const PipelineAppContext = createContext<PipelineContextType | undefined>(undefined);

export const PipelineProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const nextButtonRef = useRef<() => void>(() => { });
    const backButtonRef = useRef<() => void>(() => { });
    const [state, dispatch] = useReducer(pipelineReducer, initialState);
    const [isCustomBack, setIsCustomBack] = useState<boolean>(false);
    const [isCustomNext, setIsCustomNext] = useState<boolean>(false);
    
    const onClickBackRef = useRef<() => void>(() => { });
    const onClickNextRef = useRef<() => void>(() => { });

    const updatePipeline = useCallback((pipeline: Pipeline) => {
        dispatch({ type: "UPDATE_PIPELINE", payload: pipeline });
    }, []);

    const updateStep = useCallback((step: number) => {
        dispatch({ type: "SET_STEP", payload: step });
    }, []);

    const nextButton = useCallback(() => {
        if (isCustomNext) {
            onClickNextRef.current();
        } else {
            dispatch({ type: "NEXT_BUTTON" });
        }
    }, [isCustomNext]);

    const backButton = useCallback(() => {
        if (isCustomBack) {
            onClickBackRef.current();
        } else {
            dispatch({ type: "BACK_BUTTON" });
        }
    }, [isCustomBack]);

    const updateNextButton = useCallback((callback: () => void) => {
        setIsCustomNext(true);
        onClickNextRef.current = callback;
    }, []);

    const updateBackButton = useCallback((callback: () => void) => {
        setIsCustomBack(true);
        onClickBackRef.current = callback;
    }, []);

    const pushSchemas = useCallback((newSchemas: Schemas) => {
        dispatch({ type: "PUSH_SCHEMA", payload: newSchemas });
    }, []);

    const popSchemas = useCallback(() => {
        const schemas = state.schemasStack[state.schemasStack.length - 1];
        dispatch({ type: "POP_SCHEMA" });
        return schemas || null;
    }, [state.schemasStack]);

    const topSchemas = useCallback(() => {
        return state.schemasStack[state.schemasStack.length - 1] || null;
    }, [state.schemasStack]);

    const pushPreviewData = useCallback((newPreviewData: PreviewData) => {
        dispatch({ type: "PUSH_PREVIEW_DATA", payload: newPreviewData });
    }, []);

    const popPreviewData = useCallback(() => {
        const previewData = state.previewDataStack[state.previewDataStack.length - 1];
        dispatch({ type: "POP_PREVIEW_DATA" });
        return previewData || null;
    }, [state.previewDataStack]);

    const topPreviewData = useCallback(() => {
        return state.previewDataStack[state.previewDataStack.length - 1] || null;
    }, [state.previewDataStack]);

    const getSchemasStackSize = useCallback(() => {
        return state.schemasStack.length;
    }, [state.schemasStack.length]);

    const getPreviewDataStackSize = useCallback(() => {
        return state.previewDataStack.length;
    }, [state.previewDataStack.length]);

    const clearSchemasStack = useCallback(() => {
        dispatch({ type: "CLEAR_SCHEMAS_STACK" });
    }, []);

    const clearPreviewDataStack = useCallback(() => {
        dispatch({ type: "CLEAR_PREVIEW_DATA_STACK" });
    }, []);

    const onClickBack = useCallback(() => {
        onClickBackRef.current();
    }, []);

    const onClickNext = useCallback(() => {
        onClickNextRef.current();
    }, []);

    const setOnClickBack = useCallback((callback: () => void) => {
        onClickBackRef.current = callback;
    }, []);

    const setOnClickNext = useCallback((callback: () => void) => {
        onClickNextRef.current = callback;
    }, []);

    const value = useMemo(() => ({
        state,
        dispatch,
        updatePipeline,
        updateNextButton,
        updateBackButton,
        nextButton,
        backButton,
        nextButtonRef,
        backButtonRef,
        updateStep,
        pushSchemas,
        popSchemas,
        topSchemas,
        pushPreviewData,
        popPreviewData,
        topPreviewData,
        getSchemasStackSize,
        getPreviewDataStackSize,
        clearSchemasStack,
        clearPreviewDataStack,
        onClickBack,
        onClickNext,
        setOnClickBack,
        setOnClickNext,
    }), [
        state,
        dispatch,
        updatePipeline,
        updateNextButton,
        updateBackButton,
        nextButton,
        backButton,
        updateStep,
        pushSchemas,
        popSchemas,
        topSchemas,
        pushPreviewData,
        popPreviewData,
        topPreviewData,
        getSchemasStackSize,
        getPreviewDataStackSize,
        clearSchemasStack,
        clearPreviewDataStack,
        onClickBack,
        onClickNext,
        setOnClickBack,
        setOnClickNext,
    ]);

    return (
        <PipelineAppContext.Provider value={value}>
            {children}
        </PipelineAppContext.Provider>
    );
}

export const usePipelineContext = (): PipelineContextType => {
    const context = useContext(PipelineAppContext);
    if (!context) {
        throw new Error("usePipelineContext must be used within a PipelineProvider");
    }
    return context;
}