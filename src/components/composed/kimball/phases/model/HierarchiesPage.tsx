"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { modelService } from "@/services/kimball/model";
import { HierarchyBuilder } from "../../model/HierarchyBuilder";
import { toast } from "@/hooks/use-toast";
import { useWizard } from "@/contexts/kimball/KimballContext";

export function HierarchiesPage() {
  const { pipelineId, hierarchies, setHierarchies, erdData, markStepComplete, goToStep } = useWizard();

  // Auto-discover hierarchies on page load
  React.useEffect(() => {
    if (pipelineId && (!hierarchies || hierarchies.length === 0)) {
      setTimeout(() => discoverHierarchiesMutation.mutate(), 500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pipelineId]);

  const discoverHierarchiesMutation = useMutation({
    mutationFn: async () => {
      toast({
        title: "Info",
        description: "Discovering hierarchies... Analyzing column patterns from Stage1 tables (*_stage1)",
      });

      // ONLY BACKEND - NO localStorage fallback!
      const result = await modelService.discoverHierarchiesWithAI(pipelineId!);

      toast({
        title: "Success",
        description: `Hierarchies discovered! Found ${result.hierarchies?.length || 0} hierarchies from backend`,
      });

      return result;
    },
    onSuccess: data => setHierarchies(data.hierarchies || []),
    onError: (error: any) => {
      console.error("[HIERARCHIES PAGE] Hierarchy generation error:", error);
      const errorMsg = error?.message || "Backend hierarchy generation failed";
      toast({
        title: "Error",
        description: `Failed to discover hierarchies. ${errorMsg.includes("Stage1") ? "Execute Stage1 first - backend analyzes *_stage1 tables" : errorMsg}`,
        variant: "destructive",
      });
    },
  });

  const saveHierarchiesMutation = useMutation({
    mutationFn: async (data: any) => {
      // Save hierarchies (syncs to backend database)
      await modelService.saveHierarchies(pipelineId!, data);

      // After saving hierarchies to backend, retry recommendations generation
      // This allows backend to use the updated hierarchy metadata
      toast({
        title: "Info",
        description: "Re-generating recommendations with updated hierarchies...",
      });

      // Give backend a moment to process hierarchy updates
      await new Promise(resolve => setTimeout(resolve, 500));

      // Get Stage2 tables
      const stage2Key = `kimball_wizard_v4_execution_stage2_${pipelineId}`;
      const stage2Data = localStorage.getItem(stage2Key);

      if (stage2Data) {
        const stage2 = JSON.parse(stage2Data);
        const tables = (stage2.table_details || []).map((t: any) => t.name).filter(Boolean);

        if (tables.length > 0) {
          // Retry backend recommendations now that hierarchies are in database
          try {
            await modelService.generateRecommendationsFromBackend(pipelineId!, tables);
          } catch (e) {
            console.warn("[HIERARCHIES PAGE] Backend recommendations still failed, will use auto-classified", e);
          }
        }
      }

      return { status: "success" };
    },
    onSuccess: () => {
      markStepComplete("model-hierarchies");
      toast({
        title: "Success",
        description: "Hierarchies saved! Moving to Recommendations...",
      });
      setTimeout(() => goToStep("model", "recommend"), 1000);
    },
  });

  return (
    <div className="space-y-8">
      {/* Auto-discovers on load - no button needed */}
      {discoverHierarchiesMutation.isPending && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-4 text-slate-600 font-medium">Discovering hierarchies from your ERD...</p>
        </div>
      )}
      {hierarchies.length > 0 &&
        (() => {
          // Extract all columns from ERD data (from React Context - backend data!)
          const availableColumns: { name: string; type: string }[] = [];

          // Get columns from ERD React Context (backend response)
          if (erdData && erdData.tables) {
            erdData.tables.forEach((table: any) => {
              if (table.columns) {
                table.columns.forEach((col: any) => {
                  if (!availableColumns.find(c => c.name === col.name)) {
                    availableColumns.push({
                      name: col.name,
                      type: col.type || "String",
                    });
                  }
                });
              }
            });
          } else {
          }

          return (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-purple-200 text-purple-700 hover:bg-purple-50"
                  onClick={async () => {
                    toast({
                      title: "Info",
                      description: "Polishing hierarchies with KAI... Analyzing drill-down paths with KAINAM AI",
                    });

                    try {
                      const response = await fetch("/api/ai/polish-hierarchies", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ hierarchies }),
                      });

                      const result = await response.json();

                      if (result.status === "success") {

                        // Apply AI optimizations
                        if (result.polished.optimized_hierarchies) {
                          const optimized = result.polished.optimized_hierarchies;

                          setHierarchies(optimized);
                          localStorage.setItem(`kimball_wizard_v4_hierarchies_${pipelineId}`, JSON.stringify(optimized));

                          toast({
                            title: "Success",
                            description: `AI optimized hierarchies! ${result.polished.insights?.[0] || "Hierarchies improved"}`,
                          });
                        } else {
                          toast({
                            title: "Success",
                            description: `AI analysis complete! ${result.polished.insights?.[0] || "Suggestions logged"}`,
                          });
                        }
                      }
                    } catch (error) {
                      console.log(error);
                      toast({
                        title: "Error",
                        description: "KAI polish failed. Check console for details",
                        variant: "destructive",
                      });
                    }
                  }}
                >
                  <Sparkles className="w-4 h-4 mr-1" />
                  Polish Hierarchies with KAI
                </Button>
              </div>
              <HierarchyBuilder
                hierarchies={hierarchies}
                availableColumns={availableColumns}
                onSave={updatedHierarchies => {
                  setHierarchies(updatedHierarchies);
                  saveHierarchiesMutation.mutate({ hierarchies: updatedHierarchies });
                }}
              />
            </div>
          );
        })()}
    </div>
  );
}
