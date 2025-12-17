import React, { createContext, useContext, useState } from 'react';


interface iConn {
    id: string;
    connection_name: string;
    data_source: string;
    summary: string;
}

type AppContextType = {
    step: number;
    setStep: React.Dispatch<React.SetStateAction<number>>;
    dataSource: string;
    setDataSource: React.Dispatch<React.SetStateAction<string>>;
    existingConns: iConn[];
    setExistingConns: React.Dispatch<React.SetStateAction<iConn[]>>;

};

const ConnAppContext = createContext<AppContextType | undefined>(undefined);

const ConnAppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [step, setStep] = useState(0);
    const [dataSource, setDataSource] = useState("");
    const [existingConns, setExistingConns] = useState<iConn[]>([]);

    return (
        <ConnAppContext.Provider value={{
            step, setStep,
            dataSource, setDataSource,
            existingConns, setExistingConns,
        }}>
            {children}
        </ConnAppContext.Provider>
    );
}

const useConnContext = () => {
    const context = useContext(ConnAppContext);
    if (!context) {
        throw new Error("useConnContext must be used within ConnAppProvider");
    }
    return context;
}

export { ConnAppProvider, useConnContext };