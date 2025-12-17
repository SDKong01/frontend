"use client";

import React, { useState } from "react";
import { useWizard } from "@/contexts/kimball/KimballContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Rocket, Clock, CheckCircle, AlertCircle, Info, Play, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { deployService } from "@/services/kimball/deploy";
import { cronHelper } from "@/utilities/cronHelper";

// Legacy inline helper kept for backward compatibility
const legacyCronHelper = {
  validate: (expression: string): { valid: boolean; error?: string } => {
    if (!expression) return { valid: false, error: "Cron expression is required" };

    const parts = expression.trim().split(/\s+/);
    if (parts.length !== 5) {
      return { valid: false, error: "Invalid format. Expected: minute hour day month weekday" };
    }

    return { valid: true };
  },

  describe: (expression: string): string => {
    if (!expression) return "";

    // Common patterns
    const patterns: Record<string, string> = {
      "0 0 * * *": "Daily at midnight",
      "0 0 * * 0": "Every Sunday at midnight",
      "0 0 * * 1": "Every Monday at midnight",
      "0 9 * * 1-5": "Weekdays at 9:00 AM",
      "*/15 * * * *": "Every 15 minutes",
      "*/30 * * * *": "Every 30 minutes",
      "0 */1 * * *": "Every hour",
      "0 0 1 * *": "First day of every month at midnight",
    };

    return patterns[expression] || "Custom schedule";
  },

  presets: [
    { label: "Every 15 minutes", value: "*/15 * * * *" },
    { label: "Every 30 minutes", value: "*/30 * * * *" },
    { label: "Every hour", value: "0 * * * *" },
    { label: "Daily at midnight", value: "0 0 * * *" },
    { label: "Daily at 9 AM", value: "0 9 * * *" },
    { label: "Weekdays at 9 AM", value: "0 9 * * 1-5" },
    { label: "Every Monday", value: "0 0 * * 1" },
    { label: "First of month", value: "0 0 1 * *" },
  ],
};

export function DeployPage() {
  const { pipelineId, pipelineName, setDeployConfig, markStepComplete } = useWizard();

  // Form state
  const [name, setName] = useState(pipelineName || `Pipeline ${new Date().toLocaleDateString()}`);
  const [description, setDescription] = useState("");
  const [scheduleType, setScheduleType] = useState<"manual" | "time_based" | "event_based">("manual");
  const [cronExpression, setCronExpression] = useState("0 0 * * 1");
  const [enabled, setEnabled] = useState(true);
  const [cronError, setCronError] = useState("");
  const [showPresets, setShowPresets] = useState(false);

  const deployMutation = useMutation({
    mutationFn: (config: any) => deployService.deployPipeline(pipelineId!, config),
    onSuccess: data => {
      setDeployConfig(data);
      markStepComplete("deploy-deploy");
    },
  });

  // Execute pipeline mutation
  const [executionResult, setExecutionResult] = useState<any>(null);

  const executePipelineMutation = useMutation({
    mutationFn: () => deployService.executePipeline(pipelineId!, { parallel: true }),
    onSuccess: data => {
      setExecutionResult(data);
    },
  });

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

  const handleSavePipeline = () => {
    if (!pipelineId) {
      alert("Please complete the previous steps first");
      return;
    }

    // Validate required fields
    if (!name || !description) {
      alert("Please fill in all required fields (Pipeline Name and Description)");
      return;
    }

    // Validate cron if time_based
    if (scheduleType === "time_based" && !validateCron(cronExpression)) {
      return;
    }

    deployMutation.mutate({
      pipeline_id: pipelineId,
      name,
      description,
      schedule_type: scheduleType,
      cron_expression: scheduleType === "time_based" ? cronExpression : null,
      enabled,
    });
  };

  const handleClearForm = () => {
    setName(pipelineName || `Pipeline ${new Date().toLocaleDateString()}`);
    setDescription("");
    setScheduleType("manual");
    setCronExpression("0 0 * * 1");
    setEnabled(true);
    setCronError("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Create New Pipeline</h1>
        <p className="text-gray-600 mt-2">Configure and deploy your pipeline with scheduling options</p>
      </div>

      {/* Info Banner */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <div className="flex items-start gap-3">
            <Rocket className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <CardTitle className="text-blue-900">Pipeline Deployment</CardTitle>
              <CardDescription className="text-blue-700 mt-1">
                Configure deployment settings and schedule pipeline execution. The pipeline ID ({pipelineId}) will be used to tie all transformations together.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Main Configuration Form */}
      <Card>
        <CardHeader>
          <CardTitle>Pipeline Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Pipeline Name */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Pipeline Name <span className="text-red-600">*</span>
            </label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="New Pipeline 11/11/2025" className="w-full" required />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Description <span className="text-red-600">*</span>
            </label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe your pipeline's purpose and data flow..." className="w-full h-24" required />
          </div>

          {/* Schedule Type */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Schedule Type <span className="text-red-600">*</span>
            </label>
            <Select value={scheduleType} onValueChange={(v: any) => setScheduleType(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manual">Manual - Run pipeline on demand</SelectItem>
                <SelectItem value="time_based">Time-Based - Use cron expression</SelectItem>
                <SelectItem value="event_based">Event-Based - Use metadata triggers</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500 mt-1">Manual: Run pipeline manually. Time-Based: Use cron expression. Event-Based: Use metadata triggers table.</p>
          </div>

          {/* Cron Expression (Conditional) */}
          {scheduleType === "time_based" && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <Clock className="w-4 h-4 inline mr-1" />
                Cron Expression
              </label>

              {/* Presets Dropdown */}
              <div className="flex gap-2">
                <Select value={cronExpression} onValueChange={handleCronChange}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select a preset or enter custom" />
                  </SelectTrigger>
                  <SelectContent>
                    {cronHelper.presets.map(preset => (
                      <SelectItem key={preset.value} value={preset.value}>
                        {preset.label} ({preset.value})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Custom Cron Input */}
              <Input
                value={cronExpression}
                onChange={e => handleCronChange(e.target.value)}
                onBlur={e => validateCron(e.target.value)}
                placeholder="0 0 * * 1"
                className={cronError ? "border-red-500" : ""}
              />

              {/* Cron Error */}
              {cronError && (
                <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm">{cronError}</span>
                </div>
              )}

              {/* Cron Description */}
              {!cronError && cronExpression && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800">
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm font-medium">{cronHelper.describe(cronExpression)}</span>
                </div>
              )}

              {/* Cron Format Guide */}
              <details className="text-xs text-gray-600">
                <summary className="cursor-pointer font-medium hover:text-gray-900">Cron format guide</summary>
                <div className="mt-2 p-3 bg-gray-50 rounded border space-y-2">
                  <pre className="font-mono">
                    {`* * * * *
│ │ │ │ └─ Weekday (0-7, 0 and 7 are Sunday)
│ │ │ └─── Month (1-12)
│ │ └───── Day (1-31)
│ └─────── Hour (0-23)
└───────── Minute (0-59)`}
                  </pre>
                  <div className="space-y-1">
                    <p>
                      <code className="bg-gray-200 px-1 rounded">0 0 * * *</code> - Daily at midnight
                    </p>
                    <p>
                      <code className="bg-gray-200 px-1 rounded">0 9-17 * * 1-5</code> - Weekdays business hours
                    </p>
                    <p>
                      <code className="bg-gray-200 px-1 rounded">*/15 * * * *</code> - Every 15 minutes
                    </p>
                    <p>
                      <code className="bg-gray-200 px-1 rounded">0 0 * * 0</code> - Every Sunday
                    </p>
                  </div>
                </div>
              </details>

              <p className="text-xs text-gray-500">Format: minute hour day month weekday (e.g., 0 0 * * 1 for Monday midnight)</p>
            </div>
          )}

          {/* Enabled Checkbox */}
          <div className="flex items-center space-x-2 pt-2">
            <Checkbox id="enabled" checked={enabled} onCheckedChange={checked => setEnabled(checked as boolean)} />
            <label htmlFor="enabled" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Enabled
            </label>
          </div>
          <p className="text-xs text-gray-500 ml-6">Pipeline will be available for execution when enabled.</p>
        </CardContent>
      </Card>

      {/* Critical Info: Pipeline Hierarchy */}
      <Card className="bg-yellow-50 border-yellow-200">
        <CardHeader>
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <CardTitle className="text-yellow-900">Pipeline Execution Architecture</CardTitle>
              <CardDescription className="text-yellow-700 mt-2">
                The pipeline hierarchy is: <strong>Pipeline → Stage → Transformation → Sequence</strong>
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-yellow-800 space-y-1">
            <p>
              • Pipeline ID <strong>{pipelineId}</strong> will execute all stages (0, 1, 2, 3, 4)
            </p>
            <p>• Each stage contains transformations that run in parallel (if no dependencies)</p>
            <p>• Each transformation contains sequences that run sequentially</p>
            <p>• The pipeline pulls all transformations from metadata tables and executes them end-to-end</p>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button size="lg" className="flex-1" onClick={handleSavePipeline} disabled={deployMutation.isPending || !pipelineId}>
          <Rocket className="w-5 h-5 mr-2" />
          {deployMutation.isPending ? "Deploying..." : "Save Pipeline"}
        </Button>
        <Button size="lg" variant="outline" onClick={handleClearForm}>
          Clear Form
        </Button>
      </div>

      {/* Success Message */}
      {deployMutation.isSuccess && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4 text-green-800">
              <CheckCircle className="w-8 h-8 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2">Pipeline Deployed Successfully! 🎉</h3>
                <div className="space-y-1 text-sm">
                  <p>
                    <strong>Pipeline ID {pipelineId}</strong> is now {enabled ? "active" : "disabled"}
                  </p>
                  <p>
                    Schedule: {scheduleType === "manual" && "Manual execution - ready to run on-demand"}
                    {scheduleType === "time_based" && `Time-Based - ${cronHelper.describe(cronExpression)}`}
                    {scheduleType === "event_based" && "Event-Based - will run based on metadata triggers"}
                  </p>
                  {scheduleType === "time_based" && <p className="font-mono text-xs bg-green-100 px-2 py-1 rounded inline-block">{cronExpression}</p>}
                </div>
                <div className="mt-4 p-3 bg-white border border-green-200 rounded">
                  <p className="text-sm font-semibold mb-2">What happens next:</p>
                  <ol className="text-sm space-y-1 list-decimal list-inside">
                    <li>Pipeline metadata is stored in metadata.pipelines table</li>
                    <li>All transformations (Stage 0-4) are linked to Pipeline ID {pipelineId}</li>
                    <li>When executed, the pipeline will run all stages sequentially</li>
                    <li>Data flows: Source → Bronze → Silver (Stage1) → Silver (Stage2) → Gold (Stage3) → K-Tables (Stage4)</li>
                  </ol>
                </div>

                {/* Execute Pipeline Button */}
                <div className="mt-4">
                  <Button size="lg" className="w-full" onClick={() => executePipelineMutation.mutate()} disabled={executePipelineMutation.isPending} variant="default">
                    {executePipelineMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Executing Pipeline...
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 mr-2" />
                        Execute Pipeline Now
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-gray-600 mt-2 text-center">This will run all transformations end-to-end: Bronze → Silver → Gold → K-Tables</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pipeline Execution Success */}
      {executePipelineMutation.isSuccess && executionResult && (
        <Card className="bg-blue-50 border-2 border-blue-300">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <CheckCircle className="w-8 h-8 text-blue-700" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-blue-900 mb-2">Pipeline Execution Complete!</h3>
                <p className="text-sm text-blue-700">All transformations executed successfully through all stages.</p>

                {/* Execution Metrics */}
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-white border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-600">Stages</p>
                    <p className="font-mono font-bold text-2xl text-blue-900">{executionResult.execution_summary.stages_executed}</p>
                  </div>
                  <div className="p-3 bg-white border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-600">Transformations</p>
                    <p className="font-mono font-bold text-2xl text-blue-900">{executionResult.execution_summary.transformations_executed}</p>
                  </div>
                  <div className="p-3 bg-white border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-600">Sequences</p>
                    <p className="font-mono font-bold text-2xl text-blue-900">{executionResult.execution_summary.sequences_executed}</p>
                  </div>
                  <div className="p-3 bg-white border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-600">Rows Processed</p>
                    <p className="font-mono font-bold text-2xl text-blue-900">{executionResult.execution_summary.rows_processed.toLocaleString()}</p>
                  </div>
                </div>

                {/* Tables Created */}
                <div className="mt-4 p-4 bg-white border border-blue-200 rounded-lg">
                  <p className="text-sm font-semibold text-blue-900 mb-2">Tables Created ({executionResult.execution_summary.tables_created.length}):</p>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    {executionResult.execution_summary.tables_created.map((table: string, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 text-blue-800">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>{table}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Data Flow */}
                <div className="mt-4 p-4 bg-blue-100 border border-blue-300 rounded-lg">
                  <p className="text-xs font-semibold text-blue-900 mb-1">Data Flow:</p>
                  <p className="text-sm font-mono text-blue-800">{executionResult.execution_summary.data_flow}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Validation Error */}
      {!pipelineId && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 text-red-800">
              <AlertCircle className="w-6 h-6" />
              <div>
                <h3 className="font-semibold">Pipeline ID Required</h3>
                <p className="text-sm mt-1">Please complete the Acquire, Discover, and Model phases first to generate a pipeline ID</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
