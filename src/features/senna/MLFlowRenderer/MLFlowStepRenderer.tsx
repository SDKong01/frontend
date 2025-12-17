import React from 'react';
import { useState } from 'react';
import { useMLFlowContext } from '@/contexts/mlFlow/store';
import SelectAnalysisType from '@/features/senna/SelectAnalysisType/components';
import { DatasetList } from '../SelectDataset/components/DatasetList';
import InnerStepper from './InnerStepper';
import SeriesConfiguration from '../SelectDataset/components/DatsetConfiguration';
import TransformData from '../SubsetCreator/components';
import BreakpointsDetection from '../DiagnoseStep/components/Breakpoints';
import OutlierDetection from '../DiagnoseStep/components/Outliers';
import SeasonalityAndTrend from '../DiagnoseStep/components/Seasonality_NEW';
import { DiagnoseData } from '../DiagnoseStep/components/DiagnoseData';
import { ChurnDatasetView } from '../SelectDataset/components/ChurnDatasetView';
import { DiagnoseDataChurn } from '../DiagnoseStep/components/DiagnoseDataChurn';
import { DiagnoseDataChurnDataset } from '../DiagnoseStep/components/DiagnoseDataChurnDataset';
import SelectExogDataset from '../ExogVariablesStep/components/SelectExogDatasets';
import { ImbalanceDetection } from '../DiagnoseStep/components/ImbalanceDetection';
import { FeatureEngineering } from '../DiagnoseStep/components/FeatureEngineering';
import { TrainAndEvaluateModel } from '../DiagnoseStep/components/TrainAndEvaluateModel';
import { ModelVisualization } from '../DiagnoseStep/components/ModelVisualization';
import { ModelSelection } from '../DiagnoseStep/components/ModelSelection';
import { Predict } from '../DiagnoseStep/components/Predict';
import { Scenarios } from '../DiagnoseStep/components/Scenarios';
import CorrelationsDemo from '../ExogVariablesStep/components/CorrelationsDemo';
import ForecastHorizonandModels from '../SelectModelStep/components/ModelParams';

// Conditionally choose DiagnoseDataChurn component based on env variable
const DiagnoseDataChurnComponent = process.env.NEXT_PUBLIC_USE_DATASET_MOCKS === 'true' 
    ? DiagnoseDataChurnDataset 
    : DiagnoseDataChurn;

const STEP_COMPONENTS_MAP: Record<string, React.ComponentType<any>> = {
    'analysis-type': SelectAnalysisType,
    'dataset-selection': DatasetList,
    'dataset-selection-churn': ChurnDatasetView,
    'series-configuration': SeriesConfiguration,
    'transform-data': TransformData,
    'diagnose-data': DiagnoseData,
    'diagnose-data-churn': DiagnoseDataChurn,
    'diagnose-data-imbalance': ImbalanceDetection,  
    'adjust-break-points': BreakpointsDetection,
    'adjust-outliers': OutlierDetection,
    'seasonality-and-trends': SeasonalityAndTrend,
    'exog-dataset-selection': SelectExogDataset,
    'feature-engineering': FeatureEngineering,
    'train-and-evaluate-model': TrainAndEvaluateModel,
    'model-visualization': ModelVisualization,
    'model-selection': ModelSelection,
    'predict': Predict,
    'scenarios': Scenarios,
    'exog-correlations': CorrelationsDemo,
    'model-parameters': ForecastHorizonandModels,
};

interface MLFlowStepRendererProps {
    children?: React.ReactNode;
}

export const MLFlowStepRenderer: React.FC<MLFlowStepRendererProps> = ({ children }) => {
    const { state } = useMLFlowContext();
    const [headerRight, setHeaderRight] = useState<React.ReactNode | null>(null);
    const { steps, step: currentStepIndex, innerStep } = state;

    const currentStep = steps[currentStepIndex];

    if (!currentStep || !currentStep.substeps) {
        return <>{children}</>;
    }

    const currentSubstep = currentStep.substeps[innerStep];

    const StepComponent = STEP_COMPONENTS_MAP[currentSubstep.componentKey];

    if (!StepComponent) {
        console.warn(`No component found for step key: ${currentSubstep.componentKey}`);
        return <>{children}</>;
    }

    return (
        <div className="">
            <div>
                {/* {!!badgeTitle && currentStep >= 1 && currentStep !== steps?.length - 1 && <div className="rounded-full bg-color-foundationBlue py-2 px-4 inline-block mb-6 max-w-max">
            <span className="font-nunito font-semibold text-color-primary">{badgeTitle}</span>
          </div>} */}
                <div className="flex items-center justify-between mb-4">
                    <p className="text-slate-900 text-5xl 2xl:text-5xl lg:text-4xl md:text-4xl sm:text-3xl font-bold font-nunito mb-0">
                        {currentStep.name}
                    </p>
                    {headerRight}
                </div>
                <h3 className="w-full md:w-4/5 text-lg xl:text-xl sm:text-base text-slate-400 font-nunito font-bold max-w-[887px] mb-12">
                    {currentStep.description}
                </h3>
            </div>
            {currentStep.substeps && currentStep.substeps.length > 1 && <InnerStepper />}
            <StepComponent setHeaderRight={setHeaderRight} />
        </div>
    );
};
