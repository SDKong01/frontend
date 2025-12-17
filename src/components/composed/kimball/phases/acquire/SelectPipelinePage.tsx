"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, CheckCircle } from "lucide-react";
import { pipelineService } from "@/services/kimball/pipeline";
import { demoService } from "@/services/kimball/demo";
import { restoreWizardState } from "@/hooks/kimball/useWizardPersistence";
import { useWizard } from "@/contexts/kimball/KimballContext";
import { pipelineManager, type Pipeline } from "@/lib/pipelineManager";
import { toast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";

export function SelectPipelinePage() {
  const wizard = useWizard();
  const { setPipelineId, setPipelineName, goToStep, markStepComplete } = wizard;
  const [selectedPipeline, setSelectedPipeline] = useState<string>("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);

  const loadPipelines = async () => {
    try {
      const serverPipelines = await pipelineService.getPipelines();

      // Map to pipelineManager Pipeline format
      const mapped = serverPipelines.map(p => ({
        id: p.id,
        name: p.name,
        description: p.description,
        status: (p as any).deploy_config?.last_execution_status === "EDITING" ? "draft" : "configured",
        created_at: p.created_at,
        updated_at: p.modified_at,
        enabled: (p as any).deploy_config?.enabled || false,
        data_sources: [],
        tables_count: 0,
        transformations_count: 0,
        schedule_type: (p as any).deploy_config?.schedule_type || "manual",
        cron_expression: (p as any).deploy_config?.cron_expression || "",
      })) as Pipeline[];

      setPipelines(mapped);
    } catch (error) {
      console.error("[SelectPipeline] ❌ Failed to load from server, using localStorage:", error);
      const loadedPipelines = pipelineManager.getAll();
      setPipelines(loadedPipelines);
    }
  };

  // Load pipelines from server on mount
  useEffect(() => {
    void loadPipelines();
  }, []);

  // Create new pipeline mutation - saves to SERVER
  const createPipelineMutation = useMutation({
    mutationFn: async () => {

      try {
        // Call backend to initialize pipeline - CREATES ONLY ONE PIPELINE ON SERVER
        const result = await demoService.initializePipeline();
        // Map backend response to frontend Pipeline interface
        // DO NOT create in localStorage - use ONLY backend data
        const createdPipeline: Pipeline = {
          id: result.pipeline_id.toString(),
          name: result.pipeline_name || `Pipeline ${new Date().toLocaleDateString()}`,
          description: "Created via Pipeline Studio",
          status: "draft" as const,
          created_at: result.timestamp || new Date().toISOString(),
          updated_at: result.timestamp || new Date().toISOString(),
          enabled: false,
          data_sources: [],
          tables_count: 0,
          transformations_count: 0,
          schedule_type: "manual",
          cron_expression: "",
        };
        return createdPipeline;
      } catch (error) {
        console.error("[SelectPipeline] ⚠️ Backend failed, creating locally ONLY:", error);
        toast({
          title: "Warning",
          description: "Backend unavailable, using local mode. Pipeline will be saved locally",
        });

        // Fallback: Create in localStorage ONLY (backend unavailable)
        const localPipeline = pipelineManager.create({
          name: `Pipeline ${new Date().toLocaleDateString()}`,
          description: "Created via Pipeline Studio",
          status: "draft",
        });
        return localPipeline;
      }
    },
    onSuccess: data => {
      setPipelines(prev => [...prev, data]);
      setPipelineId(data.id);
      setPipelineName(data.name);
      markStepComplete("acquire-select");

      toast({
        title: "Success",
        description: `Pipeline created! Pipeline ID: ${data.id}`,
      });

      setTimeout(() => {
        goToStep("acquire", "data-contracts");
      }, 500);
    },
  });

  const handleSelectExisting = () => {
    if (!selectedPipeline) return;

    const pipeline = pipelines.find(p => p.id === selectedPipeline);
    if (pipeline) {
      // Restore saved wizard state if available
      const savedState = restoreWizardState(pipeline.id);
      if (savedState) {
        // Restore all wizard data
        wizard.setDiscoveryResults(savedState.discoveryResults || []);
        wizard.setStage1Transformations(savedState.stage1Transformations || []);
        wizard.setStage2Transformations(savedState.stage2Transformations || []);
        wizard.setERDData(savedState.erdData);
        wizard.setHierarchies(savedState.hierarchies || []);
        wizard.setRecommendations(savedState.recommendations || []);
        wizard.setStage3Transformations(savedState.stage3Transformations || []);
        wizard.setStage4Transformations(savedState.stage4Transformations || []);
        wizard.setDeployConfig(savedState.deployConfig);

        // Restore completed steps
        if (savedState.completedSteps) {
          savedState.completedSteps.forEach((step: string) => {
            wizard.markStepComplete(step);
          });
        }
      }

      setPipelineId(pipeline.id);
      setPipelineName(pipeline.name);
      setShowSuccess(true);
      markStepComplete("acquire-select");

      setTimeout(() => {
        goToStep("acquire", "data-contracts");
      }, 1000);
    }
  };

  const handleCreateNew = () => {
    createPipelineMutation.mutate();
  };

  return (
    <div className="space-y-8">
      {/* Action Cards - 8px grid aligned */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Create New Pipeline */}
        <Card className="hover:shadow-lg transition-all hover:border-blue-400 border-2">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Plus className="w-5 h-5 text-blue-700" />
              </div>
              <div>
                <CardTitle className="text-base">Create New Pipeline</CardTitle>
                <CardDescription className="text-xs mt-1">Start a fresh pipeline from scratch</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Button onClick={handleCreateNew} className="w-full h-11 cursor-pointer" disabled={createPipelineMutation.isPending}>
              {createPipelineMutation.isPending ? "Creating..." : "Create New Pipeline"}
            </Button>
          </CardContent>
        </Card>

        {/* Edit Existing Pipeline */}
        <Card className="hover:shadow-lg transition-all hover:border-green-400 border-2">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Edit className="w-5 h-5 text-green-700" />
              </div>
              <div>
                <CardTitle className="text-base">Edit Existing Pipeline</CardTitle>
                <CardDescription className="text-xs mt-1">Continue working on a saved pipeline</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Button onClick={handleSelectExisting} className="w-full h-11 cursor-pointer" variant="outline" disabled={!selectedPipeline}>
              Select Pipeline
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Select Existing Pipeline - Enterprise Design */}
      {pipelines && pipelines.length > 0 && (
        <Card className="border-2">
          <CardHeader className="pb-4 border-b bg-gray-50">
            <CardTitle className="text-lg">Select Existing Pipeline</CardTitle>
            <CardDescription className="text-xs">Choose from your saved pipelines ({pipelines.length} available)</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">Pipeline:</label>
              <Select value={selectedPipeline} onValueChange={setSelectedPipeline}>
                <SelectTrigger className="w-full h-11">
                  <SelectValue placeholder="-- Select a pipeline --" />
                </SelectTrigger>
                <SelectContent>
                  {pipelines.map((pipeline: any) => (
                    <SelectItem key={pipeline.id} value={pipeline.id} className="font-mono">
                      {pipeline.name || "Untitled"} <span className="text-gray-500">(ID: {pipeline.id})</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Success Message */}
            {showSuccess && selectedPipeline && (
              <div className="flex items-center gap-3 p-4 bg-green-50 border-2 border-green-300 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-700 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-green-900">Pipeline Selected</p>
                  <p className="text-green-700 text-xs mt-0.5">
                    Pipeline ID <span className="font-mono font-bold">{selectedPipeline}</span> will be used throughout the wizard.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {pipelines.length === 0 && !createPipelineMutation.isPending && (
        <Card className="bg-gray-50 border-2 border-dashed">
          <CardContent className="pt-6 text-center py-12">
            <Plus className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">No pipelines yet</p>
            <p className="text-sm text-gray-500 mt-1">Create your first pipeline to get started</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}