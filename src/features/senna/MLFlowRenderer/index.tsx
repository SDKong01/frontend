import { useState } from "react";
import { useMLFlowContext } from "@/contexts/mlFlow/store";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { MLFlowStepper } from "@/features/senna/MLFlowRenderer/MLFlowStepper";
import { MLFlowStepRenderer } from "./MLFlowStepRenderer";

type MLFlowStepperLayoutProps = {
    children?: React.ReactNode;
};

const MLFlowRenderer = ({ children }: MLFlowStepperLayoutProps) => {
    const [isSideBarOpen] = useState(true);
    const { state, nextButtonHandler, backButtonHandler } = useMLFlowContext();
    const { nextButtonLabel, backButtonLabel, isLoading } = state;

    return (
        <>
            <div className="min-h-screen h-full mx-6 transition-colors z-40">
                <div className="px-4 py-4 sm:px-0 pt-0 relative z-10">
                    <div className={`grid h-min ${isSideBarOpen ? 'grid-cols-6' : 'grid-cols-[repeat(15,minmax(0,1fr))] gap-3'}`}>
                        <div className={`transition-all duration-300 ${isSideBarOpen ? 'col-span-1' : 'w-16'}`}>
                            <MLFlowStepper />
                        </div>
                        <div className={`py-12 pl-6 flex-shrink-1 ${isSideBarOpen ? 'col-span-5' : 'col-[_span_14]'} `}>
                            <MLFlowStepRenderer>
                                {children}
                            </MLFlowStepRenderer>
                        </div>
                    </div>
                </div>
            </div>
            <div className="fixed bottom-0 px-10 py-2 bg-slate-100 bg-opacity-85 w-full z-50">
                <div className="flex items-center justify-end gap-4">
                    <Button
                        className="text-green-700 bg-green-100 font-nunito flex items-center justify-center gap-2 py-2.5 px-4 border-none bg-slate-200 hover:text-green-700 hover:bg-green-200 text-[16px] h-12 rounded-lg font-semibold"
                        onClick={backButtonHandler}
                    >
                        <ArrowLeft className="w-5 h-5 flex-shrink-0" />
                        <span className="leading-none">{backButtonLabel}</span>
                    </Button>

                    {!isLoading && (
                        <Button
                            className="text-green-700 bg-green-100 font-nunito flex items-center justify-center gap-2 py-2.5 px-4 border-none bg-slate-200 hover:text-green-700 hover:bg-green-200 text-[16px] h-12 rounded-lg font-semibold"
                            onClick={nextButtonHandler}
                        >
                            <span className="leading-none">{nextButtonLabel}</span>
                            <ArrowRight className="w-5 h-5 flex-shrink-0" />
                        </Button>
                    )}
                </div>
            </div>
        </>
    );
}

export default MLFlowRenderer;
