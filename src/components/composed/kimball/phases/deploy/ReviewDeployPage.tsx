"use client";

/**
 * Step 2: Review & Deploy
 * Review pipeline configuration and deploy to metadata
 */

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useWizard } from "@/contexts/kimball/KimballContext";
import { pipelineManager } from "@/lib/pipelineManager";
import { deployService } from "@/services/kimball/deploy";
import { useMutation } from "@tanstack/react-query";
import { Info, Rocket } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { ResultsCard } from "../../shared/PageLayout";

export function ReviewDeployPage() {
  const { pipelineId, deployConfig, markStepComplete, goToStep } = useWizard();

  const deployMutation = useMutation({
    mutationFn: async () => {
      // Save to backend (localStorage)
      const result = await deployService.deployPipeline(pipelineId!, deployConfig);

      // Update pipeline registry
      pipelineManager.markDeployed(pipelineId!, deployConfig);

      return result;
    },
    onSuccess: () => {
      markStepComplete("deploy-review");
      toast({
        title: "Success",
        description: "Pipeline Deployed Successfully! Pipeline configuration saved to metadata. Proceeding to execution...",
      });
      setTimeout(() => goToStep("deploy", "execute"), 1500);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to deploy pipeline. ${error?.message || "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });

  if (!deployConfig) {
    return (
      <div className="space-y-6">
        <Card className="bg-red-50 border-2 border-red-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Info className="w-6 h-6 text-red-600" />
              <div>
                <h3 className="font-semibold text-red-900">Configuration Required</h3>
                <p className="text-sm text-red-700 mt-1">Please complete the Configure Pipeline step first</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <ResultsCard title="Pipeline Configuration" subtitle={`Pipeline ID: ${pipelineId}`}>
        <div className="space-y-4">
          {/* Configuration Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Pipeline Name</p>
              <p className="font-semibold text-gray-900">{deployConfig.name}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Pipeline ID</p>
              <p className="font-mono font-semibold text-gray-900">{pipelineId}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Schedule Type</p>
              <p className="font-medium text-gray-900 capitalize">{deployConfig.schedule_type}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Status</p>
              <p className={`font-semibold ${deployConfig.enabled ? "text-green-700" : "text-gray-500"}`}>{deployConfig.enabled ? "Enabled" : "Disabled"}</p>
            </div>
          </div>

          {/* Description */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">Description</p>
            <p className="text-sm text-gray-900">{deployConfig.description}</p>
          </div>

          {/* Cron Expression */}
          {deployConfig.schedule_type === "time_based" && deployConfig.cron_expression && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-600 mb-1">Cron Expression</p>
              <p className="font-mono font-semibold text-blue-900">{deployConfig.cron_expression}</p>
            </div>
          )}
        </div>
      </ResultsCard>

      {/* Deploy Button */}
      <div className="flex items-center justify-between">
        <Button variant="outline" className="h-12" onClick={() => goToStep("deploy", "configure")}>
          Go Back to Edit
        </Button>
        <Button size="lg" className="h-12 px-8" onClick={() => deployMutation.mutate()} disabled={deployMutation.isPending}>
          <Rocket className="w-5 h-5 mr-2" />
          {deployMutation.isPending ? "Deploying..." : "Deploy Pipeline"}
        </Button>
      </div>
    </div>
  );
}
