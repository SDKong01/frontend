"use client";
import React, { useMemo, useLayoutEffect } from "react";
import { useParams } from "next/navigation";
import { usePipelineContext } from "@/contexts/dataPipeline";
import Acquire from "@/features/kimball_legacy/acquire/components";
import { fetchPipeline } from "@/services/kimball_legacy/pipeline";
import { Discovery } from "@/features/kimball_legacy/discovery/components";
import { Modelling } from "@/features/kimball_legacy/modelling/components";
import { LoadGold } from "@/features/kimball_legacy/loading/components";
import CustomCode from "@/features/kimball_legacy/customCode/components";

const PipelineContent = () => {
    const { state, updatePipeline, updateStep } = usePipelineContext();
    const { pipeline, step } = state;
    const { id } = useParams();
    const pipelineId = Array.isArray(id) ? id[0] : id;

    useLayoutEffect(() => {
        const updatePipelineData = async () => {
            if (typeof pipelineId === "string" && pipelineId.length > 0) {
                await fetchPipeline(pipelineId).then((fetchedPipeline) => {
                    updatePipeline(fetchedPipeline);
                });
            }
        };

        updatePipelineData();
        updateStep(1);
    }, [pipelineId, id, updatePipeline, pipeline.id, updateStep]);

    const dynamicComponent = useMemo(() => {
        const hasCustomPythonAcquire = pipeline.steps?.some(
            (step: any) => step.type === "acquire:custom_python"
        );

        if (hasCustomPythonAcquire) {
            return <CustomCode />;
        }

        switch (step) {
            case 0:
                return <Acquire />;
            case 1:
                return <Discovery />;
            case 2:
                return <Modelling />;
            case 3:
                return <LoadGold />;
            default:
                return <div>Unknown Step</div>;
        }
    }, [step, pipeline]);

    return (
        <>
            {pipeline && pipeline.steps.length > 0 && dynamicComponent}
        </>
    );
};

export default PipelineContent;
