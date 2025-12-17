"use client";

/**
 * Step 3: Execute Pipeline
 * Execute the complete pipeline end-to-end
 */

import React, { useState, useMemo, ReactNode } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, CheckCircle, Loader2, Zap, Save, Download, Code, Sparkles } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { deployService } from "@/services/kimball/deploy";
import { pipelineManager } from "@/lib/pipelineManager";
import { cubeGenerator } from "@/lib/cubeGenerator";
import { ActionCard, ResultsCard } from "../../shared/PageLayout";
import { toast } from "@/hooks/use-toast";
import { useWizard } from "@/contexts/kimball/KimballContext";

const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

export function ExecutePipelinePage() {
  const router = useRouter();
  const { pipelineId, pipelineName, deployConfig } = useWizard();
  const [executionResult, setExecutionResult] = useState<{
    message: ReactNode;
    status: string;
    execution_summary: {
      stages_executed: number;
      transformations_executed: number;
      sequences_executed: number;
      tables_created: string[];
      rows_processed: number;
      execution_time_seconds: number;
      data_flow: string;
    };
  } | null>(null);
  const [showCubeXML, setShowCubeXML] = useState(false);
  const [polishedMondrianXML, setPolishedMondrianXML] = useState("");
  const [polishedCubeXML, setPolishedCubeXML] = useState("");
  const [polishedMDX, setPolishedMDX] = useState("");
  const [polishedDAX, setPolishedDAX] = useState("");
  const [isPolishingCube, setIsPolishingCube] = useState(false);

  const executePipelineMutation = useMutation({
    mutationFn: async () => {
      // STEP 1: Finalize pipeline BEFORE execution (clear "EDITING" status)

      try {
        // Get name and description from deployConfig if available
        const finalName = (deployConfig as any)?.name || pipelineName || "Demo Pipeline";
        const finalDescription = (deployConfig as any)?.description || "Pipeline created via KIMBALL Wizard";
        const updatePayload = {
          pipeline_name: finalName,
          description: finalDescription,
          schedule_type: (deployConfig as any)?.schedule_type || "manual",
          enabled: true,
          latest_execution_status: "",
        };


        const updateResult = await deployService.updatePipeline(pipelineId!, updatePayload);

      } catch (error) {
        console.error("[ExecutePipeline] ❌ Finalization error:", error);
      }

      // STEP 2: Execute the pipeline
      const result = await deployService.executePipeline(pipelineId!, {
        parallel: true,
        force: true, // ← Set to TRUE to execute even if pipeline is disabled
        execute_stages: null,
      });

      // STEP 3: Update pipeline with execution results

      try {
        // Use same name/description from deployConfig
        const finalName = (deployConfig as any)?.name || pipelineName || "Demo Pipeline";
        const finalDescription = (deployConfig as any)?.description || "Pipeline created via KIMBALL Wizard";

        // Map status to backend's expected values: RUNNING, SUCCESSFUL, FAILED, EDITING
        const backendStatus = result.status === "success" ? "SUCCESSFUL" : result.status?.toUpperCase() || "";

        await deployService.updatePipeline(pipelineId!, {
          pipeline_name: finalName,
          description: finalDescription,
          schedule_type: (deployConfig as any)?.schedule_type || "manual",
          enabled: true,
          latest_execution_status: backendStatus, // ← Must be SUCCESSFUL, FAILED, RUNNING, or EDITING
        });

      } catch (error) {
        console.warn("[ExecutePipeline] ⚠️ Failed to save execution metadata:", error);
      }

      // Record execution in pipeline registry
      pipelineManager.recordExecution(pipelineId!, true);

      return result;
    },
    onSuccess: data => {
      setExecutionResult(data);

      // Check if execution actually has data
      if (data.status === "error" || data.execution_summary?.stages_executed === 0) {
        toast({
          title: "Error",
          description: `Pipeline execution incomplete! ${data.message || "No stage execution data found. Execute all stages in the wizard first."}`,
          variant: "destructive",
        });
        setShowCubeXML(false);
      } else {
        toast({
          title: "Success",
          description: `Pipeline executed successfully! ${data.execution_summary?.stages_executed} stages, ${data.execution_summary?.rows_processed?.toLocaleString()} rows processed`,
        });
        setShowCubeXML(true);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Pipeline execution failed. ${error.message || "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });

  // Generate OLAP cube XML (XMLA/SSAS format)
  const cubeXML = useMemo(() => {
    if (!pipelineId) return "";
    return cubeGenerator.generateCubeXML(pipelineId, pipelineName || `Cube_${pipelineId}`);
  }, [pipelineId, pipelineName]);

  // Generate Mondrian Schema XML (simpler format with K-Table)
  const mondrianSchemaXML = useMemo(() => {
    if (!pipelineId) return "";
    return cubeGenerator.generateMondrianSchemaXML(pipelineId, pipelineName || `Cube_${pipelineId}`);
  }, [pipelineId, pipelineName]);

  const sampleMDX = useMemo(() => {
    if (!pipelineId) return "";
    return cubeGenerator.generateSampleMDX(pipelineName || `Cube_${pipelineId}`, pipelineId);
  }, [pipelineId, pipelineName]);

  const daxMeasures = useMemo(() => {
    if (!pipelineId) return "";
    return cubeGenerator.generateDAXMeasures(pipelineId);
  }, [pipelineId]);

  const handleSavePipeline = async () => {
    if (!pipelineId) return;

    try {

      // Get the cube XML (use polished version if available)
      const xmlaToSave = polishedCubeXML || cubeXML;

      // Get execution summary for metadata
      const executionMetadata = executionResult?.execution_summary;

      // Use name and description from deployConfig (user's input)
      const finalName = (deployConfig as any)?.name || pipelineName || "Demo Pipeline";
      const finalDescription = (deployConfig as any)?.description || "Pipeline completed via KIMBALL Wizard";

      // Map status to backend's expected values: RUNNING, SUCCESSFUL, FAILED, EDITING
      const backendStatus = executionResult?.status === "success" ? "SUCCESSFUL" : executionResult?.status?.toUpperCase() || "";

      // Final update with ALL metadata including XMLA
      await deployService.updatePipeline(pipelineId, {
        pipeline_name: finalName,
        description: finalDescription,
        schedule_type: (deployConfig as any)?.schedule_type || "manual",
        enabled: true,
        latest_execution_status: backendStatus, // ← Must be SUCCESSFUL, FAILED, RUNNING, or EDITING
        cube_xml: xmlaToSave, // ← Save XMLA to server
      });

      // Also update localStorage for backward compatibility
      pipelineManager.update(pipelineId, {
        status: "deployed",
        last_executed_at: new Date().toISOString(),
      });

      toast({
        title: "Success",
        description: "Pipeline saved successfully! All metadata and XMLA saved to server",
      });

      // Redirect to Manage Pipelines page
      setTimeout(() => {
        router.push("/kimball/pipelines");
      }, 2000);
    } catch (error) {
      console.error("[ExecutePipeline] ⚠️ Failed to save to server:", error);

      // Fallback: Save to localStorage only
      pipelineManager.update(pipelineId, {
        status: "deployed",
        last_executed_at: new Date().toISOString(),
      });

      toast({
        title: "Success",
        description: "Pipeline saved locally! Server unavailable. Redirecting...",
      });

      setTimeout(() => {
        router.push("/kimball/pipelines");
      }, 2000);
    }
  };

  const handleDownloadCubeXML = () => {
    // Download the polished/edited version if it exists, otherwise original
    const xmlToDownload = polishedCubeXML || cubeXML;
    const blob = new Blob([xmlToDownload], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const fileName = pipelineName || `pipeline_${pipelineId}`;
    a.download = `${fileName}_cube.xml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <ActionCard title="">
        <Button size="lg" className="w-full h-12" onClick={() => executePipelineMutation.mutate()} disabled={executePipelineMutation.isPending || executePipelineMutation.isSuccess}>
          {executePipelineMutation.isPending ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Executing Pipeline...
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2" />
              Execute Complete Pipeline
            </>
          )}
        </Button>
        <p className="text-xs text-gray-600 mt-2 text-center">Estimated time: ~5 seconds (all stages will run sequentially)</p>
      </ActionCard>

      {/* Execution Progress */}
      {executePipelineMutation.isPending && (
        <Card className="border-2 border-blue-300 bg-blue-50">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-blue-900">Executing all stages...</span>
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              </div>

              {/* Stage Progress */}
              <div className="grid grid-cols-5 gap-2">
                {["Stage 0", "Stage 1", "Stage 2", "Stage 3", "Stage 4"].map((stage, idx) => (
                  <div key={idx} className="p-2 bg-blue-200 rounded text-center text-xs font-medium text-blue-800">
                    {stage}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Execution Error - No Stage Data */}
      {executePipelineMutation.isSuccess && executionResult && executionResult.status === "error" && (
        <Card className="bg-red-50 border-2 border-red-300">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-100 rounded-lg">
                <CheckCircle className="w-8 h-8 text-red-700" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-red-900 mb-2">Pipeline Not Executed</h3>
                <p className="text-sm text-red-700 mb-4">{executionResult.message}</p>

                <div className="p-4 bg-white border border-red-200 rounded-lg">
                  <p className="text-sm font-semibold text-red-900 mb-2">Required Steps:</p>
                  <ol className="text-sm space-y-1 list-decimal list-inside text-red-800">
                    <li>
                      Execute Data Contracts in <strong>Acquire</strong> phase (Stage 0)
                    </li>
                    <li>
                      Run Discovery and generate Stage 1 transformations in <strong>Discover</strong> phase
                    </li>
                    <li>
                      Execute Stage 1 and Stage 2 in <strong>Discover</strong> phase
                    </li>
                    <li>
                      Complete ERD, Hierarchies, and Recommendations in <strong>Model</strong> phase
                    </li>
                    <li>
                      Execute Stage 3 and Stage 4 in <strong>Model</strong> phase
                    </li>
                    <li>Then return here to execute the complete pipeline</li>
                  </ol>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Execution Success */}
      {executePipelineMutation.isSuccess && executionResult && executionResult.status === "success" && (
        <Card className="bg-green-50 border-2 border-green-300">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-8 h-8 text-green-700" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-green-900 mb-2">Pipeline Execution Complete!</h3>
                <p className="text-sm text-green-700">All transformations executed successfully through all stages.</p>

                {/* Execution Metrics */}
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-white border border-green-200 rounded-lg">
                    <p className="text-xs text-green-600">Stages</p>
                    <p className="font-mono font-bold text-2xl text-green-900">{executionResult?.execution_summary?.stages_executed || 0}</p>
                  </div>
                  <div className="p-3 bg-white border border-green-200 rounded-lg">
                    <p className="text-xs text-green-600">Transformations</p>
                    <p className="font-mono font-bold text-2xl text-green-900">{executionResult?.execution_summary?.transformations_executed || 0}</p>
                  </div>
                  <div className="p-3 bg-white border border-green-200 rounded-lg">
                    <p className="text-xs text-green-600">Sequences</p>
                    <p className="font-mono font-bold text-2xl text-green-900">{executionResult?.execution_summary?.sequences_executed || 0}</p>
                  </div>
                  <div className="p-3 bg-white border border-green-200 rounded-lg">
                    <p className="text-xs text-green-600">Tables</p>
                    <p className="font-mono font-bold text-2xl text-green-900">{executionResult?.execution_summary?.tables_created?.length || 0}</p>
                  </div>
                </div>

                {/* Tables Created */}
                <div className="mt-4 p-4 bg-white border border-green-200 rounded-lg">
                  <p className="text-sm font-semibold text-green-900 mb-3">Tables Created ({executionResult?.execution_summary?.tables_created?.length || 0}):</p>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    {(executionResult?.execution_summary?.tables_created || []).map((table: string, idx: number) => (
                      <div key={`table-${idx}-${table}`} className="flex items-center gap-2 text-green-800">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>{table}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Data Flow */}
                <div className="mt-4 p-4 bg-green-100 border border-green-300 rounded-lg">
                  <p className="text-xs font-semibold text-green-900 mb-1">Data Flow:</p>
                  <p className="text-sm font-mono text-green-800">{executionResult?.execution_summary?.data_flow || "N/A"}</p>
                </div>

                {/* Processing Stats */}
                <div className="mt-4 p-4 bg-white border border-green-200 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600 text-xs">Rows Processed</p>
                      <p className="font-mono font-bold text-green-900">{(executionResult?.execution_summary?.rows_processed || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-xs">Execution Time</p>
                      <p className="font-mono font-bold text-green-900">{executionResult?.execution_summary?.execution_time_seconds || 0}s</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* OLAP Cube Definition - After Successful Execution */}
      {showCubeXML && executePipelineMutation.isSuccess && executionResult && executionResult.status === "success" && (
        <ResultsCard
          title="OLAP Cube Definition"
          subtitle="Export cube metadata in Mondrian or XMLA format for Power BI, Tableau, SSAS, Pentaho"
          actions={
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-9 border-purple-200 text-purple-700 hover:bg-purple-50"
                disabled={isPolishingCube}
                onClick={async () => {
                  setIsPolishingCube(true);
                  const xmlToPolish = polishedCubeXML || cubeXML;

                  if (!xmlToPolish || xmlToPolish.trim().length === 0) {
                    toast({
                      title: "Error",
                      description: "No cube XML to polish. Execute pipeline first to generate cube definition",
                      variant: "destructive",
                    });
                    return;
                  }

                  toast({
                    title: "Info",
                    description: "Polishing cube with AI... Improving XMLA comments & structure",
                  });

                  try {
                    const response = await fetch("/api/ai/polish-cube", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        cubeXML: xmlToPolish,
                        mdx: polishedMDX || sampleMDX,
                        dax: polishedDAX || daxMeasures,
                      }),
                    });

                    if (!response.ok) {
                      let errorMessage = `HTTP ${response.status}`;
                      try {
                        const errorData = await response.json();
                        errorMessage = errorData.error || errorMessage;
                      } catch {
                        // Response wasn't JSON (HTML error page, etc)
                        errorMessage = `Server error ${response.status}: ${response.statusText}`;
                      }
                      throw new Error(errorMessage);
                    }

                    const result = await response.json();
                    if (result.status === "success" && result.polished) {
                      let appliedCount = 0;

                      // ALWAYS apply AI improvements - let user see and edit
                      if (result.polished.improved_xml) {
                        setPolishedCubeXML(result.polished.improved_xml);
                        appliedCount++;
                      }

                      if (result.polished.improved_mdx) {
                        setPolishedMDX(result.polished.improved_mdx);
                        appliedCount++;
                      }

                      if (result.polished.improved_dax) {
                        setPolishedDAX(result.polished.improved_dax);
                        appliedCount++;
                      }

                      // Validate XML (non-blocking)
                      if (result.polished.improved_xml) {
                        try {
                          const parser = new DOMParser();
                          const xmlDoc = parser.parseFromString(result.polished.improved_xml, "application/xml");
                          const parseError = xmlDoc.getElementsByTagName("parsererror");

                          if (parseError.length > 0) {
                            console.warn("[CUBE AI POLISH] XML has syntax errors");
                            toast({
                              title: "Warning",
                              description: "XML may have minor syntax issues. Code applied - you can edit to fix",
                            });
                          }
                        } catch (e) {
                          console.warn("[CUBE AI POLISH] Validation skipped:", e);
                        }
                      }

                      toast({
                        title: "Success",
                        description: `AI enhanced ${appliedCount} definitions! Check the editors - code has been updated`,
                      });
                    } else {
                      toast({
                        title: "Warning",
                        description: `AI returned no improvements. ${result.error || "Check console for details"}`,
                      });
                    }
                  } catch (error: any) {
                    console.error("[CUBE AI POLISH] Error:", error);
                    toast({
                      title: "Error",
                      description: `AI polish failed. ${error.message || "Check console for details"}`,
                      variant: "destructive",
                    });
                  } finally {
                    setIsPolishingCube(false);
                  }
                }}
              >
                {isPolishingCube ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    Polishing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-1" />
                    Polish with AI
                  </>
                )}
              </Button>
              <Button size="sm" variant="outline" className="h-9" onClick={handleDownloadCubeXML}>
                <Download className="w-4 h-4 mr-1" />
                Download XML
              </Button>
              <Button size="sm" className="h-9" onClick={handleSavePipeline}>
                <Save className="w-4 h-4 mr-1" />
                Save Pipeline
              </Button>
            </div>
          }
        >
          <Tabs defaultValue="mondrian" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-4">
              <TabsTrigger value="mondrian">Mondrian Schema</TabsTrigger>
              <TabsTrigger value="xml">XMLA Cube (SSAS)</TabsTrigger>
              <TabsTrigger value="mdx">Sample MDX</TabsTrigger>
              <TabsTrigger value="dax">DAX Measures</TabsTrigger>
            </TabsList>

            {/* Mondrian Schema - Simpler format */}
            <TabsContent value="mondrian" className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Code className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-semibold text-gray-900">Mondrian Schema XML</span>
                </div>
                <span className="text-xs text-gray-600">Compatible with Pentaho, Mondrian, Saiku Analytics</span>
              </div>
              <div className="border-2 border-gray-300 rounded-lg overflow-hidden">
                <Editor
                  height="500px"
                  defaultLanguage="xml"
                  value={polishedMondrianXML || mondrianSchemaXML}
                  onChange={value => setPolishedMondrianXML(value ?? "")}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: true },
                    fontSize: 13,
                    lineNumbers: "on",
                    readOnly: false,
                    scrollBeyondLastLine: false,
                    wordWrap: "on",
                    formatOnPaste: true,
                    formatOnType: true,
                    autoIndent: "full",
                    tabSize: 2,
                    renderWhitespace: "boundary",
                    bracketPairColorization: { enabled: true },
                    folding: true,
                  }}
                />
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-xs text-green-900 font-semibold mb-1">Mondrian Features:</p>
                <ul className="text-xs text-green-800 space-y-1">
                  <li>✓ Uses denormalized K-Table (One Big Table)</li>
                  <li>✓ Simpler syntax than XMLA</li>
                  <li>✓ Dimensions with hierarchies and levels</li>
                  <li>✓ Measures with aggregators (sum, avg, count)</li>
                  <li>✓ Compatible with Pentaho BI Server, Saiku Analytics</li>
                </ul>
              </div>
            </TabsContent>

            {/* XMLA Cube Definition */}
            <TabsContent value="xml" className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Code className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-semibold text-gray-900">XMLA Cube Definition</span>
                </div>
                <span className="text-xs text-gray-600">Compatible with SQL Server Analysis Services (SSAS), Azure AS</span>
              </div>
              <div className="border-2 border-gray-300 rounded-lg overflow-hidden">
                <Editor
                  height="500px"
                  defaultLanguage="xml"
                  value={polishedCubeXML || cubeXML}
                  onChange={value => setPolishedCubeXML(value ?? "")}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: true },
                    fontSize: 13,
                    lineNumbers: "on",
                    readOnly: false,
                    scrollBeyondLastLine: false,
                    wordWrap: "on",
                    formatOnPaste: true,
                    formatOnType: true,
                    autoIndent: "full",
                    tabSize: 2,
                    renderWhitespace: "boundary",
                    bracketPairColorization: { enabled: true },
                    folding: true,
                  }}
                />
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="text-xs text-purple-900 font-semibold mb-1">XMLA Features:</p>
                <ul className="text-xs text-purple-800 space-y-1">
                  <li>✓ Uses star schema (dimension and fact tables)</li>
                  <li>✓ Full XMLA/SSAS format with namespaces</li>
                  <li>✓ Dimension definitions with attribute relationships</li>
                  <li>✓ Measure groups with dimension links</li>
                  <li>✓ Hierarchies and aggregate functions</li>
                </ul>
              </div>
            </TabsContent>

            {/* Sample MDX Queries */}
            <TabsContent value="mdx" className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Code className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-gray-900">Sample MDX Queries</span>
              </div>
              <div className="border-2 border-gray-300 rounded-lg overflow-hidden">
                <Editor
                  height="400px"
                  defaultLanguage="sql"
                  value={polishedMDX || sampleMDX}
                  onChange={value => setPolishedMDX(value ?? "")}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    lineNumbers: "on",
                    readOnly: false,
                    scrollBeyondLastLine: false,
                    formatOnPaste: true,
                    autoIndent: "full",
                    tabSize: 2,
                    renderWhitespace: "boundary",
                    bracketPairColorization: { enabled: true },
                    folding: true,
                    wordWrap: "on",
                  }}
                />
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-xs text-blue-900 font-semibold mb-1">MDX Usage:</p>
                <p className="text-xs text-blue-800">Use these queries in SSAS, Power BI (MDX mode), or any OLAP tool that supports MDX syntax</p>
              </div>
            </TabsContent>

            {/* DAX Measures (Power BI) */}
            <TabsContent value="dax" className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Code className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-semibold text-gray-900">DAX Measures (Power BI)</span>
              </div>
              <div className="border-2 border-gray-300 rounded-lg overflow-hidden">
                <Editor
                  height="400px"
                  defaultLanguage="sql"
                  value={polishedDAX || daxMeasures}
                  onChange={value => setPolishedDAX(value ?? "")}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    lineNumbers: "on",
                    readOnly: false,
                    scrollBeyondLastLine: false,
                    formatOnPaste: true,
                    autoIndent: "full",
                    tabSize: 2,
                    renderWhitespace: "boundary",
                    bracketPairColorization: { enabled: true },
                    folding: true,
                    wordWrap: "on",
                  }}
                />
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-xs text-orange-900 font-semibold mb-1">DAX Usage:</p>
                <p className="text-xs text-orange-800">Copy these measures into Power BI to create calculated columns and aggregations</p>
              </div>
            </TabsContent>
          </Tabs>
        </ResultsCard>
      )}
    </div>
  );
}
