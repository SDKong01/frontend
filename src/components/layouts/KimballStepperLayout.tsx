import React, { useMemo } from "react";
import HeaderStepper from "../composed/kimball_legacy/loaderSteps";
import { usePipelineContext } from "@/contexts/dataPipeline";
import { PencilLine } from "lucide-react";

interface StepperLayoutProps {
    children: React.ReactNode;
}

const StepperLayout: React.FC<StepperLayoutProps> = ({
    children,
}) => {
    const { state, nextButton, backButton, nextButtonRef, backButtonRef, onClickBack, onClickNext } = usePipelineContext();
    const { step, pipeline } = state;

    const handleNextStep = useMemo(() => {
        return () => {
            nextButton();
        };
    }, [nextButton]);

    return (
        <div className="mx-4 sm:mx-6 md:mx-8 lg:mx-12 xl:mx-16 mb-10 py-5">
            <div className="flex justify-between flex-start">
                <div className={` ${step === 0 ? "hidden" : "block"} flex justify-between items-center`}>
                    <div className="mr-2">
                        <p className="text-gray-800 text-2xl font-bold">
                            {pipeline.name}
                        </p>
                    </div>
                    <div className="ml-4 text-gray-500">
                        <PencilLine />
                    </div>
                </div>

                <div className="steps lg:max-w-[750px] sm:w-full overflow-hidden mt-[20px] lg:mt-0 md:mt-[30px] sm:mt-3 ml-[auto] mr-[auto] mb-[30px] lg:mb-[0] md:mb-[0] sm:mb-[30px]">
                    <HeaderStepper activeStep={step} />
                </div>
            </div>
            {children}
            {/* <div className="flex items-center gap-[10px] justify-end mt-[25px] mb-10">
                <button
                    onClick={onClickBack}
                    className="flex items-center gap-[8px] bg-[#E2E8F0] capitalize text-[#94A3B8] text-[14px] font-bold py-[10px] px-[16px] rounded"
                >
                    <ArrowLeft /> <p>Back</p>
                </button>
                <button
                    onClick={onClickNext}
                    className="flex items-center gap-[8px] bg-[#DBEAFE] capitalize text-[#2563EB] text-[14px] font-bold py-[10px] px-[16px] rounded"
                >
                    <p>Next Step</p> <ArrowRight />
                </button>
            </div> */}
        </div>
    );
};

export default StepperLayout;
