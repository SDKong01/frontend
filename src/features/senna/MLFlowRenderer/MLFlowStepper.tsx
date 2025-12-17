import React from 'react';
import { useMLFlowContext } from '@/contexts/mlFlow/store';
import { BarChart3, Cpu, Database, FolderSearch, Boxes, Calendar } from 'lucide-react';

interface MLFlowStepperProps {
  onClickStep?: (stepIndex: number) => void;
  allowStepNavigation?: boolean;
}

const STEP_ICONS_MAP: Record<string, React.ReactNode> = {
  'Analysis Type': <FolderSearch className="w-6 h-6" />,
  'Dataset': <Database className="w-6 h-6" />,
  'Diagnose Data': <BarChart3 className="w-6 h-6" />,
  'Evaluate Features': <Cpu className="w-6 h-6" />,
  'Feature Engineering': <Cpu className="w-6 h-6" />,
  'Model Evaluation': <Boxes className="w-6 h-6" />,
  'Predict': <Calendar className="w-6 h-6" />,
  'Scenarios': <Calendar className="w-6 h-6" />
};

export const MLFlowStepper: React.FC<MLFlowStepperProps> = ({
  onClickStep,
  allowStepNavigation = true
}) => {
  const { state } = useMLFlowContext();
  const { steps, step: currentStep } = state;

  const lastCompletedStep = currentStep - 1;

  const handleStepClick = (stepIndex: number) => {
    if (allowStepNavigation && stepIndex <= lastCompletedStep && onClickStep) {
      onClickStep(stepIndex);
    }
  };

  const getStepStatus = (stepIndex: number) => {
    if (stepIndex < currentStep) {
      return 'completed';
    } else if (stepIndex === currentStep) {
      return 'current';
    } else {
      return 'pending';
    }
  };

  return (
    <div className="grow-0 basis-44 sm:basis-44 md:basis-44 lg:basis-64 flex-shrink-0 py-12 pr-4 relative after:w-[1px] after:h-full after:bg-gray-200 after:absolute after:top-0 after:right-0">
      <nav aria-label="Progress">
        <ol role="list" className="overflow-hidden">
          {steps?.map((step, stepIdx) => {
            const isActive = stepIdx === currentStep;
            const stepStatus = getStepStatus(stepIdx);
            const isClickable = allowStepNavigation && stepIdx <= lastCompletedStep;

            return (
              <li
                key={step.name}
                title={step.name}
                className={`relative ${stepIdx !== steps.length - 1 ? "pb-10" : ""
                  } ${isClickable ? "cursor-pointer hover:shadow-lg" : ""
                  }`}
                onClick={() => handleStepClick(stepIdx)}
              >
                {stepStatus === 'completed' ? (
                  <>
                    {stepIdx !== steps.length - 1 ? (
                      <div
                        className="-ml-px absolute top-4 left-5 w-0.5 h-1/2 mt-12 bg-green-400"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div className="relative flex items-center group">
                      <span className="h-10 flex items-center">
                        <span className="relative z-10 w-10 h-10 flex items-center justify-center bg-[#4ade80] text-white rounded-full">
                          {STEP_ICONS_MAP[step.name]}
                        </span>
                      </span>
                      <span className="ml-4 min-w-0 flex flex-col">
                        <span className="text-sm text-slate-400 uppercase">
                          Step {stepIdx + 1}
                        </span>
                        <span className={`lg:text-lg text-lg ${isActive ? "text-slate-900" : "text-slate-400"
                          } mb-1 font-semibold md:text-base`}>
                          {step.name}
                        </span>
                        <span className="text-green-600 text-xs bg-green-50 border border-green-200 px-2 py-1 rounded-md uppercase w-fit leading-5 font-semibold">
                          completed
                        </span>
                      </span>
                    </div>
                  </>
                ) : stepStatus === 'current' ? (
                  <>
                    {stepIdx !== steps.length - 1 ? (
                      <div
                        className="-ml-px absolute top-4 left-5 w-0.5 h-1/2 mt-12 bg-amber-400"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div
                      className="relative flex items-center group"
                      aria-current="step"
                    >
                      <span
                        className="h-10 flex items-center"
                        aria-hidden="true"
                      >
                        <span className="relative z-10 w-10 p-2 h-10 flex items-center justify-center bg-amber-400 text-amber-700 rounded-full">
                           {/* TODO: Set a default icon  */}
                          {STEP_ICONS_MAP[step.name]}
                        </span>
                      </span>
                      <span className="ml-4 min-w-0 flex flex-col">
                        <span className="text-sm text-slate-400 uppercase">
                          Step {stepIdx + 1}
                        </span>
                        <span className={`lg:text-lg ${isActive ? "text-slate-900" : "text-slate-400"
                          } mb-1 font-semibold md:text-base`}>
                          {step.name}
                        </span>
                        <span className="text-amber-700 px-2 py-1 rounded-md bg-amber-50 text-xs uppercase w-fit leading-5 font-semibold border border-amber-200">
                          In Progress
                        </span>
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    {stepIdx !== steps.length - 1 ? (
                      <div
                        className="-ml-px absolute top-4 left-5 w-0.5 h-1/2 mt-12 bg-gray-300"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div className="relative flex items-center group">
                      <span
                        className="h-10 flex items-center"
                        aria-hidden="true"
                      >
                        <span className="relative z-10 w-11 h-11 flex p-2 items-center justify-center bg-white text-slate-400 rounded-full border border-slate-200">
                          {STEP_ICONS_MAP[step.name]}
                        </span>
                      </span>
                      <span className="ml-4 min-w-0 flex flex-col">
                        <span className="text-sm text-slate-400 uppercase">
                          Step {stepIdx + 1}
                        </span>
                        <span className="lg:text-lg whitespace-nowrap lg:whitespace-normal text-base font-normal text-slate-400">
                          {step.name}
                        </span>
                        <span className="text-xs py-[2px] px-2 text-center bg-white border border-slate-400 rounded-md uppercase w-fit leading-5 font-semibold text-slate-400">
                          Waiting
                        </span>
                      </span>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
};
