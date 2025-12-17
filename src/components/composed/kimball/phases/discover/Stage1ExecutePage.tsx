"use client";

import React from "react";
import { useMutation } from "@tanstack/react-query";
import { discoverService } from "@/services/kimball/discover";
import { ExecutionPage } from "../../shared/ExecutionPage";
import { toast } from "@/hooks/use-toast";
import { useWizard } from "@/contexts/kimball/KimballContext";

export function Stage1ExecutePage() {
  const { pipelineId, markStepComplete, goToStep } = useWizard();

  const executeMutation = useMutation({
    mutationFn: () => discoverService.executeStage1(pipelineId!),
    onSuccess: data => {
     
      markStepComplete("discover-stage1-exec");
      toast({
        title: "Success",
        description: `Stage1 executed successfully! Created ${data?.table_details?.length || 0} Silver tables with ${data?.total_records_processed || 0} rows`,
      });
      setTimeout(() => goToStep("discover", "stage2"), 3000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to execute Stage1. ${error?.message || "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });

  return (
    <ExecutionPage
      title="Execute Stage1 Transformations"
      description="Execute the generated Stage1 transformations to create Silver layer (typed data)"
      stageName="Stage1"
      stageDescription="Execute all Stage1 transformations to create Silver layer with typed columns and intelligent data casting"
      isExecuting={executeMutation.isPending}
      isSuccess={executeMutation.isSuccess}
      successMessage="Silver layer (Stage1) has been created successfully. Typed columns with proper data casting applied."
      onExecute={() => executeMutation.mutate()}
      disabled={!pipelineId}
      infoColor="blue"
      executionResults={executeMutation.data}
    />
  );
}
