"use client";

import React, { useState } from "react";
import { TransformationEditor } from "../../shared/TransformationEditor";
import { TablesPreview } from "../../shared/TablesPreview";
import { ResultsViewer } from "../../shared/ResultsViewer";
import { useMutation, useQuery } from "@tanstack/react-query";
import { discoverService } from "@/services/kimball/discover";
import { toast } from "@/hooks/use-toast";
import { useWizard } from "@/contexts/kimball/KimballContext";

export function Stage1GeneratePage() {
  const { pipelineId, stage1Transformations, setStage1Transformations, markStepComplete, goToStep } = useWizard();
  const [executionResults, setExecutionResults] = useState<any>(null);

  // Fetch existing transformations
  const { data: existingTransformations } = useQuery({
    queryKey: ["stage1-transformations", pipelineId],
    queryFn: () => discoverService.getStage1Transformations(pipelineId!),
    enabled: !!pipelineId,
  });

  // Generate Stage1 mutation
  const generateMutation = useMutation({
    mutationFn: () => discoverService.generateStage1(pipelineId!),
    onSuccess: data => {
      setStage1Transformations(data.transformations || []);
      toast({
        title: "Success",
        description: `Stage1 transformations generated! Generated ${data.transformations?.length || 0} transformations`,
      });
    },
  });

  // Save transformations mutation
  const executeMutation = useMutation({
    mutationFn: async (transformations: any[]) => {
      // Save transformations first
      await discoverService.saveStage1Transformations(pipelineId!, { transformations });

      // Execute transformations
      const result = await discoverService.executeStage1(pipelineId!);

      return result;
    },
    onSuccess: result => {
      setExecutionResults(result);
      markStepComplete("discover-stage1");
      toast({
        title: "Success",
        description: "Stage1 transformations executed! Silver layer (typed) created. Moving to Stage2...",
      });
      setTimeout(() => goToStep("discover", "stage2"), 2000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to execute Stage1. ${error?.message || "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });

  const transformations = stage1Transformations.length > 0 ? stage1Transformations : existingTransformations?.transformations || [];

  // Get Bronze tables from Discovery metadata + source metadata
  const getBronzeTables = () => {
    const discoveryKey = `kimball_wizard_v4_discovery_${pipelineId}`;
    const discoveryData = localStorage.getItem(discoveryKey);

    if (!discoveryData) {
      console.warn("[Stage1] No discovery data found");
      return [];
    }

    const discovery = JSON.parse(discoveryData);

    // Group by table to count columns
    const tableGroups = discovery.reduce((acc: any, item: any) => {
      const tableName = item.new_table || item.original_table;
      if (!acc[tableName]) acc[tableName] = { name: tableName, columns: 0 };
      acc[tableName].columns++;
      return acc;
    }, {});

    // Check for Stage0 execution (from data contracts)
    const executionKey = `kimball_wizard_v4_execution_stage0_${pipelineId}`;
    const executionData = localStorage.getItem(executionKey);

    // Merge tables from Stage0 execution AND discovery (includes calendar)
    const allTables = Object.keys(tableGroups).map(tableName => {
      let rowCount = 0;

      if (executionData) {
        const execution = JSON.parse(executionData);
        const executedTable = execution.table_details?.find((t: any) => t.name === tableName);
        rowCount = executedTable?.row_count || 0;
      }

      // Special case: Calendar is generated separately, get its row count
      if (tableName === "calendar" && rowCount === 0) {
        const calendarKey = `kimball_wizard_v4_calendar_${pipelineId}`;
        const calendarData = localStorage.getItem(calendarKey);
        if (calendarData) {
          const calendarInfo = JSON.parse(calendarData);
          rowCount = calendarInfo.row_count || 0;
        }
      }

      return {
        name: tableName,
        schema: "bronze",
        row_count: rowCount,
        columns: tableGroups[tableName].columns,
      };
    });

    return allTables;
  };

  const bronzeTables = getBronzeTables();

  return (
    <div className="space-y-6">
      {/* Show source tables from Bronze */}
      <TablesPreview
        title="Source Tables (Bronze Layer)"
        description="Raw data tables loaded from data sources - all columns are strings"
        tables={bronzeTables}
        sourceStage="Bronze Layer"
        targetStage="Silver Stage 1"
        color="blue"
      />

      {/* Transformation Editor */}
      <TransformationEditor
        stageName="Stage1"
        stageDescription="Type conversion + custom naming: Bronze → Silver Stage1 with intelligent data types"
        transformations={transformations}
        onGenerate={() => generateMutation.mutate()}
        onSave={data => executeMutation.mutate(data)}
        isGenerating={generateMutation.isPending}
        isSaving={executeMutation.isPending}
        executeMode={true}
      />

      {/* Show execution results */}
      {executionResults && executeMutation.isSuccess && (
        <ResultsViewer results={executionResults} stageName="Stage1" successMessage="Silver layer (Stage1) created successfully with typed columns and proper data casting" />
      )}
    </div>
  );
}
