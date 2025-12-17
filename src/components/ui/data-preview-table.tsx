"use client";

import React, { useMemo, useRef, useState, useCallback } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import type { ColDef } from "ag-grid-community";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EyeOff, Search, Download, RotateCcw, Maximize2 } from "lucide-react";

export interface DataPreviewTableProps {
  data: any[];
  columnName: string;
  tableName: string;
  onClose?: () => void;
  maxHeight?: string;
}

export function DataPreviewTable({ data, columnName, tableName, onClose, maxHeight = "40vh" }: DataPreviewTableProps) {
  const gridRef = useRef<AgGridReact<any>>(null);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Define column defs
  const columnDefs: ColDef[] = useMemo(() => {
    if (!data || data.length === 0) return [];
    const sampleRow = data[0];
    const keys = Object.keys(sampleRow);

    const cols: ColDef[] = keys.map((key): ColDef => ({
      field: key,
      sortable: true,
      filter: true,
      resizable: true,
      minWidth: 120,
      cellRenderer: (params: any) => {
        const value = params.value;
        if (value === null || value === undefined) {
          return <span className="text-gray-400 italic text-xs">null</span>;
        }
        if (typeof value === "boolean") {
          return (
            <span className="px-1 py-0.5 rounded bg-gray-200 text-xs">
              {value.toString()}
            </span>
          );
        }
        if (typeof value === "number") {
          return <span className="font-mono text-xs">{value.toLocaleString()}</span>;
        }
        if (typeof value === "string" && value.length > 50) {
          return (
            <span title={value} className="truncate block max-w-[200px] text-xs">
              {value}
            </span>
          );
        }
        return <span className="text-xs">{String(value)}</span>;
      },
      cellClass: key === columnName ? "bg-blue-50 font-medium" : "",
    }));

    return [
      {
        headerName: "",
        checkboxSelection: true,
        headerCheckboxSelection: true,
        width: 50,
        pinned: "left",
      },
      {
        headerName: "#",
        valueGetter: (params) => params.node?.rowIndex != null ? params.node.rowIndex + 1 : "",
        width: 60,
        pinned: "left",
      },
      ...cols,
    ];
  }, [data, columnName]);


  // Quick filter for global search
  const onGlobalFilterChange = useCallback((value: string) => {
    setGlobalFilter(value);
    gridRef.current?.api.setGridOption("quickFilterText", value);
  }, []);

  // Export to CSV
  const exportCSV = (type: "all" | "selected") => {
    if (!gridRef.current) return;
    gridRef.current.api.exportDataAsCsv({
      fileName: `${tableName}_${columnName}_${type}.csv`,
      onlySelected: type === "selected",
    });
  };

  // Stats calculation
  const stats = useMemo(() => {
    if (!data || data.length === 0) return null;
    const colValues = data.map(r => r[columnName]).filter(v => v !== null && v !== undefined);
    return {
      total: data.length,
      unique: new Set(colValues).size,
      nulls: data.length - colValues.length,
      type: colValues.length > 0 ? typeof colValues[0] : "unknown",
    };
  }, [data, columnName]);

  if (!data || data.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>No Data Available</CardTitle>
          <CardDescription>
            No data found for column "{columnName}" in table "{tableName}"
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full h-full flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Data Preview: {columnName}</CardTitle>
            <CardDescription>
              Table "{tableName}" • {stats?.total.toLocaleString()} rows
            </CardDescription>
          </div>
          {onClose && (
            <Button variant="outline" size="sm" onClick={onClose}>
              <EyeOff className="w-4 h-4 mr-1" /> Close
            </Button>
          )}
        </div>

        <div className="flex items-center mt-4 space-x-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input value={globalFilter} onChange={e => onGlobalFilterChange(e.target.value)} placeholder="Search all columns..." className="pl-8 w-64" />
          </div>
          <Badge variant="outline">{data.length} rows</Badge>
          <Button variant="outline" size="sm" onClick={() => onGlobalFilterChange("")}> <RotateCcw className="w-4 h-4 mr-1" /> Reset </Button>
          <Button variant="outline" size="sm" onClick={() => setIsFullscreen(!isFullscreen)}> <Maximize2 className="w-4 h-4" /> </Button>
          <Button variant="outline" size="sm" onClick={() => exportCSV("all")}> <Download className="w-4 h-4 mr-1" /> Export All </Button>
          <Button variant="outline" size="sm" onClick={() => exportCSV("selected")}>Export Selected</Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden">
        <div className={`ag-theme-alpine w-full h-full ${isFullscreen ? "fixed inset-0 z-50 bg-white p-4" : ""}`} style={{ height: maxHeight }}>
          <AgGridReact
            ref={gridRef}
            rowData={data}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={100}
            rowSelection="multiple"
            animateRows={true}
            suppressRowClickSelection={true}
          />
        </div>
      </CardContent>
    </Card>
  );
}
