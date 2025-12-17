import React, { createContext, useContext, useState } from 'react';

interface iFileMetadata {
    name: string;
    dataType: string;
}

interface iSchemaTransformation {
    index: number;
    fileName: string;
    transformation: string;
    beautyContent: string;
    parameters: Record<string, any>;
}

interface iSchemas {
    fileName: string;
    schema: any[];
}

interface iPreviewData {
    fileName: string;
    colDefs: any[];
    rows: any[];
}

type AppContextType = {
    step: number;
    setStep: React.Dispatch<React.SetStateAction<number>>;
    pipelineName: string;
    setPipelineName: React.Dispatch<React.SetStateAction<string>>;
    files: iFileMetadata[];
    setFiles: React.Dispatch<React.SetStateAction<iFileMetadata[]>>;
    schemaTransformations: iSchemaTransformation[];
    setSchemaTransformations: React.Dispatch<React.SetStateAction<iSchemaTransformation[]>>;
    schemas: iSchemas[];
    setSchemas: React.Dispatch<React.SetStateAction<iSchemas[]>>;
    previewData: iPreviewData[];
    setPreviewData: React.Dispatch<React.SetStateAction<iPreviewData[]>>;

    // Stack operations for schemas
    pushSchemas: (newSchemas: iSchemas[]) => void;
    popSchemas: () => iSchemas[] | null;
    topSchemas: () => iSchemas[] | null;
    
    // Stack operations for previewData
    pushPreviewData: (newPreviewData: iPreviewData[]) => void;
    popPreviewData: () => iPreviewData[] | null;
    topPreviewData: () => iPreviewData[] | null;
    
    // Stack utilities
    getSchemasStackSize: () => number;
    getPreviewDataStackSize: () => number;
    clearSchemasStack: () => void;
    clearPreviewDataStack: () => void;
};

const DemoAppContext = createContext<AppContextType | undefined>(undefined);

const DemoAppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [step, setStep] = useState(0);
    const [pipelineName, setPipelineName] = useState("New Pipeline");
    const [files, setFiles] = useState<iFileMetadata[]>([]);
    const [schemaTransformations, setSchemaTransformations] = useState<iSchemaTransformation[]>([]);
    const [schemas, setSchemas] = useState<iSchemas[]>([]);
    const [previewData, setPreviewData] = useState<iPreviewData[]>([]);

    const [schemasStack, setSchemasStack] = useState<iSchemas[][]>([]);
    const [previewDataStack, setPreviewDataStack] = useState<iPreviewData[][]>([]);

    // Schema stack operations
    const pushSchemas = (newSchemas: iSchemas[]) => {
        setSchemasStack(prev => [...prev, newSchemas]);
        setSchemas(newSchemas);
    };

    const popSchemas = (): iSchemas[] | null => {
        if (schemasStack.length === 0) return null;
        
        const popped = schemasStack[schemasStack.length - 1];
        setSchemasStack(prev => prev.slice(0, -1));
        
        // Update current schemas to the new top of the stack
        const newTop = schemasStack.length > 1 ? schemasStack[schemasStack.length - 2] : [];
        setSchemas(newTop);
        
        return popped;
    };

    const topSchemas = (): iSchemas[] | null => {
        if (schemasStack.length === 0) return null;
        return schemasStack[schemasStack.length - 1];
    };

    // PreviewData stack operations
    const pushPreviewData = (newPreviewData: iPreviewData[]) => {
        setPreviewDataStack(prev => [...prev, newPreviewData]);
        setPreviewData(newPreviewData);
    };

    const popPreviewData = (): iPreviewData[] | null => {
        if (previewDataStack.length === 0) return null;
        
        const popped = previewDataStack[previewDataStack.length - 1];
        setPreviewDataStack(prev => prev.slice(0, -1));
        
        // Update current previewData to the new top of the stack
        const newTop = previewDataStack.length > 1 ? previewDataStack[previewDataStack.length - 2] : [];
        setPreviewData(newTop);
        
        return popped;
    };

    const topPreviewData = (): iPreviewData[] | null => {
        if (previewDataStack.length === 0) return null;
        return previewDataStack[previewDataStack.length - 1];
    };

    // Utility functions
    const getSchemasStackSize = (): number => schemasStack.length;
    const getPreviewDataStackSize = (): number => previewDataStack.length;
    const clearSchemasStack = () => {
        setSchemasStack([]);
        setSchemas([]);
    };
    const clearPreviewDataStack = () => {
        setPreviewDataStack([]);
        setPreviewData([]);
    };


    return (
        <DemoAppContext.Provider value={{
            step, setStep,
            pipelineName, setPipelineName,
            files, setFiles,
            schemaTransformations, setSchemaTransformations,
            schemas, setSchemas,
            previewData, setPreviewData,

            // Stack operations
            pushSchemas,
            popSchemas,
            topSchemas,
            pushPreviewData,
            popPreviewData,
            topPreviewData,
            
            // Utilities
            getSchemasStackSize,
            getPreviewDataStackSize,
            clearSchemasStack,
            clearPreviewDataStack
        }}>
            {children}
        </DemoAppContext.Provider>
    );
}

const useDemoContext = () => {
    const context = useContext(DemoAppContext);
    if (!context) {
        throw new Error("useAcquireContext must be used within AcquireAppProvider");
    }
    return context;
}

export { DemoAppProvider, useDemoContext };