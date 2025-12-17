"use client";

import React, { useState } from "react";
import { TransformationEditor } from "../../shared/TransformationEditor";
import { TablesPreview } from "../../shared/TablesPreview";
import { ResultsViewer } from "../../shared/ResultsViewer";
import { useMutation, useQuery } from "@tanstack/react-query";
import { modelService } from "@/services/kimball/model";
import { toast } from "@/hooks/use-toast";
import { useWizard } from "@/contexts/kimball/KimballContext";

export function Stage4GeneratePage() {
  const { pipelineId, stage4Transformations, setStage4Transformations, markStepComplete, goToStep } = useWizard();
  const [executionResults, setExecutionResults] = useState<any>(null);

  const { data: existingTransformations } = useQuery({
    queryKey: ["stage4-transformations", pipelineId],
    queryFn: () => modelService.getStage4Transformations(pipelineId!),
    enabled: !!pipelineId,
  });

  const generateMutation = useMutation({
    mutationFn: () => modelService.generateStage4(pipelineId!),
    onSuccess: data => {
      if (data.transformations && data.transformations.length > 0) {
      }
      setStage4Transformations(data.transformations || []);
      toast({
        title: "Success",
        description: `Stage4 transformations generated! Generated ${data.transformations?.length || 0} K-Table transformations`,
      });
    },
  });

  const transformations = stage4Transformations.length > 0 ? stage4Transformations : existingTransformations?.transformations || [];

  const executeMutation = useMutation({
    mutationFn: async (transformations: any[]) => {
      await modelService.saveStage4Transformations(pipelineId!, { transformations });
      const result = await modelService.executeStage4(pipelineId!);
      return result;
    },
    onSuccess: result => {
      setExecutionResults(result);
      markStepComplete("model-stage4"); // ← FIXED to match sidebar ID
      toast({
        title: "Success",
        description: "Stage4 transformations executed! K-Tables created. Moving to Deploy phase...",
      });
      setTimeout(() => goToStep("deploy", "configure"), 2000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to execute Stage4. ${error instanceof Error ? error.message : "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });

  // Get Gold tables from ACTUAL Stage3 execution results (NO HARDCODED DATA)
  const getGoldTables = () => {
    const executionKey = `kimball_wizard_v4_execution_stage3_${pipelineId}`;
    const executionData = localStorage.getItem(executionKey);

    if (executionData) {
      const execution = JSON.parse(executionData);
      return execution.table_details || [];
    }

    console.warn("[Stage4] No Stage3 execution - showing empty tables");
    return [];
  };

  const goldTables = getGoldTables();

  return (
    <div className="space-y-6">
      {/* Show source tables from Gold */}
      <TablesPreview
        title="Source Tables (Gold Dimensional Model)"
        description="Facts and Dimensions following KIMBALL methodology - ready for K-Table denormalization"
        tables={goldTables}
        sourceStage="Gold Layer"
        targetStage="Gold K-Tables"
        color="green"
      />

      {/* Transformation Editor */}
    <TransformationEditor
      stageName="Stage4"
        stageDescription="K-Table Generation: Gold Facts/Dims → Denormalized One Big Table (OBT) for high-performance analytics"
      transformations={transformations}
      onGenerate={() => generateMutation.mutate()}
      onSave={data => executeMutation.mutate(data)}
      isGenerating={generateMutation.isPending}
      isSaving={executeMutation.isPending}
      executeMode={true}
    />

      {/* Show execution results */}
      {executionResults && executeMutation.isSuccess && (
        <ResultsViewer results={executionResults} stageName="Stage4" successMessage="K-Tables (Stage4) created successfully - One Big Table ready for deployment and analytics" />
      )}
    </div>
  );
}
