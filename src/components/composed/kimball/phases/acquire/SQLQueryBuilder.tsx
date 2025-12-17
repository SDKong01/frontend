"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code, Wand2, Copy, Check } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface SQLQueryBuilderProps {
  tables: Array<{ key: string; schema?: string }>;
  onQueryGenerated: (sql: string, targetTable: string) => void;
}

export function SQLQueryBuilder({ tables, onQueryGenerated }: SQLQueryBuilderProps) {
  const [mode, setMode] = useState<"builder" | "editor">("builder");

  // Builder state
  const [selectedTable, setSelectedTable] = useState("");
  const [selectColumns, setSelectColumns] = useState("*");
  const [whereClause, setWhereClause] = useState("");
  const [targetTableName, setTargetTableName] = useState("");

  // Editor state
  const [rawSQL, setRawSQL] = useState("");
  const [editorTargetTable, setEditorTargetTable] = useState("");

  // Copy feedback
  const [copied, setCopied] = useState(false);

  // Generate SQL from builder
  const generateSQL = (): string => {
    if (!selectedTable) return "";

    let sql = `SELECT ${selectColumns}\nFROM ${selectedTable}`;

    if (whereClause.trim()) {
      // Remove any semicolons from WHERE clause
      const cleanWhere = whereClause.trim().replace(/;+/g, "");
      sql += `\nWHERE ${cleanWhere}`;
    }

    // NO SEMICOLON - Backend handles this!
    return sql;
  };

  const handleSelectAll = () => {
    setSelectColumns("*");
    toast({
      title: "Success",
      description: "Set to SELECT *",
    });
  };

  const handleAddWhere = (condition: string) => {
    setWhereClause(prev => {
      if (!prev) return condition;
      return `${prev} AND ${condition}`;
    });
  };

  const handlePresetWhere = (preset: string) => {
    switch (preset) {
      case "date_filter":
        handleAddWhere("sales_date < '2019-01-01'"); // No semicolon
        break;
      case "year_filter":
        handleAddWhere("YEAR(date) = 2023"); // No semicolon
        break;
      case "not_null":
        handleAddWhere("column_name IS NOT NULL"); // No semicolon
        break;
    }
  };

  const handleCopySQL = () => {
    const sql = mode === "builder" ? generateSQL() : rawSQL;
    navigator.clipboard.writeText(sql);
    setCopied(true);
    toast({
      title: "Success",
      description: "SQL copied to clipboard!",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUseQuery = () => {
    let sql = mode === "builder" ? generateSQL() : rawSQL;
    const targetTable = mode === "builder" ? targetTableName || selectedTable.split(".").pop() || "data" : editorTargetTable;

    if (!sql.trim()) {
      toast({
        title: "Error",
        description: "Please enter or generate a SQL query",
        variant: "destructive",
      });
      return;
    }

    if (!targetTable.trim()) {
      toast({
        title: "Error",
        description: "Please specify a target table name",
        variant: "destructive",
      });
      return;
    }

    // Clean the SQL query - REMOVE ALL SEMICOLONS (backend handles this)
    sql = sql.trim().replace(/;+/g, "");
    onQueryGenerated(sql, targetTable);
    toast({
      title: "Success",
      description: "Query added to contract!",
    });
  };

  return (
    <Card className="border-2">
      <CardContent className="pt-6">
        <Tabs value={mode} onValueChange={(v: any) => setMode(v)}>
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="builder">
              <Wand2 className="w-4 h-4 mr-2" />
              Query Builder
            </TabsTrigger>
            <TabsTrigger value="editor">
              <Code className="w-4 h-4 mr-2" />
              SQL Editor
            </TabsTrigger>
          </TabsList>

          {/* Query Builder Mode */}
          <TabsContent value="builder" className="space-y-4">
            {/* Table Selection */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">Select Table</label>
              <Select value={selectedTable} onValueChange={setSelectedTable}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a table" />
                </SelectTrigger>
                <SelectContent>
                  {tables.map(table => (
                    <SelectItem key={table.key} value={table.key}>
                      {table.key}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* SELECT Clause */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-gray-900">SELECT Columns</label>
                <Button variant="ghost" size="sm" onClick={handleSelectAll}>
                  Select All (*)
                </Button>
              </div>
              <Input value={selectColumns} onChange={e => setSelectColumns(e.target.value)} placeholder="* or column1, column2, column3" className="font-mono text-sm" />
              <p className="text-xs text-gray-500">Use * for all columns, or comma-separated list for specific columns</p>
            </div>

            {/* WHERE Clause */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">WHERE Clause (Optional)</label>
              <Textarea value={whereClause} onChange={e => setWhereClause(e.target.value)} placeholder="e.g., sales_date < '2019-01-01'" className="font-mono text-sm h-20" />
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handlePresetWhere("date_filter")}>
                  Date Filter
                </Button>
                <Button variant="outline" size="sm" onClick={() => handlePresetWhere("year_filter")}>
                  Year Filter
                </Button>
                <Button variant="outline" size="sm" onClick={() => handlePresetWhere("not_null")}>
                  NOT NULL
                </Button>
              </div>
            </div>

            {/* Target Table Name */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">
                Target Table Name <span className="text-red-600">*</span>
              </label>
              <Input value={targetTableName} onChange={e => setTargetTableName(e.target.value)} placeholder="e.g., daily_sales" />
            </div>

            {/* Preview Generated SQL */}
            {selectedTable && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-900">Preview SQL</label>
                  <Button variant="ghost" size="sm" onClick={handleCopySQL}>
                    {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                </div>
                <pre className="p-4 bg-slate-900 text-green-400 rounded-lg text-sm overflow-x-auto">{generateSQL()}</pre>
              </div>
            )}
          </TabsContent>

          {/* Raw SQL Editor Mode */}
          <TabsContent value="editor" className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">Custom SQL Query</label>
              <Textarea
                value={rawSQL}
                onChange={e => setRawSQL(e.target.value)}
                placeholder={"SELECT * FROM vehicles.daily_sales\nWHERE sales_date < '2019-01-01'"}
                className="font-mono text-sm h-48"
              />
              <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <span className="text-yellow-600 mt-0.5">💡</span>
                <div className="text-xs text-yellow-800">
                  <p className="font-semibold mb-1">Tips:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>
                      Include schema name: <code className="bg-yellow-100 px-1">vehicles.daily_sales</code>
                    </li>
                    <li>
                      <strong>Do NOT add semicolons</strong> - Backend handles query termination
                    </li>
                    <li>Add WHERE clause for historical data loads</li>
                    <li>Ensure query returns consistent column names</li>
                    <li>
                      Example: <code className="bg-yellow-100 px-1">SELECT * FROM table WHERE date &lt; '2019-01-01'</code>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Target Table Name */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">
                Target Table Name <span className="text-red-600">*</span>
              </label>
              <Input value={editorTargetTable} onChange={e => setEditorTargetTable(e.target.value)} placeholder="e.g., daily_sales" />
              <p className="text-xs text-gray-500">The bronze table name where data will be loaded</p>
            </div>

            {/* Copy Button */}
            <Button variant="outline" className="w-full" onClick={handleCopySQL}>
              {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied ? "Copied!" : "Copy SQL"}
            </Button>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-6 pt-6 border-t">
          <Button className="flex-1" onClick={handleUseQuery} disabled={mode === "builder" ? !selectedTable : !rawSQL.trim()}>
            <Check className="w-4 h-4 mr-2" />
            Add to Contract
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
