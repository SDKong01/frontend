"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useWizard } from "@/contexts/kimball/KimballContext";
import { modelService } from "@/services/kimball/model";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle, Wand2 } from "lucide-react";
import React from "react";
import { toast } from "@/hooks/use-toast";
import { ResultsCard } from "../../shared/PageLayout";

export function RecommendationsPage() {
  const { pipelineId, recommendations, setRecommendations, markStepComplete, goToStep } = useWizard();
  const [editingCell, setEditingCell] = React.useState<{ rowIdx: number; field: string } | null>(null);
  const [editValue, setEditValue] = React.useState("");

  // Auto-generate recommendations on page load
  React.useEffect(() => {
    if (pipelineId && (!recommendations || recommendations.length === 0)) {
      setTimeout(() => generateRecommendationsMutation.mutate(), 500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pipelineId]);

  const generateRecommendationsMutation = useMutation({
    mutationFn: async () => {

      // Get Stage2 tables - MANDATORY, NO FALLBACK
      const stage2Key = `kimball_wizard_v4_execution_stage2_${pipelineId}`;
      const stage2Data = localStorage.getItem(stage2Key);

      if (!stage2Data) {
        const error = "No Stage2 execution data - execute Stage2 first!";
        toast({
          title: "Error",
          description: `Cannot generate recommendations. ${error}`,
          variant: "destructive",
        });
        throw new Error(error);
      }

      const stage2 = JSON.parse(stage2Data);

      // Check multiple possible field names from backend
      const tableDetails = stage2.table_details || stage2.tables_created || stage2.tables || [];

      if (!tableDetails || tableDetails.length === 0) {
        const error = "No tables in Stage2 execution! Stage2 may not have created any Silver tables.";
        toast({
          title: "Error",
          description: `Cannot generate recommendations. ${error}`,
          variant: "destructive",
        });
        throw new Error(error);
      }

      // Extract table names from different possible formats
      const tables = tableDetails
        .map((t: any) => {
          if (typeof t === "string") {
            // Format: "silver.table_stage2" → extract "table_stage2"
            return t.split(".").pop();
          }
          // Format: { name: "table_stage2", ... }
          return t.name || t.table_name || t;
        })
        .filter(Boolean);

      toast({
        title: "Info",
        description: "Generating recommendations... Classifying facts and dimensions",
      });

      // Call backend with Postman-matching request - NO FALLBACK!
      const result = await modelService.generateRecommendationsFromBackend(pipelineId!, tables);

      if (result.recommendations && result.recommendations.length > 0) {
        toast({
          title: "Success",
          description: `Recommendations generated! Classified ${result.recommendations.length} tables`,
        });
      }

      return result;
    },
    onSuccess: data => {
      const recs = data.recommendations || [];
      // IMPORTANT: Save to UI state AND localStorage
      setRecommendations(recs);

      // Save FULL response for Stage3 (includes dimension_tables, fact_tables structure)
      localStorage.setItem(`kimball_wizard_v4_recommendations_${pipelineId}`, JSON.stringify(data));

      if (recs.length > 0) {
        toast({
          title: "Success",
          description: `Recommendations ready! ${recs.length} tables classified`,
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to generate recommendations. ${error.message || "Check console for details"}`,
        variant: "destructive",
      });
    },
  });

  const acceptRecommendationsMutation = useMutation({
    mutationFn: () => modelService.acceptRecommendations(pipelineId!),
    onSuccess: () => {
      markStepComplete("model-recommend");
      toast({
        title: "Success",
        description: "Recommendations accepted! Final names set for Stage3. Moving to Stage3...",
      });
      setTimeout(() => goToStep("model", "stage3-generate"), 1000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to accept recommendations. ${error.message || "Could not set final_name for recommendations"}`,
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-8">
      {/* Auto-generates on load - no button needed */}
      {generateRecommendationsMutation.isPending && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-4 text-slate-600 font-medium">Generating recommendations from ERD & hierarchies...</p>
        </div>
      )}

      {/* Error state */}
      {generateRecommendationsMutation.isError && (
        <div className="text-center py-8 bg-red-50 border-2 border-red-200 rounded-lg">
          <div className="text-red-600 text-xl font-bold mb-2">Failed to Generate Recommendations</div>
          <p className="text-red-700 mb-4">{(generateRecommendationsMutation.error as any)?.message || "Unknown error occurred"}</p>
          <Button onClick={() => generateRecommendationsMutation.mutate()} variant="outline" className="border-red-200 hover:bg-red-50">
            Retry Generation
          </Button>
        </div>
      )}

      {recommendations.length > 0 && (
        <ResultsCard
          title="Dimensional Model Recommendations"
          subtitle={`${recommendations.length} tables classified`}
          actions={
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-9 border-purple-200 text-purple-700 hover:bg-purple-50"
                onClick={async () => {
                  toast({
                    title: "Info",
                    description: "Polishing recommendations with KAI... Improving table naming with KAINAM AI",
                  });

                  try {
                    const response = await fetch("/api/ai/polish-recommendations", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ recommendations }),
                    });

                    const result = await response.json();

                    if (result.status === "success") {

                      // Apply AI improvements
                      if (result.polished.improved_recommendations) {
                        const improved = result.polished.improved_recommendations;
                        let changesApplied = 0;

                        const updatedRecs = recommendations.map((rec: any) => {
                          const aiRec = improved.find((ai: any) => ai.table_name === rec.source_table || ai.table_name === rec.table_name);

                          if (aiRec && aiRec.suggested_name && aiRec.suggested_name !== rec.recommended_name) {
                            changesApplied++;
                            return { ...rec, recommended_name: aiRec.suggested_name, final_name: aiRec.suggested_name };
                          }
                          return rec;
                        });

                        if (changesApplied > 0) {
                          setRecommendations(updatedRecs);
                          localStorage.setItem(`kimball_wizard_v4_recommendations_${pipelineId}`, JSON.stringify(updatedRecs));

                          toast({
                            title: "Success",
                            description: `KAI applied ${changesApplied} naming improvements! ${result.polished.insights?.[0] || "Names refined by KAINAM AI"}`,
                          });
                        } else {
                          toast({
                            title: "Success",
                            description: `AI analysis complete! ${result.polished.insights?.[0] || "No changes needed"}`,
                          });
                        }
                      } else {
                        toast({
                          title: "Success",
                          description: `AI analysis complete! ${result.polished.insights?.[0] || "Suggestions logged"}`,
                        });
                      }
                    }
                  } catch (error) {
                    toast({
                      title: "Error",
                      description: "KAI polish failed. Check console for details",
                      variant: "destructive",
                    });
                  }
                }}
              >
                <Wand2 className="w-4 h-4 mr-1" />
                Polish with KAI
              </Button>
              <Button size="sm" className="h-9" onClick={() => acceptRecommendationsMutation.mutate()} disabled={acceptRecommendationsMutation.isPending}>
                {acceptRecommendationsMutation.isPending ? (
                  <>
                    <div className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-1" />
                    Setting final names...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Accept & Continue
                  </>
                )}
              </Button>
            </div>
          }
        >
          <div className="border-2 rounded-lg overflow-hidden shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-slate-100 to-blue-50">
                  <TableHead className="font-bold">Source Table (Stage2)</TableHead>
                  <TableHead className="font-bold">Recommended Name</TableHead>
                  <TableHead className="font-bold">Table Type</TableHead>
                  <TableHead className="font-bold text-right">Columns</TableHead>
                  <TableHead className="font-bold text-right">Rows</TableHead>
                  <TableHead className="font-bold text-center">Has Hierarchy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recommendations.map((rec: any, idx: number) => {
                  const isEditingName = editingCell?.rowIdx === idx && editingCell?.field === "final";
                  const isEditingType = editingCell?.rowIdx === idx && editingCell?.field === "type";

                  return (
                    <TableRow key={idx} className="hover:bg-blue-50/50 transition-colors group">
                      <TableCell className="font-mono text-sm font-medium text-slate-700">{rec.source_table || rec.table_name}</TableCell>
                      <TableCell
                        className="font-mono text-sm font-bold text-blue-700 cursor-pointer hover:bg-blue-100 transition-colors p-2"
                        onDoubleClick={() => {
                          setEditingCell({ rowIdx: idx, field: "final" });
                          setEditValue(rec.recommended_name || rec.final_name || "");
                        }}
                        title="Double-click to edit name"
                      >
                        {isEditingName ? (
                          <Input
                            value={editValue}
                            onChange={e => setEditValue(e.target.value)}
                            onBlur={() => {
                              const updated = [...recommendations];
                              // ✅ CRITICAL: Store edited name in final_name, preserve recommended_name
                              updated[idx] = { 
                                ...updated[idx], 
                                final_name: editValue // ← User's edited name
                                // recommended_name stays unchanged! ← Backend needs this
                              };
                              setRecommendations(updated);
                              
                              // ✅ Save with FULL structure (both recommended_name AND final_name)
                              const recsKey = `kimball_wizard_v4_recommendations_${pipelineId}`;
                              const storedData = localStorage.getItem(recsKey);
                              if (storedData) {
                                const fullData = JSON.parse(storedData);
                                // Preserve the full structure (dimension_tables, fact_tables, etc.)
                                if (Array.isArray(fullData)) {
                                  // If it's just an array, replace it
                                  localStorage.setItem(recsKey, JSON.stringify(updated));
                                } else {
                                  // If it's an object with recommendations array, update that
                                  fullData.recommendations = updated;
                                  localStorage.setItem(recsKey, JSON.stringify(fullData));
                                }
                              } else {
                                localStorage.setItem(recsKey, JSON.stringify(updated));
                              }
                              
                              setEditingCell(null);
                              toast({
                                title: "Success",
                                description: `Table name updated! Will use "${editValue}" in Stage3`,
                              });
                            }}
                            onKeyDown={e => {
                              if (e.key === "Enter") e.currentTarget.blur();
                              if (e.key === "Escape") setEditingCell(null);
                            }}
                            autoFocus
                            className="h-8 font-mono text-sm font-bold"
                          />
                        ) : (
                          <span className="inline-flex items-center gap-2">
                            {/* ✅ Show final_name if edited, otherwise recommended_name */}
                            {rec.final_name || rec.recommended_name || rec.table_name}
                            <span className="text-xs text-slate-400 opacity-0 group-hover:opacity-100">✏️</span>
                          </span>
                        )}
                      </TableCell>
                      <TableCell
                        className="cursor-pointer hover:bg-blue-100 transition-colors p-2"
                        onClick={() => {
                          setEditingCell({ rowIdx: idx, field: "type" });
                          setEditValue(rec.table_type || "dimension");
                        }}
                        title="Click to change table type"
                      >
                        {isEditingType ? (
                          <Select
                            value={editValue}
                            onValueChange={value => {
                              const updated = [...recommendations];
                              updated[idx] = { ...updated[idx], table_type: value };
                              setRecommendations(updated);
                              localStorage.setItem(`kimball_wizard_v4_recommendations_${pipelineId}`, JSON.stringify(updated));
                              setEditingCell(null);
                              toast({
                                title: "Success",
                                description: `Table type changed to ${value.toUpperCase()}! ${rec.source_table} is now a ${value} table`,
                              });
                            }}
                          >
                            <SelectTrigger className="h-8 w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="fact">
                                <span className="font-bold text-orange-600">FACT</span>
                              </SelectItem>
                              <SelectItem value="dimension">
                                <span className="font-bold text-blue-600">DIMENSION</span>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase shadow-sm transition-all ${
                              rec.table_type === "fact" || rec.table_type === "FACT"
                                ? "bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600"
                                : "bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:from-blue-600 hover:to-indigo-600"
                            }`}
                          >
                            {rec.table_type}
                            <span className="text-xs opacity-0 group-hover:opacity-100">✏️</span>
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-slate-700">{rec.total_columns || rec.column_count || "—"}</TableCell>
                      <TableCell className="text-right font-semibold text-slate-700">{rec.total_rows?.toLocaleString() || rec.row_count?.toLocaleString() || "—"}</TableCell>
                      <TableCell className="text-center">
                        {rec.has_hierarchy || rec.hierarchy_detected ? (
                          <span className="inline-flex px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-semibold">✓ Yes</span>
                        ) : (
                          <span className="inline-flex px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">— No</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </ResultsCard>
      )}
    </div>
  );
}
