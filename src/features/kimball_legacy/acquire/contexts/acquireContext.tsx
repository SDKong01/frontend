import React, { createContext, useContext, useEffect, useState } from 'react';

type AppContextType = {
    // Optional: add schema and pipelineId if you use them elsewhere, or remove them from here
    // schema: any;
    // setSchema: React.Dispatch<React.SetStateAction<any>>;
    step: number;
    setStep: React.Dispatch<React.SetStateAction<number>>;
    // pipelineId: any;
    // setPipelineId: React.Dispatch<React.SetStateAction<any>>;
    progress: number;
    setProgress: React.Dispatch<React.SetStateAction<number>>;
    isLoading: boolean;
    setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
    fileName: string;
    setFileName: React.Dispatch<React.SetStateAction<string>>;
};

const AcquireAppContext = createContext<AppContextType | undefined>(undefined);

const AcquireAppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [progress, setProgress] = useState(0);
    const [step, setStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [fileName, setFileName] = useState("");

    useEffect(() => {
        if (progress === 100) {
            setStep(1);
            setIsLoading(false);
        }
    }, [progress])

    return (
        <AcquireAppContext.Provider value={{
            progress, setProgress,
            step, setStep,
            isLoading, setIsLoading,
            fileName, setFileName,
        }}>
            {children}
        </AcquireAppContext.Provider>
    );
}

const useAcquireContext = () => {
    const context = useContext(AcquireAppContext);
    if (!context) {
        throw new Error("useAcquireContext must be used within AcquireAppProvider");
    }
    return context;
}

export { AcquireAppProvider, useAcquireContext };