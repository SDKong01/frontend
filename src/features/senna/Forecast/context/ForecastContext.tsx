import React, { createContext, useContext, useEffect, useState } from 'react';

interface ScenarioItem {
    name: string;
    key: string;
    value: string;
    lable: string;
    index: number;
}

interface AppContextType {
    setInForecast: React.Dispatch<React.SetStateAction<boolean>>;
    isOpenSaveScenarioChanges: boolean;
    setIsOpenSaveScenarioChanges: React.Dispatch<React.SetStateAction<boolean>>;
    isDatatoReview: boolean;
    setIsDatatoReview: React.Dispatch<React.SetStateAction<boolean>>;
    choosenScenarioName: string;
    setChoosenScenarioName: React.Dispatch<React.SetStateAction<string>>;
    AvgChangeDict: Record<string, any>;
    setAvgChangeDict: React.Dispatch<React.SetStateAction<Record<string, any>>>;
    featuresColDefs: any[];
    setFeaturesColDefs: React.Dispatch<React.SetStateAction<any[]>>;
    featuresTableData: any[];
    setFeaturesTableData: React.Dispatch<React.SetStateAction<any[]>>;
    prevState: any;
    setPrevState: React.Dispatch<React.SetStateAction<any>>;
    isFinalModelReady: boolean;
    setIsFinalModelReady: React.Dispatch<React.SetStateAction<boolean>>;
    scenarios: ScenarioItem[];
    setScenarios: React.Dispatch<React.SetStateAction<ScenarioItem[]>>;
    seriesChartData: any | null;
    setSeriesChartData: React.Dispatch<React.SetStateAction<any | null>>;
}

const AppContext = createContext<AppContextType | null>(null);

const AppProvider: React.FC = ({ children }: { children?: React.ReactNode }) => {
    const defaultScenario = "forecast"
    const [isOpenSaveScenarioChanges, setIsOpenSaveScenarioChanges] = useState<boolean>(false);
    const [inForecast, setInForecast] = useState<boolean>(true);
    const [isDatatoReview, setIsDatatoReview] = useState<boolean>(false);
    const [choosenScenarioName, setChoosenScenarioName] = useState<string>(defaultScenario);
    const [AvgChangeDict, setAvgChangeDict] = useState<Record<string, any>>({});
    const [featuresColDefs, setFeaturesColDefs] = useState<any[]>([]);
    const [featuresTableData, setFeaturesTableData] = useState<any[]>([]);
    const [prevState, setPrevState] = useState<any>(null);
    const [isFinalModelReady, setIsFinalModelReady] = useState<boolean>(false);
    const [scenarios, setScenarios] = useState<ScenarioItem[]>([{ name: "Forecast", key: "forecast", value: "forecast", lable: "forecast", index: 0 }]);
    const [seriesChartData, setSeriesChartData] = useState<any | null>(null);

    useEffect(() => {
        if (inForecast && isDatatoReview) {
            setIsOpenSaveScenarioChanges(true);
        }
    }, [isDatatoReview, inForecast]);

    return (
        <AppContext.Provider value={{ 
            setInForecast,
            isOpenSaveScenarioChanges, 
            setIsOpenSaveScenarioChanges,
            isDatatoReview,
            setIsDatatoReview,
            choosenScenarioName,
            setChoosenScenarioName,
            AvgChangeDict,
            setAvgChangeDict,
            featuresColDefs,
            setFeaturesColDefs,
            featuresTableData,
            setFeaturesTableData,
            prevState,
            setPrevState,
            isFinalModelReady,
            setIsFinalModelReady,
            scenarios,
            setScenarios,
            seriesChartData,
            setSeriesChartData
            }}>
            {children}
        </AppContext.Provider>
    );
}

const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error("useAppContext must be used within AppProvider");
    }
    return context;
}

export { AppProvider, useAppContext };