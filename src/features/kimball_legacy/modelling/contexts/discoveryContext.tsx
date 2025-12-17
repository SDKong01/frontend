import React, { createContext, useContext, useState } from 'react';

type AppContextType = {
    schema: any;
    setSchema: React.Dispatch<React.SetStateAction<any>>;
    step: number;
    setStep: React.Dispatch<React.SetStateAction<number>>;
    pipelineId: any;
    setPipelineId: React.Dispatch<React.SetStateAction<any>>;
    fileName: string;
    setFileName: React.Dispatch<React.SetStateAction<string>>;
};

const DiscoveryAppContext = createContext<AppContextType | undefined>(undefined);

const DiscoveryAppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [schema, setSchema] = useState(null);
    const [step, setStep] = useState(0);
    const [pipelineId, setPipelineId] = useState(null);
    const [fileName, setFileName] = useState("");

    return (
        <DiscoveryAppContext.Provider value={{ 
            schema, setSchema,
            step, setStep,
            pipelineId, setPipelineId,
            fileName, setFileName,
            }}>
            {children}
        </DiscoveryAppContext.Provider>
    );
}

const useDiscoveryContext = () => {
    const context = useContext(DiscoveryAppContext);
    if (!context) {
        throw new Error("useDiscoveryContext must be used within DiscoveryAppProvider");
    }
    return context;
}

export { DiscoveryAppProvider, useDiscoveryContext };