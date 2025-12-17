"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Database } from "lucide-react";
import { DatabaseColumn } from "@/types/database";

export const columns: ColumnDef<DatabaseColumn>[] = [
  {
    accessorKey: "name",
    header: "Field Name",
    cell: ({ row }) => {
      const name = row.getValue("name") as string;
      return (
        <div className="flex items-center space-x-2">
          <Database className="w-4 h-4 text-blue-500" />
          <span className="font-medium text-gray-900">{name}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "type",
    header: "Data Type",
    cell: ({ row }) => {
      const type = row.getValue("type") as string;
      const getTypeColor = (dataType: string) => {
        if (dataType.toLowerCase().includes("varchar") || dataType.toLowerCase().includes("text")) {
          return "bg-green-100 text-green-800 border-green-200";
        }
        if (dataType.toLowerCase().includes("integer") || dataType.toLowerCase().includes("decimal")) {
          return "bg-blue-100 text-blue-800 border-blue-200";
        }
        if (dataType.toLowerCase().includes("date") || dataType.toLowerCase().includes("timestamp")) {
          return "bg-purple-100 text-purple-800 border-purple-200";
        }
        return "bg-gray-100 text-gray-800 border-gray-200";
      };

      return <Badge className={`${getTypeColor(type)} border font-mono text-xs`}>{type}</Badge>;
    },
  },

  {
    accessorKey: "uniqueValues",
    header: "Unique Values",
    cell: ({ row }) => {
      const unique = row.getValue("uniqueValues") as number | undefined;
      const total = row.original.recordCount;

      if (!unique || !total) {
        return <span className="text-gray-400">-</span>;
      }

      const ratio = (unique / total) * 100;

      return (
        <div className="space-y-1">
          <span className="font-mono text-sm">{unique.toLocaleString()}</span>
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div className="bg-gradient-to-r from-green-400 to-blue-500 h-1 rounded-full" style={{ width: `${Math.min(ratio, 100)}%` }} />
          </div>
          <span className="text-xs text-gray-500">{ratio.toFixed(1)}% unique</span>
        </div>
      );
    },
  },
  {
    accessorKey: "nullPercentage",
    header: "Null %",
    cell: ({ row }) => {
      const nullPct = row.getValue("nullPercentage") as number | undefined;

      if (nullPct === undefined) {
        return <span className="text-gray-400">-</span>;
      }

      const getColor = (pct: number) => {
        if (pct === 0) return "text-green-600";
        if (pct < 5) return "text-yellow-600";
        if (pct < 20) return "text-orange-600";
        return "text-red-600";
      };

      return (
        <div className="text-center">
          <span className={`font-mono text-sm ${getColor(nullPct)}`}>{nullPct.toFixed(1)}%</span>
        </div>
      );
    },
  },
  {
    accessorKey: "cardinality",
    header: "Cardinality",
    cell: ({ row }) => {
      const cardinality = row.getValue("cardinality") as string | undefined;

      if (!cardinality) {
        return <span className="text-gray-400">-</span>;
      }

      const getCardinalityStyle = (card: string) => {
        switch (card) {
          case "low":
            return "bg-green-100 text-green-800 border-green-200";
          case "medium":
            return "bg-yellow-100 text-yellow-800 border-yellow-200";
          case "high":
            return "bg-red-100 text-red-800 border-red-200";
          default:
            return "bg-gray-100 text-gray-800 border-gray-200";
        }
      };

      const getIcon = (card: string) => {
        switch (card) {
          case "low":
            return "🎯"; // Good for dimensions
          case "medium":
            return "⚖️"; // Moderate
          case "high":
            return "📊"; // Good for measures
          default:
            return "❓";
        }
      };

      return (
        <Badge className={`${getCardinalityStyle(cardinality)} border text-xs`}>
          <span className="mr-1">{getIcon(cardinality)}</span>
          {cardinality.toUpperCase()}
        </Badge>
      );
    },
  },
  {
    id: "drag-hint",
    header: "Good for",
    cell: ({ row }) => {
      const column = row.original;
      const isNumeric = column.type.toLowerCase().includes("integer") || column.type.toLowerCase().includes("decimal");
      const isLowCardinality = column.cardinality === "low";

      return (
        <div className="text-center">
          {isLowCardinality && <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded mb-1">📊 Good for Dimensions</div>}
          {isNumeric && <div className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">🔢 Good for Measures</div>}
          {!isLowCardinality && !isNumeric && <div className="text-xs text-gray-500">Drag to use</div>}
        </div>
      );
    },
  },
];
