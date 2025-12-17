"use client";

import React from "react";
import { useWizard } from "@/contexts/kimball/KimballContext";
import { useMutation } from "@tanstack/react-query";
import { discoverService } from "@/services/kimball/discover";
import { ExecutionPage } from "../../shared/ExecutionPage";
import { toast } from "@/hooks/use-toast";

export function Stage2ExecutePage() {
  const { pipelineId, markStepComplete, goToStep } = useWizard();

  const executeMutation = useMutation({
    mutationFn: () => discoverService.executeStage2(pipelineId!),
    onSuccess: response => {
    

      // Verify data was saved for Recommendations
      const verifyKey = `kimball_wizard_v4_execution_stage2_${pipelineId}`;
      const saved = localStorage.getItem(verifyKey);
      
      if (saved) {
        const parsed = JSON.parse(saved);
      }

      markStepComplete("discover-stage2-exec");
      toast({
        title: "Success",
        description: "Stage2 executed successfully! Silver CDC layer created. Moving to Model phase...",
      });
      setTimeout(() => goToStep("model", "erd"), 3000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to execute Stage2. ${error?.message || "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });

  return (
    <ExecutionPage
      title="Execute Stage2 Transformations"
      description="Execute the generated Stage2 transformations to create Silver layer (CDC-enabled)"
      stageName="Stage2"
      stageDescription="Execute all Stage2 transformations to create Silver layer with Change Data Capture (CDC) capabilities"
      isExecuting={executeMutation.isPending}
      isSuccess={executeMutation.isSuccess}
      successMessage="Silver layer (Stage2) with CDC has been created successfully. Tables are now ready for dimensional modeling."
      onExecute={() => executeMutation.mutate()}
      disabled={!pipelineId}
      infoColor="purple"
      executionResults={executeMutation.data}
    />
  );
}
