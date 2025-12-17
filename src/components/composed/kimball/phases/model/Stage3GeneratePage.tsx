"use client";

import React, { useState } from "react";
import { TransformationEditor } from "../../shared/TransformationEditor";
import { TablesPreview } from "../../shared/TablesPreview";
import { ResultsViewer } from "../../shared/ResultsViewer";
import { useMutation, useQuery } from "@tanstack/react-query";
import { modelService } from "@/services/kimball/model";
import { toast } from "@/hooks/use-toast";
import { useWizard } from "@/contexts/kimball/KimballContext";

export function Stage3GeneratePage() {
  const { pipelineId, stage3Transformations, setStage3Transformations, markStepComplete, goToStep } = useWizard();
  const [executionResults, setExecutionResults] = useState<any>(null);
  
  const { data: existingTransformations } = useQuery({
    queryKey: ["stage3-transformations", pipelineId],
    queryFn: () => modelService.getStage3Transformations(pipelineId!),
    enabled: !!pipelineId,
  });
  
  const generateMutation = useMutation({
    mutationFn: () => modelService.generateStage3(pipelineId!),
    onSuccess: (data) => {
      if (data.transformations && data.transformations.length > 0) {
      }
      setStage3Transformations(data.transformations || []);
      toast({
        title: "Success",
        description: `Stage3 transformations generated! Generated ${data.transformations?.length || 0} transformations`,
      });
    },
  });
  
  const executeMutation = useMutation({
    mutationFn: async (transformations: any[]) => {
      await modelService.saveStage3Transformations(pipelineId!, { transformations });
      const result = await modelService.executeStage3(pipelineId!);
      return result;
    },
    onSuccess: result => {
      setExecutionResults(result);
      markStepComplete("model-stage3"); // ← FIXED to match sidebar ID
      toast({
        title: "Success",
        description: "Stage3 transformations executed! Gold dimensional model created. Moving to Stage4...",
      });
      setTimeout(() => goToStep("model", "stage4-generate"), 2000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to execute Stage3. ${error instanceof Error ? error.message : "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });
  
  const transformations = stage3Transformations.length > 0 
    ? stage3Transformations 
    : existingTransformations?.transformations || [];

  // Get Silver Stage2 tables from ACTUAL Stage2 execution results (NO HARDCODED DATA)
  const getSilverStage2Tables = () => {
    const executionKey = `kimball_wizard_v4_execution_stage2_${pipelineId}`;
    const executionData = localStorage.getItem(executionKey);
    
    if (executionData) {
      const execution = JSON.parse(executionData);
      return execution.table_details || [];
    }
    
    return [];
  };

  const silverStage2Tables = getSilverStage2Tables();
  
  return (
    <div className="space-y-6">
      {/* Show source tables from Silver Stage2 */}
      <TablesPreview
        title="Source Tables (Silver Stage 2)"
        description="CDC-enabled tables ready for dimensional modeling - fully typed and consolidated"
        tables={silverStage2Tables}
        sourceStage="Silver Stage 2"
        targetStage="Gold Layer"
        color="orange"
      />

      {/* Transformation Editor */}
    <TransformationEditor
      stageName="Stage3"
      stageDescription="Dimensional Modeling: Silver Stage2 → Gold with Facts and Dimensions (KIMBALL methodology)"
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
          stageName="Stage3"
          successMessage="Gold dimensional model (Stage3) created successfully - Facts and Dimensions ready for analytics"
        />
      )}
    </div>
  );
}

