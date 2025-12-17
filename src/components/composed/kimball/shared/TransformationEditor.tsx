"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { Sparkles, Edit, Code, Save, Play, Plus, Trash2, Eye, ChevronDown, ChevronRight, Loader2, Wand2, Undo, Copy, Download } from "lucide-react";

// Dynamically import Monaco Editor (client-side only)
const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

interface TransformationSequence {
  id: string;
  sequence_number: number;
  sql: string;
  description?: string;
}

interface TransformationEditorProps {
  stageName: string;
  stageDescription: string;
  transformations: any[];
  onGenerate: () => void;
  onSave: (data: any) => void;
  onExecute?: () => void;
  isGenerating?: boolean;
  isSaving?: boolean;
  isExecuting?: boolean;
  executeMode?: boolean;
}

export function TransformationEditor({
  stageName,
  stageDescription,
  transformations,
  onGenerate,
  onSave,
  onExecute,
  isGenerating = false,
  isSaving = false,
  isExecuting = false,
  executeMode = false,
}: TransformationEditorProps) {
  const [activeTab, setActiveTab] = useState<"auto" | "edit" | "code">("auto");
  const [expandedTransforms, setExpandedTransforms] = useState<Set<number>>(new Set());
  const [customSQL, setCustomSQL] = useState("");
  const [polishingSequence, setPolishingSequence] = useState<string | null>(null);
  const [sqlHistory, setSqlHistory] = useState<Record<string, string>>({});
  const [aiInstructions, setAiInstructions] = useState<Record<string, string>>({});
  const [editedTransformations, setEditedTransformations] = useState<any[]>(transformations);

  const toggleTransform = (index: number) => {
    const newExpanded = new Set(expandedTransforms);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedTransforms(newExpanded);
  };

  /**
   * AI Polish Handler - Enterprise-grade SQL optimization
   */
  const handleAIPolish = async (sequenceKey: string, currentSql: string, onUpdate: (sql: string) => void, customInstruction?: string) => {
    if (!currentSql.trim()) {
      toast({
        title: "Warning",
        description: "No SQL to polish",
      });
      return;
    }

    // Save to history before modifying
    setSqlHistory(prev => ({ ...prev, [sequenceKey]: currentSql }));

    setPolishingSequence(sequenceKey);
    try {
      const response = await fetch("/api/ai/polish-sql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sql: currentSql,
          instruction: customInstruction || undefined,
          context: {
            stage: stageName,
            database_type: "clickhouse",
            enterprise_requirements: [
              "Follow ClickHouse best practices for MergeTree engine",
              "Use proper data types (Int64 for integers, Decimal for currency, Date/DateTime for temporal)",
              "Add ORDER BY tuple() for optimal performance on non-ordered tables",
              "Use FINAL keyword in SELECT for latest data in ReplacingMergeTree",
              "Add meaningful SQL comments explaining business logic",
              "Optimize for large-scale data processing (660K+ rows)",
              "Follow KIMBALL dimensional modeling methodology for Stage3/Stage4",
              "Include proper foreign key relationships in comments",
            ],
            optimization_focus: customInstruction || "General SQL optimization and best practices",
          },
        }),
      });

      if (!response.ok) {
        throw new Error("AI service unavailable");
      }

      const data = await response.json();
      onUpdate(data.polished_sql || currentSql);

      toast({
        title: "Success",
        description: `SQL polished by AI! ${customInstruction ? `Applied: ${customInstruction.substring(0, 50)}${customInstruction.length > 50 ? "..." : ""}` : "Code improved and formatted"}`,
      });
    } catch (error) {
      console.error("[AI Polish] Failed:", error);
      toast({
        title: "Error",
        description: "AI polish unavailable. Using local fallback optimization",
        variant: "destructive",
      });

      // Fallback: Basic formatting
      const polished = currentSql
        .split("\n")
        .map(line => line.trim())
        .join("\n");
      onUpdate(polished);
    } finally {
      setPolishingSequence(null);
    }
  };

  const handleUndo = (sequenceKey: string, onUpdate: (sql: string) => void) => {
    const previous = sqlHistory[sequenceKey];
    if (!previous) {
      toast({
        title: "Warning",
        description: "No history to undo",
      });
      return;
    }

    onUpdate(previous);
    setSqlHistory(prev => {
      const updated = { ...prev };
      delete updated[sequenceKey];
      return updated;
    });

    toast({
      title: "Success",
      description: "Reverted to previous version",
    });
  };

  /**
   * Update SQL in a specific sequence
   */
  const updateSequenceSQL = (transformIdx: number, seqIdx: number, newSQL: string) => {
    const updated = [...editedTransformations];
    if (updated[transformIdx]?.sequences?.[seqIdx]) {
      updated[transformIdx].sequences[seqIdx].sql = newSQL;
      updated[transformIdx].sequences[seqIdx].transformation_sql = newSQL;
      setEditedTransformations(updated);
    }
  };

  // Sync edited transformations when source transformations change
  React.useEffect(() => {
    if (transformations && transformations.length > 0) {
      setEditedTransformations(transformations);
    }
  }, [transformations]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Generate {stageName} Transformations</h1>
        <p className="text-gray-600 mt-2">{stageDescription}</p>
      </div>

      {/* Removed global AI instruction - now per-sequence only */}

      {/* Three Tabs with Generate Button */}
      <Tabs value={activeTab} onValueChange={v => setActiveTab(v as any)} className="w-full">
        <div className="flex items-center justify-between gap-4">
          <TabsList className="grid grid-cols-3 flex-1">
            <TabsTrigger value="auto" className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Auto Generate
            </TabsTrigger>
            <TabsTrigger value="edit" className="flex items-center gap-2">
              <Edit className="w-4 h-4" />
              Edit Existing
            </TabsTrigger>
            <TabsTrigger value="code" className="flex items-center gap-2">
              <Code className="w-4 h-4" />
              Code My Own
            </TabsTrigger>
          </TabsList>

          {/* Action Buttons (context-aware based on active tab) */}
          {activeTab === "auto" && (
            <Button onClick={onGenerate} disabled={isGenerating} className="shrink-0">
              <Sparkles className="w-4 h-4 mr-2" />
              {isGenerating ? "Generating..." : `Generate ${stageName} SQL`}
            </Button>
          )}

          {activeTab === "edit" && editedTransformations && editedTransformations.length > 0 && (
            <Button onClick={() => onSave(editedTransformations)} disabled={isSaving} className="shrink-0">
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {executeMode ? "Executing..." : "Saving..."}
                </>
              ) : (
                <>
                  {executeMode ? <Play className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                  {executeMode ? "Execute" : "Save Changes"}
                </>
              )}
            </Button>
          )}

          {activeTab === "code" && customSQL && (
            <Button onClick={() => onSave([{ sql: customSQL }])} disabled={isSaving || !customSQL} className="shrink-0">
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {executeMode ? "Executing..." : "Saving..."}
                </>
              ) : (
                <>
                  {executeMode ? <Play className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                  {executeMode ? "Execute SQL" : "Save SQL"}
                </>
              )}
            </Button>
          )}
        </div>

        {/* Tab: Auto Generate */}
        <TabsContent value="auto" className="space-y-4">
          {/* Generated Transformations Display with Monaco Editor */}
          {editedTransformations && editedTransformations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Generated Transformations ({editedTransformations.length} tables) - EDITABLE</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {editedTransformations.map((transform, idx) => {
                  const isExpanded = expandedTransforms.has(idx);
                  const sequenceCount = transform.sequences?.length || 0;

                  // Extract target table name from different possible fields
                  const targetTable = transform.target_table || transform.transformation_name || transform.table_name || `Transformation ${idx + 1}`;

                  const sourceTable = transform.source_table || transform.source;

                  return (
                    <div key={idx} className="border rounded-lg overflow-hidden">
                      {/* Transform Header - Collapsible */}
                      <div className="flex items-center justify-between p-4 bg-gray-50">
                        <button onClick={() => toggleTransform(idx)} className="flex-1 flex items-center gap-3 hover:opacity-80 transition-opacity text-left">
                          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{targetTable}</h4>
                            {sourceTable && targetTable !== `Transformation ${idx + 1}` && (
                              <p className="text-xs text-gray-500 mt-0.5">
                                {sourceTable} → {targetTable}
                              </p>
                            )}
                          </div>
                          <span className="text-xs text-gray-600 bg-white px-2 py-1 rounded">{sequenceCount} sequences</span>
                        </button>
                        <Button size="sm" variant="outline" className="cursor-pointer">
                          <Plus className="w-3 h-3 mr-1" />
                          Add Sequence
                        </Button>
                      </div>

                      {/* Sequences - Shown when expanded */}
                      {isExpanded && transform.sequences && (
                        <div className="p-4 space-y-3 bg-white">
                          {transform.sequences.map((seq: any, seqIdx: number) => {
                            const sequenceKey = `${idx}-${seqIdx}`;
                            const isPolishing = polishingSequence === sequenceKey;
                            const hasHistory = !!sqlHistory[sequenceKey];

                            return (
                              <div key={seqIdx} className="border-2 rounded-lg overflow-hidden bg-white">
                                {/* Sequence Header with AI Tools */}
                                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-purple-50 border-b-2">
                                  <span className="text-sm font-bold text-slate-900">Sequence {seq.sequence_number || seqIdx + 1}</span>
                                  <div className="flex items-center gap-1">
                                    {/* Undo Button */}
                                    {hasHistory && (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleUndo(sequenceKey, sql => updateSequenceSQL(idx, seqIdx, sql))}
                                        className="text-slate-600 hover:bg-slate-100"
                                        title="Undo AI changes"
                                      >
                                        <Undo className="w-3 h-3" />
                                      </Button>
                                    )}
                                  </div>
                                </div>

                                {/* AI Polish - Minimalistic */}
                                <div className="px-3 py-2 bg-slate-50 border-b flex items-center gap-2">
                                  <Input
                                    placeholder="AI instruction (optional): 'add WHERE clause' or 'optimize query'"
                                    value={aiInstructions[sequenceKey] || ""}
                                    onChange={e => setAiInstructions({ ...aiInstructions, [sequenceKey]: e.target.value })}
                                    className="flex-1 h-8 text-xs"
                                  />
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      const instruction = aiInstructions[sequenceKey] || "Improve SQL quality and add helpful comments";
                                      handleAIPolish(sequenceKey, seq.sql || seq.transformation_sql || "", sql => updateSequenceSQL(idx, seqIdx, sql), instruction);
                                    }}
                                    disabled={isPolishing}
                                    className="h-8 text-xs shrink-0"
                                  >
                                    {isPolishing ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Wand2 className="w-3 h-3 mr-1" />}
                                    Polish
                                  </Button>
                                </div>

                                {/* SQL Editor with Monaco - FULLY EDITABLE */}
                                <div className="relative">
                                  <div className="h-32">
                                    <Editor
                                      height="128px"
                                      defaultLanguage="sql"
                                      value={seq.sql || seq.transformation_sql || ""}
                                      onChange={value => updateSequenceSQL(idx, seqIdx, value || "")}
                                      theme="vs-dark"
                                      options={{
                                        minimap: { enabled: false },
                                        fontSize: 12,
                                        lineNumbers: "on",
                                        readOnly: false,
                                        scrollBeyondLastLine: false,
                                        automaticLayout: true,
                                      }}
                                    />
                                  </div>
                                  {/* Copy/Download Buttons - Top Right */}
                                  <div className="absolute top-1 right-1 flex gap-1 opacity-70 hover:opacity-100 transition-opacity">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-6 w-6 p-0 bg-slate-800 hover:bg-slate-700"
                                      onClick={() => {
                                        navigator.clipboard.writeText(seq.sql || "");
                                        toast({
                                          title: "Success",
                                          description: "Copied to clipboard",
                                        });
                                      }}
                                      title="Copy SQL"
                                    >
                                      <Copy className="w-3 h-3 text-white" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-6 w-6 p-0 bg-slate-800 hover:bg-slate-700"
                                      onClick={() => {
                                        const sql = seq.sql || "";
                                        const blob = new Blob([sql], { type: "text/sql" });
                                        const url = URL.createObjectURL(blob);
                                        const a = document.createElement("a");
                                        a.href = url;
                                        a.download = `sequence_${seq.sequence_number || seqIdx + 1}.sql`;
                                        a.click();
                                        URL.revokeObjectURL(url);
                                        toast({
                                          title: "Success",
                                          description: "SQL downloaded",
                                        });
                                      }}
                                      title="Download SQL"
                                    >
                                      <Download className="w-3 h-3 text-white" />
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex justify-end">
                  <Button onClick={() => onSave(editedTransformations)} disabled={isSaving} className="h-11 px-6">
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {executeMode ? "Executing..." : "Saving..."}
                      </>
                    ) : (
                      <>
                        {executeMode ? <Play className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                        {executeMode ? "Execute Transformations" : "Save Code"}
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Tab: Edit Existing */}
        <TabsContent value="edit" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-gray-600 mb-4">Edit existing transformations for {stageName}</p>
              {transformations && transformations.length > 0 ? (
                <div className="space-y-4">
                  {transformations.map((transform, idx) => {
                    const targetTable = transform.target_table || transform.transformation_name || transform.table_name || `Transformation ${idx + 1}`;

                    return (
                      <Card key={idx}>
                        <CardHeader>
                          <CardTitle>{targetTable}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <Textarea
                            value={transform.sql || ""}
                            onChange={e => {
                              const updated = [...editedTransformations];
                              updated[idx] = { ...updated[idx], sql: e.target.value };
                              setEditedTransformations(updated);
                            }}
                            className="font-mono text-sm h-40"
                          />
                        </CardContent>
                      </Card>
                    );
                  })}
                  <Button onClick={() => onSave(editedTransformations)} disabled={isSaving}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No existing transformations. Generate some first!</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Code My Own - Monaco Editor */}
        <TabsContent value="code" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Write Custom SQL</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Direct SQL injection - write your own transformation sequences</p>
                </div>
                <div className="flex items-center gap-2">
                  {/* AI Polish for Custom SQL */}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAIPolish("custom", customSQL, setCustomSQL)}
                    disabled={!customSQL || polishingSequence === "custom"}
                    className="gap-1 border-purple-300 text-purple-700 hover:bg-purple-50"
                  >
                    {polishingSequence === "custom" ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Polishing...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3 h-3" />
                        AI Polish
                      </>
                    )}
                  </Button>
                  {sqlHistory["custom"] && (
                    <Button size="sm" variant="ghost" onClick={() => handleUndo("custom", setCustomSQL)}>
                      <Undo className="w-3 h-3 mr-1" />
                      Undo
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <Editor
                  height="400px"
                  defaultLanguage="sql"
                  value={customSQL}
                  onChange={value => setCustomSQL(value || "")}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    lineNumbers: "on",
                    readOnly: false,
                    wordWrap: "on",
                    scrollBeyondLastLine: false,
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
