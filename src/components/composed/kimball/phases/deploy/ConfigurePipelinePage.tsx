"use client";

/**
 * Step 1: Configure Pipeline
 * Form to configure pipeline settings (name, description, schedule)
 */

import React, { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Clock, AlertCircle, CheckCircle, Settings, Sparkles, RefreshCw } from "lucide-react";
import { cronHelper } from "@/utilities/cronHelper";
import { deployService } from "@/services/kimball/deploy";
import { PageLayout, InfoBanner, ActionCard } from "../../shared/PageLayout";
import { toast } from "@/hooks/use-toast";
import { useWizard } from "@/contexts/kimball/KimballContext";

export function ConfigurePipelinePage() {
  const { pipelineId, pipelineName, recommendations, setDeployConfig, markStepComplete, goToStep, setPipelineName } = useWizard();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [scheduleType, setScheduleType] = useState<"manual" | "time_based" | "event_based">("manual"); // Changed: Backend expects time_based/event_based/manual
  const [cronExpression, setCronExpression] = useState("0 0 * * 1");
  const [enabled, setEnabled] = useState(true);
  const [cronError, setCronError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Auto-generate pipeline name and description on mount using AI
  React.useEffect(() => {
    if (!name && pipelineId) {
      generatePipelineDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pipelineId]);

  const generatePipelineDetails = () => {
    setIsGenerating(true);

    try {
      // Get Gold tables from Stage 3 execution
      const stage3Key = `kimball_wizard_v4_execution_stage3_${pipelineId}`;
      const stage3Data = localStorage.getItem(stage3Key);

      let goldTables: string[] = [];

      if (stage3Data) {
        const stage3 = JSON.parse(stage3Data);
        goldTables = stage3.table_details?.map((t: any) => t.name) || [];
      }

      // Get recommendations to understand table types
      const factTables = recommendations.filter((r: any) => r.table_type === "fact");
      const dimensionTables = recommendations.filter((r: any) => r.table_type === "dimension");

      // Generate AI-powered name and description
      const generatedName = generatePipelineName(factTables, dimensionTables, goldTables);
      const generatedDescription = generatePipelineDescription(factTables, dimensionTables, goldTables);

      setName(generatedName);
      setDescription(generatedDescription);
      setPipelineName(generatedName);

      toast({
        title: "Success",
        description: "Pipeline details auto-generated! AI analyzed your model and created a name and description",
      });
    } catch (error) {
      console.error("[ConfigurePipeline] Failed to generate details:", error);
      // Fallback to default
      const fallbackName = `Pipeline ${new Date().toLocaleDateString()}`;
      setName(fallbackName);
      setDescription("Data pipeline created via KIMBALL Wizard");
    } finally {
      setIsGenerating(false);
    }
  };

  const generatePipelineName = (factTables: any[], dimensionTables: any[], goldTables: string[]): string => {
    // Extract business domain from fact tables
    const factNames = factTables.map((f: any) => (f.original_table_name || f.source_table || "").replace("_stage2", "").replace("_fact", ""));

    // Intelligent name generation based on content
    if (factNames.some((n: string) => n.includes("sales"))) {
      return "Sales Analytics Pipeline";
    } else if (factNames.some((n: string) => n.includes("order"))) {
      return "Order Processing Pipeline";
    } else if (factNames.some((n: string) => n.includes("transaction"))) {
      return "Transaction Data Pipeline";
    } else if (factNames.some((n: string) => n.includes("customer"))) {
      return "Customer Analytics Pipeline";
    } else if (factNames.length > 0) {
      // Use first fact table name
      const baseName = factNames[0].replace(/_/g, " ");
      return `${baseName.charAt(0).toUpperCase() + baseName.slice(1)} Pipeline`;
    }

    // Fallback based on dimensions
    const dimCount = dimensionTables.length;
    return `Data Warehouse Pipeline (${dimCount} dimensions)`;
  };

  const generatePipelineDescription = (factTables: any[], dimensionTables: any[], goldTables: string[]): string => {
    const factCount = factTables.length;
    const dimCount = dimensionTables.length;

    // Get fact table names
    const factNames = factTables.map((f: any) => (f.recommended_name || f.original_table_name || "").replace("_fact", "")).join(", ");

    // Get dimension names
    const dimNames = dimensionTables
      .map((d: any) => (d.recommended_name || d.original_table_name || "").replace("_dim", ""))
      .slice(0, 5)
      .join(", "); // First 5

    const moreDims = dimCount > 5 ? ` and ${dimCount - 5} more` : "";

    // Generate intelligent description
    let description = `Dimensional data warehouse pipeline with ${factCount} fact table${factCount > 1 ? "s" : ""} and ${dimCount} dimension${dimCount > 1 ? "s" : ""}. `;

    if (factNames) {
      description += `Fact tables: ${factNames}. `;
    }

    if (dimNames) {
      description += `Dimensions: ${dimNames}${moreDims}. `;
    }

    description += `Created via KIMBALL Wizard on ${new Date().toLocaleDateString()}.`;

    return description;
  };

  const validateCron = (expression: string) => {
    const validation = cronHelper.validate(expression);
    if (!validation.valid) {
      setCronError(validation.error || "Invalid cron expression");
      return false;
    }
    setCronError("");
    return true;
  };

  const handleCronChange = (value: string) => {
    setCronExpression(value);
    validateCron(value);
  };

  const factTables = recommendations.filter((r: any) => r.table_type === "fact");
  const dimensionTables = recommendations.filter((r: any) => r.table_type === "dimension");

  const handleNext = async () => {
    if (!pipelineId) {
      toast({
        title: "Error",
        description: "Please complete the previous steps first",
        variant: "destructive",
      });
      return;
    }

    if (!name || !description) {
      toast({
        title: "Error",
        description: "Missing required fields. Please fill in Pipeline Name and Description",
        variant: "destructive",
      });
      return;
    }

    if (scheduleType === "time_based" && !validateCron(cronExpression)) {
      toast({
        title: "Error",
        description: `Invalid cron expression. ${cronError}`,
        variant: "destructive",
      });
      return;
    }

    // Save config to wizard context
    const config = {
      pipeline_id: pipelineId,
      name,
      description,
      schedule_type: scheduleType, // Now uses correct values: manual, time_based, event_based
      cron_expression: scheduleType === "time_based" ? cronExpression : null,
      enabled,
    };

    setDeployConfig(config);

    // IMPORTANT: Save to backend immediately to clear "EDITING" status
    try {
      await deployService.updatePipeline(pipelineId, {
        pipeline_name: name,
        description: description,
        schedule_type: scheduleType,
        enabled: enabled,
        latest_execution_status: "", // ← ALWAYS clear "EDITING" status
      });

      toast({
        title: "Success",
        description: "Configuration saved to server! Pipeline ready for execution",
      });
    } catch (error) {
      console.error("[ConfigurePipeline] ⚠️ Failed to save to server:", error);
      toast({
        title: "Warning",
        description: "Saved locally only. Server update failed, but you can continue",
      });
    }

    markStepComplete("deploy-configure");
    goToStep("deploy", "review");
  };

  return (
    <div className="space-y-8">
      <ActionCard title="Pipeline Details" description="AI-generated based on your dimensional model">
        {isGenerating && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-900">Generating pipeline details...</p>
                <p className="text-xs text-blue-700">AI is analyzing your Gold tables and dimensional model</p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {/* Pipeline Name */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-900">
                Pipeline Name <span className="text-red-600">*</span>
              </label>
              <Button variant="ghost" size="sm" onClick={generatePipelineDetails} disabled={isGenerating} className="h-8">
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 mr-1" />
                    Regenerate
                  </>
                )}
              </Button>
            </div>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Vehicle Sales ETL Pipeline" className="h-11" required />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-900">
              Description <span className="text-red-600">*</span>
            </label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe your pipeline's purpose and data flow..." className="h-24" required />
            <p className="text-xs text-gray-500">
              {factTables.length > 0 ? (
                <>
                  ✓ AI detected {factTables.length} fact table(s) and {dimensionTables.length} dimension(s)
                </>
              ) : (
                <>Based on your dimensional model from the Model phase</>
              )}
            </p>
          </div>
        </div>
      </ActionCard>

      <ActionCard title="Execution Schedule" description="Configure when and how the pipeline runs">
        <div className="space-y-6">
          {/* Schedule Type */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-900">
              Schedule Type <span className="text-red-600">*</span>
            </label>
            <Select value={scheduleType} onValueChange={(v: any) => setScheduleType(v)}>
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manual">Manual - Run on demand</SelectItem>
                <SelectItem value="time_based">Time-Based - Use cron expression</SelectItem>
                <SelectItem value="event_based">Event-Based - Use metadata triggers</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Cron Expression (if time_based) */}
          {scheduleType === "time_based" && (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">
                <Clock className="w-4 h-4 inline mr-1" />
                Cron Expression
              </label>

              <Select value={cronExpression} onValueChange={handleCronChange}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cronHelper.presets.map(preset => (
                    <SelectItem key={preset.value} value={preset.value}>
                      {preset.label} ({preset.value})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                value={cronExpression}
                onChange={e => handleCronChange(e.target.value)}
                onBlur={e => validateCron(e.target.value)}
                placeholder="0 0 * * 1"
                className={`h-11 ${cronError ? "border-red-500" : ""}`}
              />

              {cronError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="text-sm">{cronError}</span>
                </div>
              )}

              {!cronError && cronExpression && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span className="text-sm font-medium">{cronHelper.describe(cronExpression)}</span>
                </div>
              )}
            </div>
          )}

          {/* Enabled Checkbox */}
          <div className="flex items-center space-x-2">
            <Checkbox id="enabled" checked={enabled} onCheckedChange={checked => setEnabled(checked as boolean)} />
            <label htmlFor="enabled" className="text-sm font-medium leading-none">
              Enable pipeline immediately after deployment
            </label>
          </div>
        </div>
      </ActionCard>

      {/* Next Button */}
      <div className="flex justify-end">
        <Button size="lg" className="h-12 px-8" onClick={handleNext}>
          Continue to Review
        </Button>
      </div>
    </div>
  );
}
