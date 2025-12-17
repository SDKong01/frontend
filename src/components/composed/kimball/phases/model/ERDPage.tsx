"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Network, CheckCircle, Sparkles } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { modelService } from "@/services/kimball/model";
import { ERDDiagram } from "../../model/ERDDiagram";
import { ActionCard, ResultsCard } from "../../shared/PageLayout";
import { toast } from "@/hooks/use-toast";
import { parseBackendERD } from "@/lib/erdParser";
import { useWizard } from "@/contexts/kimball/KimballContext";

export function ERDPage() {
  const { pipelineId, erdData, setERDData, markStepComplete, goToStep } = useWizard();

  // Auto-generate ERD on page load
  React.useEffect(() => {
    if (pipelineId && !erdData) {
      setTimeout(() => generateERDMutation.mutate(), 500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pipelineId]);

  const generateERDMutation = useMutation({
    mutationFn: async () => {
      // ONLY BACKEND - NO localStorage fallback!
      const result = await modelService.generateERDWithAI(pipelineId!);

      return result;
    },
    onSuccess: data => {

      // Use ERD Parser to normalize backend response
      const { tables, relationships } = parseBackendERD(data);

      const erdData = {
        ...data,
        tables: tables,
        relationships: relationships,
      };

      setERDData(erdData);

      if (!erdData.tables || erdData.tables.length === 0) {
        toast({
          title: "Error",
          description: "ERD generation failed. No tables found in backend response",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: `ERD Generated! ${erdData.tables.length} tables analyzed, ${erdData.relationships.length} relationships found`,
        });
      }
    },
    onError: (error: any) => {
      console.error("[ERD PAGE] ERD generation error:", error);
      const errorMsg = error?.message || "Backend ERD generation failed";
      toast({
        title: "Error",
        description: `Failed to generate ERD. ${errorMsg.includes("Stage1") ? "Execute Stage1 first - backend analyzes *_stage1 tables" : errorMsg}`,
        variant: "destructive",
      });
    },
  });

  const acceptERDMutation = useMutation({
    mutationFn: () => modelService.acceptERD(pipelineId!),
    onSuccess: () => {
      markStepComplete("model-erd");
      toast({
        title: "Success",
        description: "ERD accepted! Moving to Hierarchies...",
      });
      setTimeout(() => goToStep("model", "hierarchies"), 1000);
    },
  });

  return (
    <div className="space-y-8">
      <ActionCard title="">
        <Button size="lg" className="w-full h-12" onClick={() => generateERDMutation.mutate()} disabled={generateERDMutation.isPending || !pipelineId}>
          <Network className="w-5 h-5 mr-2" />
          {generateERDMutation.isPending ? "Generating..." : "Generate ERD"}
        </Button>
      </ActionCard>

      {erdData && (
        <ResultsCard
          title="Entity Relationship Diagram"
          subtitle={`${erdData.tables?.length || 0} tables • ${erdData.relationships?.length || 0} relationships`}
          actions={
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-9 border-purple-200 text-purple-700 hover:bg-purple-50"
                onClick={async () => {
                  toast({
                    title: "Info",
                    description: "Polishing ERD with KAI... Analyzing relationships with KAINAM AI",
                  });

                  try {
                    const response = await fetch("/api/ai/polish-erd", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ erdData }),
                    });

                    const result = await response.json();

                    if (result.status === "success") {

                      // Apply AI suggestions to ERD
                      const updatedERD = { ...erdData };
                      let changesApplied = 0;

                      // Add suggested relationships
                      if (result.polished.suggested_relationships) {
                        result.polished.suggested_relationships.forEach((rel: any) => {
                          if (!updatedERD.relationships) updatedERD.relationships = [];
                          updatedERD.relationships.push({
                            from_table: rel.from_table,
                            to_table: rel.to_table,
                            from_column: rel.from_column,
                            to_column: rel.to_column,
                            relationship_type: "N:1",
                            confidence: 95,
                            ai_suggested: true,
                          });
                          changesApplied++;
                        });
                      }

                      // Apply naming improvements
                      if (result.polished.naming_improvements) {
                        result.polished.naming_improvements.forEach((improvement: any) => {
                          const table = updatedERD.tables?.find((t: any) => t.name === improvement.table);
                          if (table && improvement.suggested_name) {
                            table.name = improvement.suggested_name;
                            changesApplied++;
                          }
                        });
                      }

                      // Update state if changes were made
                      if (changesApplied > 0) {
                        setERDData(updatedERD);
                        localStorage.setItem(`kimball_wizard_v4_erd_${pipelineId}`, JSON.stringify(updatedERD));

                        toast({
                          title: "Success",
                          description: `KAI applied ${changesApplied} improvements! ${result.polished.insights?.[0] || "ERD enhanced by KAINAM AI"}`,
                        });
                      } else {
                        toast({
                          title: "Success",
                          description: `AI analysis complete! ${result.polished.insights?.[0] || "No changes needed"}`,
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
                <Sparkles className="w-4 h-4 mr-1" />
                Polish with KAI
              </Button>
              <Button size="sm" className="h-9" onClick={() => acceptERDMutation.mutate()}>
                <CheckCircle className="w-4 h-4 mr-1" />
                Accept ERD
              </Button>
            </div>
          }
        >
          <ERDDiagram tables={erdData.tables || []} relationships={erdData.relationships || []} onTableClick={tableName => console.log("Table clicked:", tableName)} />
        </ResultsCard>
      )}
    </div>
  );
}
