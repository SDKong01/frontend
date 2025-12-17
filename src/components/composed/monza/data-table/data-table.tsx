"use client";

import * as React from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronDown, Search, Filter, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { DatabaseColumn } from "@/types/database";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  onRowSelect?: (row: TData) => void;
  onAddToDimensions?: (column: DatabaseColumn) => void;
  onAddToMeasures?: (column: DatabaseColumn) => void;
  searchPlaceholder?: string;
  isLoading?: boolean;
}

export function DataTable<TData, TValue>({ columns, data, onRowSelect, onAddToDimensions, onAddToMeasures, searchPlaceholder = "Search fields...", isLoading = false }: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [globalFilter, setGlobalFilter] = React.useState("");

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
    },
  });

  const selectedColumns = table.getSelectedRowModel().rows.map(row => row.original) as DatabaseColumn[];

  return (
    <div className="w-full space-y-4">
      {/* Header Controls */}
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder={searchPlaceholder} value={globalFilter ?? ""} onChange={event => setGlobalFilter(String(event.target.value))} className="pl-8 w-[250px] lg:w-[300px]" />
          </div>

          {/* Cardinality Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filter
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[200px]">
              <DropdownMenuLabel>Filter by Cardinality</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={!columnFilters.find(filter => filter.id === "cardinality")}
                onCheckedChange={() => {
                  const filter = columnFilters.find(filter => filter.id === "cardinality");
                  if (filter) {
                    setColumnFilters(prev => prev.filter(f => f.id !== "cardinality"));
                  }
                }}
              >
                All Cardinalities
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={columnFilters.find(filter => filter.id === "cardinality" && filter.value === "low") !== undefined}
                onCheckedChange={(checked: boolean) => {
                  if (checked) {
                    setColumnFilters(prev => [...prev.filter(f => f.id !== "cardinality"), { id: "cardinality", value: "low" }]);
                  } else {
                    setColumnFilters(prev => prev.filter(f => f.id !== "cardinality"));
                  }
                }}
              >
                <Badge className="bg-green-100 text-green-800 mr-2">Low</Badge>
                Good for Dimensions
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={columnFilters.find(filter => filter.id === "cardinality" && filter.value === "medium") !== undefined}
                onCheckedChange={(checked: boolean) => {
                  if (checked) {
                    setColumnFilters(prev => [...prev.filter(f => f.id !== "cardinality"), { id: "cardinality", value: "medium" }]);
                  } else {
                    setColumnFilters(prev => prev.filter(f => f.id !== "cardinality"));
                  }
                }}
              >
                <Badge className="bg-yellow-100 text-yellow-800 mr-2">Medium</Badge>
                Moderate Cardinality
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={columnFilters.find(filter => filter.id === "cardinality" && filter.value === "high") !== undefined}
                onCheckedChange={(checked: boolean) => {
                  if (checked) {
                    setColumnFilters(prev => [...prev.filter(f => f.id !== "cardinality"), { id: "cardinality", value: "high" }]);
                  } else {
                    setColumnFilters(prev => prev.filter(f => f.id !== "cardinality"));
                  }
                }}
              >
                <Badge className="bg-red-100 text-red-800 mr-2">High</Badge>
                Good for Measures
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center space-x-2">
          {/* Bulk Actions */}
          {selectedColumns.length > 0 && (
            <div className="flex items-center space-x-2">
              {onAddToDimensions && (
                <Button variant="outline" size="sm" onClick={() => selectedColumns.forEach(col => onAddToDimensions(col))}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add to Dimensions ({selectedColumns.length})
                </Button>
              )}
              {onAddToMeasures && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const isNumericType = (dataType: string): boolean => {
                      const type = dataType.toLowerCase();
                      return (
                        type.includes("decimal") ||
                        type.includes("integer") ||
                        type.includes("int") ||
                        type.includes("bigint") ||
                        type.includes("smallint") ||
                        type.includes("tinyint") ||
                        type.includes("float") ||
                        type.includes("double") ||
                        type.includes("real") ||
                        type.includes("numeric") ||
                        type.includes("number")
                      );
                    };
                    selectedColumns.filter(col => isNumericType(col.type)).forEach(col => onAddToMeasures(col));
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add to Measures (
                  {
                    selectedColumns.filter(col => {
                      const type = col.type.toLowerCase();
                      return (
                        type.includes("decimal") ||
                        type.includes("integer") ||
                        type.includes("int") ||
                        type.includes("bigint") ||
                        type.includes("smallint") ||
                        type.includes("tinyint") ||
                        type.includes("float") ||
                        type.includes("double") ||
                        type.includes("real") ||
                        type.includes("numeric") ||
                        type.includes("number")
                      );
                    }).length
                  }
                  )
                </Button>
              )}
            </div>
          )}

          {/* Column Visibility */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                Columns
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[150px]">
              <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {table
                .getAllColumns()
                .filter(column => column.getCanHide())
                .map(column => {
                  return (
                    <DropdownMenuCheckboxItem key={column.id} className="capitalize" checked={column.getIsVisible()} onCheckedChange={(value: boolean) => column.toggleVisibility(!!value)}>
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead key={header.id} className="text-left">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span>Analyzing database fields...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="cursor-grab hover:bg-gray-50 active:cursor-grabbing"
                  draggable={true}
                  onDragStart={e => {
                    e.dataTransfer.setData("application/json", JSON.stringify(row.original));
                    e.dataTransfer.effectAllowed = "copy";
                  }}
                  onClick={() => onRowSelect?.(row.original)}
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No fields found. Connect to your database to analyze table structure.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} field(s) selected.
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            Previous
          </Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
