import React, { useState } from "react";
import { dataSources } from "./dataSource.description";
import { useConnContext } from "../../contexts/newConnContext";

const DataSourcesComponent = () => {
    const { setStep, setDataSource } = useConnContext();
    const [tabValue, setTabValue] = useState(0);
    const availableEngines = {
        dbs: [
            "mongodb",
            "postgres",
            "oracle",
            "gcpCloudSql",
            "gcpBigQuery",
            "azureDataFactory",
            "awsRedShift",
        ],
        apps: [
            "oracleFusionCloudEpm",
            "workdayAdaptivePlanning",
            "anaplan",
            "board",
            "sapAnalyticsCloud",
            "ibmPlanningAnalytics",
            "onestream",
            "cchTagetikCpm",
        ],
        storage: [
            "s3",
            "azureBlob",
            "gcpStorage",
            "minio"
        ],
        custom: [
            "python"
        ]
    };

    const handleOnClickDataSource = (engine) => {
        setDataSource(engine);
        setStep(1);
    };

    // Componente reutilizable para renderizar cada grid de data sources
    const DataSourceGrid = ({ engines }) => (
        <div className="grid grid-cols-4 gap-4 mt-4">
            {engines?.map((engine, index) =>
                dataSources[engine] && (
                    <div
                        key={index}
                        className="flex py-5 pl-4 items-center gap-1 lg:gap-4 bg-white border border-slate-300 rounded pr-3 lg:pr-6 cursor-pointer hover:bg-slate-100 transition-transform duration-200 hover:-translate-y-1"
                        onClick={() => handleOnClickDataSource(engine)}
                    >
                        <div className="p-0 flex items-center gap-3 lg:gap-6 flex-row h-10 lg:h-16">
                            <div className="flex items-center justify-center h-auto w-auto max-h-16 max-w-12">
                                {dataSources[engine]?.image}
                            </div>
                            <p className="font-bold text-slate-600 text-base">
                                {dataSources[engine]?.text}
                            </p>
                        </div>
                    </div>
                )
            )}
        </div>
    );

    // Configuración de tabs
    const tabs = [
        {
            id: 0,
            label: "Databases",
            engines: availableEngines.dbs
        },
        {
            id: 1,
            label: "Applications", 
            engines: availableEngines.apps
        },
        {
            id: 2,
            label: "Storage Services",
            engines: availableEngines.storage
        },
        {
            id: 3,
            label: "Custom",
            engines: availableEngines.custom
        }
    ];

    return (
        <div className="mt-10">
            <div className="grid grid-cols-5 gap-4">
                {/* Sidebar con tabs */}
                <div className="p-5 bg-gray-50 border border-gray-200 rounded-lg py-5 px-5">
                    {tabs.map((tab) => (
                        <div
                            key={tab.id}
                            className="hover:bg-gray-200 border-gray-200 rounded-lg bg-gray-100 text-gray-800 mt-2 py-3 px-5 cursor-pointer"
                            onClick={() => setTabValue(tab.id)}
                        >
                            {tab.label}
                        </div>
                    ))}
                </div>

                {/* Contenido de tabs */}
                <div className="col-span-4">
                    {tabs.map((tab) => (
                        <div
                            key={tab.id}
                            className={`${tabValue === tab.id ? "block" : "hidden"}`}
                        >
                            <DataSourceGrid engines={tab.engines} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DataSourcesComponent;