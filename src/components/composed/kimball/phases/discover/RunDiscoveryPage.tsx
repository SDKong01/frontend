"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Save, Sparkles } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { discoverService } from "@/services/kimball/discover";
import { toast } from "@/hooks/use-toast";
import { useWizard } from "@/contexts/kimball/KimballContext";

interface DiscoveryResult {
  original_table: string;
  new_table: string;
  original_column: string;
  new_column: string;
  inferred_type: string;
  classification: string;
}

export function RunDiscoveryPage() {
  const { pipelineId, setDiscoveryResults, markStepComplete, goToStep } = useWizard();
  const [results, setResults] = useState<DiscoveryResult[]>([]);
  const [showResults, setShowResults] = useState(false);

  // Run discovery mutation (auto-runs on mount)
  const runDiscoveryMutation = useMutation({
    mutationFn: () => discoverService.runDiscovery(pipelineId!),
    onSuccess: async data => {

      // VERIFICATION: Check if discovery metadata was saved to backend
      try {
        const discoverMetadata = await discoverService.queryDiscoverMetadata();
        // Check for results in response
        const metadataResults = discoverMetadata.results || discoverMetadata.data || discoverMetadata;

        if (Array.isArray(metadataResults) && metadataResults.length > 0) {
        } else {
        }
      } catch (verifyError) {
      console.error(" ~ RunDiscoveryPage ~ verifyError:", verifyError)
      }

      // Backend returns data.analysis_results (actual key from API)
      const discoveryResults = data.analysis_results || data.metadata || data.results || [];

      if (discoveryResults.length === 0) {
        toast({
          title: "Error",
          description: "No discovery results found. Check console logs. Bronze tables may be empty or backend discovery failed.",
          variant: "destructive",
        });
      }

      if (discoveryResults.length > 0) {
        const firstResult = discoveryResults[0];
        // Check if any values are undefined or empty
        const hasEmptyValues = !firstResult.original_table || !firstResult.original_column;
        if (hasEmptyValues) {

        }
      }

      setResults(discoveryResults);
      setShowResults(true);
      setDiscoveryResults(discoveryResults);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Discovery failed. ${error.message || "Unable to run discovery. Make sure you've executed contracts in the Acquire phase."}`,
        variant: "destructive",
      });
    },
  });

  // Save changes mutation
  const saveChangesMutation = useMutation({
    mutationFn: async (data: any) => {
      
      // Detect edits: Compare original_column with new_column
      const edits = data.results.filter((r: DiscoveryResult) => {
        const columnChanged = r.original_column !== r.new_column;
        const tableChanged = r.original_table !== r.new_table;
        return columnChanged || tableChanged;
      });

      if (edits.length > 0) {
        // Apply each edit via the metadata edit endpoint
        for (const edit of edits) {
          // Only edit column name changes (table name changes might need different handling)
          if (edit.original_column !== edit.new_column) {
            try {
              await discoverService.editMetadata({
                schema_name: "bronze",
                original_table_name: edit.original_table,
                original_column_name: edit.original_column,
                new_column_name: edit.new_column,
              });
            } catch (error) {
              console.error(`[RunDiscovery] ❌ Failed to edit ${edit.original_table}.${edit.original_column}:`, error);
              throw new Error(`Failed to save edit: ${edit.original_column} → ${edit.new_column}`);
            }
          }
        }
      } else {
      }

      // Save to localStorage for client-side state tracking
      const discoveryKey = `kimball_wizard_v4_discovery_${pipelineId}`;
      localStorage.setItem(discoveryKey, JSON.stringify(data.results || []));

      // Call service (won't call backend - data already saved by analyze)
      return await discoverService.saveDiscoveryChanges(pipelineId!, data);
    },
    onSuccess: (data, variables) => {
      markStepComplete("discover-run");
      // Count edits for success message
      const edits = variables.results?.filter((r: DiscoveryResult) => 
        r.original_column !== r.new_column || r.original_table !== r.new_table) || [];

      const editCount = edits.length;
      const message = editCount > 0 
        ? `${results.length} columns analyzed, ${editCount} edit${editCount !== 1 ? "s" : ""} saved. Moving to Calendar...`
        : `${results.length} columns analyzed and saved. Moving to Calendar...`;
      toast({
        title: "Success",
        description: `Discovery metadata saved! ${results.length} columns analyzed and saved. Moving to Calendar...`,
      });

      // Navigate to time dimension
      setTimeout(() => {
        goToStep("discover", "time-dimension");
      }, 1000);
    },
    onError: error => {
      console.error("[RunDiscovery] Failed to save discovery:", error);
      toast({
        title: "Error",
        description: `Failed to save discovery results. ${error instanceof Error ? error.message : "Unknown error"}`,
        variant: "destructive",
      });
    },
  });

  const handleRunDiscovery = () => {
    if (!pipelineId) {
      alert("Please select a pipeline first");
      return;
    }
    runDiscoveryMutation.mutate();
  };

  const handleSaveChanges = () => {
    if (saveChangesMutation.isPending) {
      return;
    }

    if (!results || results.length === 0) {
      toast({
        title: "Error",
        description: "No discovery results to save",
        variant: "destructive",
      });
      return;
    }
    saveChangesMutation.mutate({ results });
  };

  // Auto-run discovery on mount
  useEffect(() => {
    if (pipelineId && !showResults) {

      // Check if Stage 0 was executed
      const stage0Key = `kimball_wizard_v4_execution_stage0_${pipelineId}`;
      const stage0Data = localStorage.getItem(stage0Key);

      if (!stage0Data) {
        // Don't auto-run if no Stage 0 data
        return;
      }

      runDiscoveryMutation.mutate();
    }
  }, [pipelineId]);

  // Handle cell edits
  const handleEditResult = (index: number, field: keyof DiscoveryResult, value: string) => {
    const updatedResults = [...results];
    updatedResults[index] = { ...updatedResults[index], [field]: value };
    setResults(updatedResults);
  };

  return (
    <div className="space-y-8">
      {/* Loading state during auto-discovery */}
      {runDiscoveryMutation.isPending && (
        <Card className="bg-blue-50 border-2 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
              <div>
                <h3 className="font-semibold text-blue-900">Running Discovery...</h3>
                <p className="text-sm text-blue-700">Analyzing Bronze layer metadata and inferring types</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Discovery Results Table */}
      {showResults && results.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Discovery Results</CardTitle>
              <Button onClick={handleSaveChanges} disabled={saveChangesMutation.isPending || results.length === 0} size="lg" className="min-w-[200px]">
                <Save className="w-4 h-4 mr-2" />
                {saveChangesMutation.isPending ? "Saving..." : "Save & Continue to Calendar"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Original Table Name</TableHead>
                    <TableHead>New Table Name</TableHead>
                    <TableHead>Original Column Name</TableHead>
                    <TableHead>New Column Name</TableHead>
                    <TableHead>Inferred Type</TableHead>
                    <TableHead>Classification</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((result, idx) => (
                    <TableRow key={idx}>
                      {/* Original Table Name - Read-only */}
                      <TableCell className="font-mono text-xs text-gray-500">{result.original_table}</TableCell>

                      {/* New Table Name - Editable */}
                      <TableCell>
                        <Input value={result.new_table} onChange={e => handleEditResult(idx, "new_table", e.target.value)} className="font-mono text-xs h-8" />
                      </TableCell>

                      {/* Original Column Name - Read-only */}
                      <TableCell className="font-mono text-xs text-gray-500">{result.original_column}</TableCell>

                      {/* New Column Name - Editable */}
                      <TableCell>
                        <Input value={result.new_column} onChange={e => handleEditResult(idx, "new_column", e.target.value)} className="font-mono text-xs h-8" />
                      </TableCell>

                      {/* Inferred Type - Editable Dropdown */}
                      <TableCell>
                        <Select value={result.inferred_type} onValueChange={value => handleEditResult(idx, "inferred_type", value)}>
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="numeric">numeric</SelectItem>
                            <SelectItem value="string">string</SelectItem>
                            <SelectItem value="integer">integer</SelectItem>
                            <SelectItem value="float">float</SelectItem>
                            <SelectItem value="date">date</SelectItem>
                            <SelectItem value="datetime">datetime</SelectItem>
                            <SelectItem value="boolean">boolean</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>

                      {/* Classification - Editable Dropdown */}
                      <TableCell>
                        <Select value={result.classification} onValueChange={value => handleEditResult(idx, "classification", value)}>
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="fact">fact</SelectItem>
                            <SelectItem value="dimension">dimension</SelectItem>
                            <SelectItem value="date">date</SelectItem>
                            <SelectItem value="key">key</SelectItem>
                            <SelectItem value="measure">measure</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!showResults && (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Discovery Results Yet</h3>
            <p className="text-gray-600 mb-4">Click "Run Discovery" to analyze your data and discover metadata</p>

            {/* Manual Run Button */}
            <Button onClick={handleRunDiscovery} disabled={runDiscoveryMutation.isPending} size="lg" className="mt-4">
              <Sparkles className="w-5 h-5 mr-2" />
              {runDiscoveryMutation.isPending ? "Running Discovery..." : "Run Discovery"}
            </Button>

            {/* Helper message */}
            <p className="text-xs text-gray-500 mt-4">Make sure you've executed at least one contract in the Acquire phase</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
