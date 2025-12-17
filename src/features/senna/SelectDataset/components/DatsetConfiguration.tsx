import React, { useMemo } from 'react'
import Image from 'next/image';
import { useMLFlowContext } from "@/contexts/mlFlow/store";
const SingleLineIcon = "/icons/single-line.svg";
const MultipleLineIcon = "/icons/multiple-line.svg";

const SeriesConfiguration = () => {
    const { dispatch, nextButtonHandler, updateMLFlow } = useMLFlowContext();

    const setModelHandler = (predictiveModel: string) => {
        updateMLFlow({
            analysis_sub_type: predictiveModel
        })
        dispatch({ type: "UPDATE_EXTRA_PARAMS", payload: { analysis_sub_type: predictiveModel } });
        nextButtonHandler();
    };


    const predictiveModels = useMemo(() => {
        return (
            [
                {
                    id: 1,
                    header: "Single Line (Top Down) Predictive model",
                    description: "Predictive model designed for single-line forecasting, prioritizing top-down analysis.",
                    // buttonLabel: allStepsData?.predictiveModel !== "single_series" ? "Select Model" : "Selected",
                    buttonLabel: "Select Model",
                    predictiveModel: "single-line",
                    icon: <Image width={128} height={128} src={SingleLineIcon} alt="Single Line" />
                },
                {
                    id: 2,
                    header: "Multiple Line (Bottoms Up - Stacked Ensemble) Predictive model",
                    description: "Predictive model utilizing a stacked ensemble approach for multiple-line forecasting, emphasizing bottoms-up analysis.",
                    buttonLabel: "Select Model",
                    predictiveModel: "multiple-line",
                    icon: <Image width={128} height={128} src={MultipleLineIcon} alt="Multiple Line" />
                },
            ])
    }, [])

    return (
        <>
            <h6 className='w-4/5 text-lg text-slate-400 font-nunito font-semibold max-w-3xl mb-8'>Select single or multi-line series model</h6>
            <div className="grid grid-cols-3 justify-center gap-28 px-20">
                {predictiveModels.map((option) => (
                    <div className='bg-white' key={option.id}>
                        <div className="importBox rounded-[6px] border border-slate-200 bg-color-white py-9 px-6 text-center min-h-[380px] flex items-center justify-between flex-col gap-2">
                            <div className="importBoxSVG">
                                {option.icon}
                            </div>
                            <div className="importBoxlabel flex flex-col justify-center min-h-52">
                                <h5 className="font-nunito text-slate-900 font-bold text-xl mb-2">{option.header}</h5>
                                <p className="text-slate-900 font-nunito font-normal text-sm">{option.description}</p>
                            </div>
                            <div className="startimportButton w-full text-center">
                                <button
                                    onClick={() => setModelHandler(option.predictiveModel)}
                                    className="text-sm px-4 py-2 mx-auto justify-center whitespace-nowrap ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 font-nunito flex items-center gap-2 border-none border text-green-700 bg-green-100 hover:text-green-700 hover:bg-green-200 text-[16px] rounded-lg font-bold"
                                >
                                    {option.buttonLabel}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

        </>
    )
}

export default SeriesConfiguration;