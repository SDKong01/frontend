import React, { useState, useEffect, useMemo, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import { updatePipelineService, deployPipelineService } from "@/services/kimball_legacy/pipeline";
import { useToast } from "@/hooks";
import { usePipelineContext } from "@/contexts/dataPipeline";
import StepProvider from "@/components/layouts/FooterNextBackButtons";
import { SquarePlusIcon } from "lucide-react";
import LoadingCircle from "@/components/ui/LoadingCircle";
import { PipelineStep } from "@/types/dataPipeline";
import CodeBox from "./CodeBox";


interface iCodeStep {
    id: string;
    step_id: string;
    script: string;
}

const CustomCode: React.FC = () => {
    const { state, updatePipeline } = usePipelineContext();
    const { pipeline } = state;
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const { toast } = useToast();

    const [editableSteps, setEditableSteps] = useState<iCodeStep[]>([]);

    const customCodeSteps = useMemo(() => {
        return (pipeline?.steps as PipelineStep[] | undefined)?.filter((step: PipelineStep) => step.type === "acquire:custom_python") || [];
    }, [pipeline]);

    useEffect(() => {
        const initialSteps: iCodeStep[] = customCodeSteps.map((step: PipelineStep) => ({
            id: String(step.id),
            step_id: step.params?.step_id || "",
            script: step.params?.script || ""
        }));
        setEditableSteps(initialSteps);
    }, [customCodeSteps]);

    const handleCodeChange = useCallback((stepId: string, newStepId: string, newScript: string) => {
        setEditableSteps(prevSteps =>
            prevSteps.map(step =>
                step.id === stepId
                    ? { ...step, step_id: newStepId, script: newScript }
                    : step
            )
        );
    }, []);

    const handleAddStep = () => {
        const newStep: iCodeStep = {
            id: uuidv4(),
            step_id: `custom_step_${editableSteps.length + 1}`,
            script: "# Write your Python code here\n"
        };
        setEditableSteps(prevSteps => [...prevSteps, newStep]);
    };

    const handleRemoveStep = useCallback((stepId: string) => {
        setEditableSteps(prevSteps => prevSteps.filter(step => step.id !== stepId));
    }, []);

    const handleNextStep = async () => {
        if (!pipeline?.id) {
            toast({ title: "Error: No pipeline found", type: "error" });
            return;
        }

        setIsLoading(true);

        try {
            const newCustomCodeSteps: PipelineStep[] = editableSteps.map((step, index) => ({
                id: Number(step.id),
                type: "acquire:custom_python",
                params: {
                    step_id: step.step_id,
                    script: step.script
                },
                order: index
            }));

            const otherSteps = (pipeline?.steps as PipelineStep[] | undefined)?.filter((step: PipelineStep) =>
                step.type !== "acquire:custom_python"
            ) || [];

            const allSteps = newCustomCodeSteps;

            const updatedPipeline = await updatePipelineService(pipeline.id, {
                steps: allSteps
            }, true);

            updatePipeline(updatedPipeline);
            deployPipelineService(pipeline.id);
            // dispatch({ type: "NEXT_BUTTON" });

            toast({ title: "Custom code steps updated successfully!", type: "success" });

        } catch (error) {
            console.error("Error updating pipeline:", error);
            toast({ title: "Error updating custom code steps", type: "error" });
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col mt-10 justify-center items-center h-full">
                <LoadingCircle color="#4ade80" />
                <p className="mt-2 font-semibold text-4xl font-nunito">Updating pipeline...</p>
            </div>
        );
    }

    return (
        <>
            <div className="mb-6 mt-10">
                <h2 className="text-2xl font-bold mb-4">Custom Python Code</h2>
                <p className="text-gray-600">Add and edit your custom Python scripts for data processing.</p>
            </div>

            {editableSteps.length > 0 ? (
                editableSteps.map((step) => (
                    <CodeBox
                        key={step.id}
                        stepId={step.id}
                        step_id={step.step_id}
                        script={step.script}
                        onCodeChange={handleCodeChange}
                        onRemove={handleRemoveStep}
                        showRemove={editableSteps.length > 1}
                    />
                ))
            ) : (
                <div className="text-center py-8 text-gray-500">
                    No custom code steps yet. Click "Add Step" to create your first one.
                </div>
            )}

            <button
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center gap-2"
                onClick={handleAddStep}
            >
                <SquarePlusIcon size={16} />
                Add Step
            </button>

            <StepProvider onClickNext={handleNextStep} onClickBack={() => { }} />
        </>
    );
};

export default CustomCode;