"use client";

import React from "react";
import { useWizard } from "@/contexts/kimball/KimballContext";
import { useMutation } from "@tanstack/react-query";
import { modelService } from "@/services/kimball/model";
import { ExecutionPage } from "../../shared/ExecutionPage";
import { toast } from "@/hooks/use-toast";

export function Stage4ExecutePage() {
  const { pipelineId, markStepComplete, goToStep } = useWizard();
  
  const executeMutation = useMutation({
    mutationFn: () => modelService.executeStage4(pipelineId!),
    onSuccess: () => {
      markStepComplete("model-stage4-exec");
      toast({
        title: "Success",
        description: "Stage4 executed successfully! K-Tables created. Ready to deploy pipeline!",
      });
      setTimeout(() => goToStep("deploy", "configure"), 3000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to execute Stage4. ${error?.message || "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });
  
  return (
    <ExecutionPage
      title="Execute Stage4 Transformations"
      description="Execute the generated Stage4 transformations to create K-Tables (denormalized for query performance)"
      stageName="Stage4"
      stageDescription="Execute all Stage4 transformations to create denormalized K-Tables optimized for high-performance analytics"
      isExecuting={executeMutation.isPending}
      isSuccess={executeMutation.isSuccess}
      successMessage="K-Tables (Stage4) have been created successfully. One Big Table (OBT) denormalization complete. Ready to deploy pipeline!"
      onExecute={() => executeMutation.mutate()}
      disabled={!pipelineId}
      infoColor="green"
      executionResults={executeMutation.data}
    />
  );
}

