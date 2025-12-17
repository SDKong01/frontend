"use client";

/**
 * Manage Pipelines Page
 *
 * View, edit, and manage all created pipelines
 * Shows pipeline status, execution history, and allows editing
 */

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Trash2, Play, Pause, Download, CheckCircle, XCircle, Clock, Database, Plus, Loader2, Trash, FileCode, Save, X, Settings, Workflow } from "lucide-react";
import { pipelineManager, type Pipeline } from "@/lib/pipelineManager";
import { pipelineService } from "@/services/kimball/pipeline";
// import { demoService } from "@/services/kimball/demo";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";

import { TopNavbar } from "@/components/composed/kimball/TopNavbar";
import { deployService } from "@/services/kimball/deploy";

export default function ManagePipelinesPage() {
  const router = useRouter();
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingPipeline, setEditingPipeline] = useState<Pipeline | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  // ✅ Add running state to track which pipeline is executing
  const [runningPipelineId, setRunningPipelineId] = useState<string | null>(null);

  useEffect(() => {
    loadPipelines();
  }, []);

  const loadPipelines = async () => {
    try {
      setLoading(true);
      // Use pipeline service (uses env vars from .env.local)
      const data = await pipelineService.getPipelines();
      // Map backend pipelines to frontend Pipeline interface
      const mapped: Pipeline[] = data.map(p => {
        const deployConfig = (p as any).deploy_config || {};
        const execStatus = deployConfig.last_execution_status || "";
        const transformations = (p as any).transformations || {};
        const transformCount = Object.values(transformations).reduce((sum: number, val: any) => sum + (val || 0), 0);

        // Determine status based on backend fields
        const status: Pipeline["status"] = execStatus === "EDITING" ? "draft" : deployConfig.enabled ? "deployed" : "configured";

        return {
          id: p.id,
          name: p.name,
          description: p.description || "",
          status,
          created_at: p.created_at,
          updated_at: p.modified_at,
          last_executed_at: p.modified_at,
          schedule_type: deployConfig.schedule_type || "manual",
          cron_expression: deployConfig.cron_expression || "",
          enabled: deployConfig.enabled || false,
          data_sources: [],
          tables_count: 0,
          transformations_count: transformCount,
        };
      });

      setPipelines(mapped);
    } catch (error) {
      console.error("[ManagePipelines] ❌ Failed to load pipelines:", error);
      // Fallback to localStorage on error
      const loaded = pipelineManager.getAll();
      setPipelines(loaded);
    } finally {
      setLoading(false);
    }
  };

  const handleEditDetails = (id: string) => {
    const pipeline = pipelines.find(p => p.id === id);
    if (pipeline) {
      setEditingPipeline(pipeline);
      setEditName(pipeline.name);
      setEditDescription(pipeline.description || "");
    }
  };

  const handleEditSteps = (id: string) => {
    const pipeline = pipelines.find(p => p.id === id);
    if (pipeline) {
      router.push(`/kimball/dashboard/pipeline?pipelineId=${id}&mode=edit`);
    }
  };

  const handleRunPipeline = async (pipeline: Pipeline) => {
    try {
      setRunningPipelineId(pipeline.id); // ✅ Set loading state
      
      toast({ 
        title: "Running pipeline...", 
        description: `Pipeline "${pipeline.name}" is starting execution.` 
      });


      // Call deploy service to run pipeline
      await deployService.executePipeline(pipeline.id);

      toast({ 
        title: "Pipeline completed!", 
        description: `Pipeline "${pipeline.name}" finished successfully.` 
      });
      
      // Reload pipelines to update status
      await loadPipelines();
    } catch (error) {
      console.error("[ManagePipelines] ❌ Failed to run pipeline:", error);
      toast({ 
        title: "Pipeline execution failed", 
        description: error instanceof Error ? error.message : "Unknown error", 
        variant: "destructive" 
      });
    } finally {
      setRunningPipelineId(null); // ✅ Clear loading state
    }
  }

  const handleSaveEdit = async () => {
    if (!editingPipeline) return;

    try {
      setIsSaving(true);
      // Update on server
      await pipelineService.updatePipeline(editingPipeline.id, {
        name: editName,
        description: editDescription,
      });

      console.log("[ManagePipelines] ✅ Pipeline updated successfully");

      toast({title: "Pipeline updated!", 
        description: `${editName} has been saved`,
      });

      // Close modal and reload
      setEditingPipeline(null);
      await loadPipelines();
    } catch (error) {
      toast({title: "Update failed", 
        description: "Please try again",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingPipeline(null);
    setEditName("");
    setEditDescription("");
  };

  const handleDelete = async (id: string) => {
    const pipeline = pipelines.find(p => p.id === id);
    const pipelineName = pipeline?.name || `Pipeline ${id}`;

    if (!confirm(`Are you sure you want to delete "${pipelineName}"?\n\nThis will remove:\n- Pipeline metadata\n- All transformations\n- Cannot be undone`)) {
      return;
    }

    try {
      setIsDeleting(true);

      // Delete from server
      await pipelineService.deletePipeline(id);

      toast({title: "Pipeline deleted!",
        description: `${pipelineName} has been removed from server`,
      });

      // Reload pipelines from server
      await loadPipelines();
    } catch (error) {
      toast({title:"Failed to delete pipeline",
        description: "Please check console or try Cleanup All",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // const handleCleanupAll = async () => {
  //   if (
  //     !confirm(
  //       `⚠️ CLEANUP ALL PIPELINES?\n\nThis will DELETE:\n- All pipelines\n- All bronze/silver/gold tables\n- All metadata\n- All transformations\n\nThis CANNOT be undone!\n\nAre you absolutely sure?`
  //     )
  //   ) {
  //     return;
  //   }

  //   try {
  //     setIsDeleting(true);
  //     console.log("[ManagePipelines] 🧹 Cleaning up all data...");

  //     // Call demo cleanup endpoint
  //     await demoService.cleanupAll();

  //     console.log("[ManagePipelines] ✅ Cleanup complete");

  //     toast({title:"All data cleaned up!", 
  //       description: "Environment reset. All pipelines removed.",
  //       duration: 3000,
  //     });

  //     // Clear pipelines list
  //     setPipelines([]);
  //   } catch (error) {
  //     toast({title:"Cleanup failed",
  //       description: "Please try again or check console",
  //       variant: "destructive",
  //     });
  //   } finally {
  //     setIsDeleting(false);
  //   }
  // };

  const handleExport = (id: string) => {
    const data = pipelineManager.export(id);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pipeline-${id}-export.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadXMLA = async (pipeline: any) => {
    try {
      console.log("[ManagePipelines] 📥 Downloading XMLA for pipeline:", pipeline.id);

      // Try to get cube_xml from pipeline data
      let cubeXml = pipeline.cube_xml || (pipeline as any).deploy_config?.cube_xml;

      // If not in pipeline data, try to fetch from server
      if (!cubeXml) {
        try {
          const fullPipeline = await pipelineService.getPipeline(pipeline.id);
          cubeXml = fullPipeline.cube_xml;
        } catch (error) {
          console.warn("[ManagePipelines] ⚠️ Could not fetch from server");
        }
      }

      // If still no XMLA, check localStorage
      if (!cubeXml) {
        const localKey = `kimball_wizard_v4_cube_xml_${pipeline.id}`;
        cubeXml = localStorage.getItem(localKey);
        if (cubeXml) {
          console.log("[ManagePipelines] ✅ Found XMLA in localStorage");
        }
      }

      if (!cubeXml) {
        toast({ title: "No XMLA available", 
          description: "This pipeline doesn't have cube XML generated yet",
          variant: "destructive",
        });
        return;
      }

      const blob = new Blob([cubeXml], { type: "application/xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${pipeline.name.replaceAll(/\s+/g, "_")}_cube.xml`;
      a.click();
      URL.revokeObjectURL(url);
      toast({
        title: "XMLA downloaded!", 
        description: `${pipeline.name}_cube.xml`,
      });

      console.log("[ManagePipelines] ✅ XMLA downloaded successfully");
    } catch (error) {
      console.error("[ManagePipelines] ❌ Failed to download XMLA:", error);
      toast({
        title: "Download failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: Pipeline["status"]) => {
    const colors = {
      draft: "bg-gray-100 text-gray-700",
      configured: "bg-blue-100 text-blue-700",
      deployed: "bg-green-100 text-green-700",
      running: "bg-green-100 text-green-700 animate-pulse",
      paused: "bg-yellow-100 text-yellow-700",
      error: "bg-red-100 text-red-700",
    };
    return colors[status];
  };

  const getStatusIcon = (status: Pipeline["status"]) => {
    const icons = {
      draft: <Edit className="w-4 h-4" />,
      configured: <CheckCircle className="w-4 h-4" />,
      deployed: <CheckCircle className="w-4 h-4" />,
      running: <Play className="w-4 h-4" />,
      paused: <Pause className="w-4 h-4" />,
      error: <XCircle className="w-4 h-4" />,
    };
    return icons[status];
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Kimball Navbar */}
      <TopNavbar currentPage="pipelines" />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Manage Pipelines</h1>
              <p className="text-sm text-gray-600 mt-2">View, edit, and manage all your data pipelines</p>
            </div>
            <div className="flex items-center gap-3">
              {/* {pipelines.length > 0 && (
                <Button size="lg" variant="destructive" className="h-12" onClick={handleCleanupAll} disabled={isDeleting}>
                  <Trash className="w-5 h-5 mr-2" />
                  {isDeleting ? "Cleaning..." : "Cleanup All"}
                </Button>
              )} */}
              <Button size="lg" className="h-12" onClick={() => router.push("/kimball/dashboard/pipeline")}>
                <Plus className="w-5 h-5 mr-2" />
                Create New Pipeline
              </Button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              <span className="ml-4 text-gray-600">Loading pipelines from server...</span>
            </div>
          )}

          {/* Pipelines Table */}
          {!loading && pipelines.length > 0 ? (
            <Card className="border-2">
              <CardHeader className="pb-4 border-b bg-gray-50">
                <CardTitle className="text-lg">All Pipelines ({pipelines.length})</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-100">
                        <TableHead className="font-semibold">ID</TableHead>
                        <TableHead className="font-semibold">Name</TableHead>
                        <TableHead className="font-semibold">Description</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold">Schedule</TableHead>
                        <TableHead className="font-semibold">Last Executed</TableHead>
                        <TableHead className="font-semibold text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pipelines.map(pipeline => {
                        const isRunning = runningPipelineId === pipeline.id;
                        
                        return (
                          <TableRow key={pipeline.id} className="hover:bg-gray-50">
                            <TableCell className="font-mono font-semibold text-blue-700">{pipeline.id}</TableCell>
                            <TableCell className="font-medium">{pipeline.name}</TableCell>
                            <TableCell className="text-sm text-gray-600 max-w-xs truncate">{pipeline.description}</TableCell>
                            <TableCell>
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusColor(pipeline.status)}`}>
                                {getStatusIcon(pipeline.status)}
                                {pipeline.status}
                              </span>
                            </TableCell>
                            <TableCell className="text-sm">
                              {pipeline.schedule_type === "time_based" && pipeline.cron_expression ? (
                                <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{pipeline.cron_expression}</span>
                              ) : (
                                <span className="text-gray-500 capitalize">{pipeline.schedule_type || "manual"}</span>
                              )}
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {pipeline.last_executed_at ? (
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {new Date(pipeline.last_executed_at).toLocaleString()}
                                </div>
                              ) : (
                                <span className="text-gray-400">Never</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                {pipeline.status === "deployed" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 bg-purple-50 hover:bg-purple-100 text-rose-700 border-purple-200"
                                    onClick={() => handleRunPipeline(pipeline)}
                                    disabled={isRunning || runningPipelineId !== null}
                                    title={isRunning ? "Pipeline is running..." : "Run Pipeline"}
                                  >
                                    {isRunning ? (
                                      <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span className="ml-1 text-xs">Running...</span>
                                      </>
                                    ) : (
                                      <Play className="w-4 h-4" />
                                    )}
                                  </Button>
                                )}
                                {pipeline.status === "deployed" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
                                    onClick={() => handleDownloadXMLA(pipeline)}
                                    title="Download XMLA Cube"
                                  >
                                    <FileCode className="w-4 h-4" />
                                  </Button>
                                )}
                                <Button size="sm" variant="outline" className="h-8" onClick={() => handleEditDetails(pipeline.id)} title="Edit Pipeline Details (Name, Description)">
                                  <Settings className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                                  onClick={() => handleEditSteps(pipeline.id)}
                                  title="Edit Pipeline Steps (Wizard)"
                                >
                                  <Workflow className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="outline" className="h-8" onClick={() => handleExport(pipeline.id)} title="Export Pipeline JSON">
                                  <Download className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="destructive" className="h-8" onClick={() => handleDelete(pipeline.id)} disabled={isDeleting} title="Delete Pipeline from Server">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ) : (
            !loading && (
              /* Empty State */
              <Card className="border-2 border-dashed">
                <CardContent className="pt-6 text-center py-16">
                  <Database className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="font-semibold text-gray-900 text-lg">No Pipelines Yet</h3>
                  <p className="text-sm text-gray-600 mt-2 mb-6">Create your first pipeline to start building data transformations</p>
                  <Button size="lg" onClick={() => router.push("/kimball/dashboard/pipeline")}>
                    <Plus className="w-5 h-5 mr-2" />
                    Create Your First Pipeline
                  </Button>
                </CardContent>
              </Card>
            )
          )}
        </div>
      </main>

      {/* Edit Pipeline Modal */}
      <Dialog open={!!editingPipeline} onOpenChange={open => !open && handleCancelEdit()}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-2xl">Edit Pipeline</DialogTitle>
            <DialogDescription>Update pipeline name and description. Pipeline ID: {editingPipeline?.id}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="pipeline-name" className="text-sm font-semibold text-gray-900">
                Pipeline Name *
              </label>
              <Input id="pipeline-name" value={editName} onChange={e => setEditName(e.target.value)} placeholder="Enter pipeline name" className="w-full" />
            </div>

            <div className="space-y-2">
              <label htmlFor="pipeline-description" className="text-sm font-semibold text-gray-900">
                Description
              </label>
              <Textarea
                id="pipeline-description"
                value={editDescription}
                onChange={e => setEditDescription(e.target.value)}
                placeholder="Enter pipeline description (optional)"
                rows={4}
                className="w-full resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCancelEdit} disabled={isSaving}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={isSaving || !editName.trim()}>
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
