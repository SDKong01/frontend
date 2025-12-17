import { useMemo, useState } from "react";
import { usePipelineContext } from "@/contexts/dataPipeline";
import StepProvider from "@/components/layouts/FooterNextBackButtons";
import { Transform } from "./transform";
import { removeFileExtension } from "@/utilities/parsers";
import { ArrowLeftFromLineIcon } from "lucide-react";
import { ArrowRightFromLineIcon } from "lucide-react";
import { SquareGanttChart } from "lucide-react";


export const Discovery: React.FC = () => {
    const { state, dispatch } = usePipelineContext();
    const { pipeline } = state;
    const [isSideBarOpen, setIsSideBarOpen] = useState<boolean>(true);
    const [schemaIndex, setschemaIndex] = useState<number>(0);
    // const files = useMemo(() => {
    //     return pipeline?.steps
    //         ?.map((step) => {
    //             if (step.type.startsWith("acquire")) {
    //                 return {
    //                     name: step.params.file_name,
    //                     id: step.id,
    //                 };
    //             }
    //             return undefined;
    //         })
    //         .filter((file): file is { name: string; id: number } => file !== undefined);
    // }, [pipeline]);

    const schemas = useMemo(() => {
        return pipeline?.current_schemas?.map((s: { id: any; }) => s.id) || [];
    }, [pipeline]);

    const handleNextStep = () => {
        if (schemaIndex < schemas.length - 1) {
            setschemaIndex((prevIndex) => prevIndex + 1);
        } else {
            dispatch({ type: "NEXT_BUTTON" });
        }
    };

    const handleBackStep = () => {
        if (schemaIndex > 0) {
            setschemaIndex((prevIndex) => prevIndex - 1);
        } else {
            dispatch({ type: "BACK_BUTTON" });
        }
    };

    return (
        <>
            <div className={`grid mt-10  h-min ${isSideBarOpen ? 'grid-cols-5 gap-4' : 'grid-cols-[repeat(15,minmax(0,1fr))] gap-3'}`}>
                <div className={`border-r border-gray-200 pr-5 h-96 transition-all duration-300 ${isSideBarOpen ? 'col-span-1' : 'w-16'
                    }`}>
                    {isSideBarOpen ? (
                        <>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold">Schemas</h3>
                                <div
                                    className="cursor-pointer text-gray-500 hover:text-gray-800 transition-colors"
                                    onClick={() => setIsSideBarOpen(false)}
                                >
                                    <ArrowLeftFromLineIcon size={20} />
                                </div>
                            </div>
                            <div className="p-5 bg-gray-50 border border-gray-200 rounded-lg py-5 px-5 h-min">
                                {schemas && schemas.length > 0 && schemas.map((schema_name: string, index: number) => (
                                    <div key={index} className={`hover:bg-gray-200 border-gray-200 rounded-lg ${index === schemaIndex ? "bg-gray-200" : "bg-gray-100"} text-gray-800 mt-2 p-3`} onClick={() => setschemaIndex(index)} >
                                        <div className="font-bold text-xl">{removeFileExtension(schema_name)}</div>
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
                            {schemas && schemas.length > 0 && schemas.map((schema_name: string | undefined, index: number) => (
                                <div
                                    key={index}
                                    className={`cursor-pointer text-gray-500 mt-2 hover:text-gray-800 transition-colors p-3 rounded-lg ${index === schemaIndex ? "bg-gray-200" : "bg-gray-100"}  hover:bg-gray-100`}
                                    onClick={() => setschemaIndex(index)}
                                    title={schema_name}
                                >
                                    <SquareGanttChart size={20} />
                                </div>
                            
                            ))}
                        </div>
                    )}

                </div>

                <div className={`${isSideBarOpen ? 'col-span-4' : 'col-[_span_14]'} `}>
                    <Transform schema_id={schemas && schemas[schemaIndex] ? schemas[schemaIndex] : ""} />
                </div>
            </div>
            <div>
                <StepProvider
                    onClickBack={handleBackStep}
                    onClickNext={handleNextStep}
                />
            </div>
        </>
    );
};