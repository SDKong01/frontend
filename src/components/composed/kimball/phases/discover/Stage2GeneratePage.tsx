"use client";

import React, { useState } from "react";
import { TransformationEditor } from "../../shared/TransformationEditor";
import { TablesPreview } from "../../shared/TablesPreview";
import { ResultsViewer } from "../../shared/ResultsViewer";
import { useMutation, useQuery } from "@tanstack/react-query";
import { discoverService } from "@/services/kimball/discover";
import { toast } from "@/hooks/use-toast";
import { useWizard } from "@/contexts/kimball/KimballContext";

export function Stage2GeneratePage() {
  const { pipelineId, stage2Transformations, setStage2Transformations, markStepComplete, goToStep } = useWizard();
  const [executionResults, setExecutionResults] = useState<any>(null);

  const { data: existingTransformations } = useQuery({
    queryKey: ["stage2-transformations", pipelineId],
    queryFn: () => discoverService.getStage2Transformations(pipelineId!),
    enabled: !!pipelineId,
  });

  const generateMutation = useMutation({
    mutationFn: () => discoverService.generateStage2(pipelineId!),
    onSuccess: data => {
      setStage2Transformations(data.transformations || []);
      toast({
        title: "Success",
        description: `Stage2 transformations generated! Generated ${data.transformations?.length || 0} transformations`,
      });
    },
  });

  const executeMutation = useMutation({
    mutationFn: async (transformations: any[]) => {
      await discoverService.saveStage2Transformations(pipelineId!, { transformations });
      const result = await discoverService.executeStage2(pipelineId!);
      return result;
    },
    onSuccess: result => {
      setExecutionResults(result);
      markStepComplete("discover-stage2");
      toast({
        title: "Success",
        description: "Stage2 transformations executed! Silver CDC layer created. Moving to Model phase...",
      });
      setTimeout(() => goToStep("model", "erd"), 2000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to execute Stage2. ${error instanceof Error ? error.message : "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });

  const transformations = stage2Transformations.length > 0 ? stage2Transformations : existingTransformations?.transformations || [];

  // Get Silver Stage1 tables from ACTUAL Stage1 execution results (NO HARDCODED DATA)
  const getSilverStage1Tables = () => {
    const executionKey = `kimball_wizard_v4_execution_stage1_${pipelineId}`;
    const executionData = localStorage.getItem(executionKey);
    
    if (executionData) {
      const execution = JSON.parse(executionData);
      return execution.table_details || [];
    }
    
    console.warn("[Stage2] No Stage1 execution - showing empty tables");
    return [];
  };

  const silverStage1Tables = getSilverStage1Tables();

  return (
    <div className="space-y-6">
      {/* Show source tables from Silver Stage1 */}
      <TablesPreview
        title="Source Tables (Silver Stage 1)"
        description="Typed data tables with intelligent data types - ready for CDC transformations"
        tables={silverStage1Tables}
        sourceStage="Silver Stage 1"
        targetStage="Silver Stage 2"
        color="purple"
      />

      {/* Transformation Editor */}
    <TransformationEditor
      stageName="Stage2"
        stageDescription="CDC + Joins: Silver Stage1 → Silver Stage2 with Change Data Capture and table consolidation"
      transformations={transformations}
      onGenerate={() => generateMutation.mutate()}
      onSave={data => executeMutation.mutate(data)}
      isGenerating={generateMutation.isPending}
      isSaving={executeMutation.isPending}
      executeMode={true}
    />

      {/* Show execution results */}
      {executionResults && executeMutation.isSuccess && (
        <ResultsViewer
          results={executionResults as any}
          stageName="Stage2"
          successMessage="Silver layer (Stage2) with CDC created successfully - ready for dimensional modeling"
        />
      )}
    </div>
  );
}
