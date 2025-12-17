"use client";

import React from "react";
import { useWizard } from "@/contexts/kimball/KimballContext";
import { useMutation } from "@tanstack/react-query";
import { modelService } from "@/services/kimball/model";
import { ExecutionPage } from "../../shared/ExecutionPage";
import { toast } from "@/hooks/use-toast";

export function Stage3ExecutePage() {
  const { pipelineId, markStepComplete, goToStep } = useWizard();
  
  const executeMutation = useMutation({
    mutationFn: () => modelService.executeStage3(pipelineId!),
    onSuccess: () => {
      markStepComplete("model-stage3-exec");
      toast({
        title: "Success",
        description: "Stage3 executed successfully! Gold dimensional model created. Moving to Stage4...",
      });
      setTimeout(() => goToStep("model", "stage4-generate"), 3000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to execute Stage3. ${error?.message || "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });
  
  return (
    <ExecutionPage
      title="Execute Stage3 Transformations"
      description="Execute the generated Stage3 transformations to create Gold dimensional model"
      stageName="Stage3"
      stageDescription="Execute all Stage3 transformations to create Gold layer with Facts and Dimensions following KIMBALL methodology"
      isExecuting={executeMutation.isPending}
      isSuccess={executeMutation.isSuccess}
      successMessage="Gold dimensional model (Stage3) has been created successfully. Fact and dimension tables are ready for analytics."
      onExecute={() => executeMutation.mutate()}
      disabled={!pipelineId}
      infoColor="orange"
      executionResults={executeMutation.data}
    />
  );
}

