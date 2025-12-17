import React, { useState } from "react";
import StepProvider from "@/components/layouts/FooterNextBackButtons";
import { usePipelineContext } from "@/contexts/dataPipeline";

import { Hierarchy } from "./hierarchy";
import { ERModel } from "./erd_model";
import { DimensionProperties } from "./dimensionProperties";
import LoadingCircle from "@/components/ui/LoadingCircle";
import { ArrowLeftFromLineIcon } from "lucide-react";
import { ArrowRightFromLineIcon } from "lucide-react";
import { SquareGanttChart } from "lucide-react";
import { ChartBarBigIcon } from "lucide-react";
import { LayoutDashboardIcon } from "lucide-react";


interface TabData {
    name: string;
    value: number;
}

export function Modelling() {
    const { dispatch } = usePipelineContext();
    const [tabValue, setTabValue] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isSideBarOpen, setIsSideBarOpen] = useState<boolean>(true);



    const tabsData: TabData[] = [
        {
            "name": "Properties",
            "value": 0
        },
        {
            "name": "Diagram",
            "value": 1
        },
        {
            "name": "Hierarchy",
            "value": 2
        },

    ];

    const handleBackStep = () => {
        switch (tabValue) {
            case 0:
                dispatch({ type: "BACK_BUTTON" });
                break;
            case 1:
                setTabValue(0);
                break;
            case 2:
                setTabValue(1);
                break;
            default:
                dispatch({ type: "BACK_BUTTON" });
                break;
        }
    }

    const handleNextStep = () => {
        switch (tabValue) {
            case 0:
                setTabValue(1);
                break;
            case 1:
                setTabValue(2);
                break;
            case 2:
                dispatch({ type: "NEXT_BUTTON" });
                break;
            default:
                dispatch({ type: "NEXT_BUTTON" });
                break;
        }
    };



    return (
        <>
            {isLoading ? (
                <div className="flex flex-col mt-28 justify-center items-center h-full">
                    <LoadingCircle color="#4ade80" />
                    <p className="mt-2 font-semibold text-4xl font-nunito">Creating model. Please wait...</p>
                </div>
            ) : (
                <>
                    <div className={`grid mt-10  h-min ${isSideBarOpen ? 'grid-cols-5 gap-4' : 'grid-cols-[repeat(15,minmax(0,1fr))] gap-3'}`}>
                        <div className={`border-r border-gray-200 pr-5 h-96 transition-all duration-300 ${isSideBarOpen ? 'col-span-1' : 'w-16'
                            }`}>
                            {isSideBarOpen ? (
                                <>
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-semibold">Model</h3>
                                        <div
                                            className="cursor-pointer text-gray-500 hover:text-gray-800 transition-colors"
                                            onClick={() => setIsSideBarOpen(false)}
                                        >
                                            <ArrowLeftFromLineIcon size={20} />
                                        </div>
                                    </div>
                                    <div className="p-5 bg-gray-50 border border-gray-200 rounded-lg py-5 px-5 h-min">
                                        {tabsData.map((tab, index) => (
                                            <div key={index} className={`hover:bg-gray-200 border-gray-200 rounded-lg ${index === tabValue ? "bg-gray-200" : "bg-gray-100"} text-gray-800 mt-2 p-3`} onClick={() => setTabValue(index)} >
                                                {tab.name}
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col items-center space-y-3 pt-2">
                                    <div
                                        className="cursor-pointer text-gray-500 hover:text-gray-800 transition-colors rounded-lg hover:bg-gray-100"
                                        onClick={() => setIsSideBarOpen(true)}
                                    >
                                        <ArrowRightFromLineIcon size={20} />
                                    </div>
                                    {tabsData.map((tab, index) => (
                                        <div
                                            key={index}
                                            className={`cursor-pointer text-gray-500 mt-2 hover:text-gray-800 transition-colors p-3 rounded-lg ${index === tabValue ? "bg-gray-200" : "bg-gray-100"}  hover:bg-gray-100`}
                                            onClick={() => setTabValue(index)}
                                            title={tab.name}
                                        >
                                            {index === 0 && <SquareGanttChart size={20} />}
                                            {index === 1 && <LayoutDashboardIcon size={20} />}
                                            {index === 2 && <ChartBarBigIcon size={20} />}

                                        </div>

                                    ))}
                                </div>
                            )}

                        </div>

                        <div className={`${isSideBarOpen ? 'col-span-4' : 'col-[_span_14]'} `}>
                            {tabValue === 0 && <DimensionProperties />}
                            {tabValue === 1 && <ERModel />}
                            {tabValue === 2 && <Hierarchy />}
                        </div>
                    </div>
                    <div>
                        <StepProvider
                            onClickBack={handleBackStep}
                            onClickNext={handleNextStep}
                        />
                    </div>
                </>
            )
            }

        </>
    );
}
