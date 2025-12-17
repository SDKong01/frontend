import React from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardContent } from "./card";
import { Database, Table, Layers, Activity, Edit3, Save, Rocket, MoreHorizontal, Copy, Download, Trash2, RefreshCw, CheckCircle, XCircle, Clock, AlertTriangle, Info, Settings } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./dropdown-menu";

interface CubeInfoProps {
  cubeName: string;
  tableName: string;
  schema: string;
  connection: string;
  status: "connected" | "disconnected" | "error" | "pending";
  dimensionCount: number;
  measureCount: number;
  lastModified?: string;
  onEdit: () => void;
  onSave: () => void;
  onDeploy: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onExport?: () => void;
  onRefresh?: () => void;
  isLoading?: boolean;
  className?: string;
}

const statusConfig = {
  connected: {
    icon: CheckCircle,
    label: "Connected",
    className: "text-emerald-600 bg-emerald-50 border-emerald-200",
    dotColor: "bg-emerald-500",
  },
  disconnected: {
    icon: XCircle,
    label: "Disconnected",
    className: "text-slate-600 bg-slate-50 border-slate-200",
    dotColor: "bg-slate-400",
  },
  error: {
    icon: AlertTriangle,
    label: "Error",
    className: "text-red-600 bg-red-50 border-red-200",
    dotColor: "bg-red-500",
  },
  pending: {
    icon: Clock,
    label: "Connecting",
    className: "text-amber-600 bg-amber-50 border-amber-200",
    dotColor: "bg-amber-500",
  },
};

export function CubeInfoPanel({
  cubeName,
  tableName,
  schema,
  connection,
  status,
  dimensionCount,
  measureCount,
  lastModified,
  onEdit,
  onSave,
  onDeploy,
  onDelete,
  onDuplicate,
  onExport,
  onRefresh,
  isLoading = false,
  className = "",
}: CubeInfoProps) {
  const statusInfo = statusConfig[status];
  const StatusIcon = statusInfo.icon;

  return (
    <Card className={`border-0 bg-white shadow-sm hover:shadow-md transition-all duration-200 ${className}`}>
      <CardContent className="p-0">
        {/* Header with title and status */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-indigo-50 to-blue-50">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="p-2 rounded-lg bg-indigo-100">
              <Database className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold text-indigo-900 truncate">{cubeName || "Untitled Cube"}</h3>
              <div className="flex items-center space-x-2 mt-0.5">
                <Badge variant="outline" className={`px-2 py-0.5 text-xs border ${statusInfo.className}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotColor} mr-1.5`} />
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {statusInfo.label}
                </Badge>
                {lastModified && <span className="text-xs text-slate-500">Updated {lastModified}</span>}
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex items-center space-x-2">
            <Button onClick={onEdit} variant="outline" size="sm" className="h-8 px-3 text-xs font-medium bg-white hover:bg-indigo-50 border-indigo-200 text-indigo-700" disabled={isLoading}>
              <Edit3 className="w-3.5 h-3.5 mr-1.5" />
              Edit
            </Button>

            <Button onClick={onSave} size="sm" className="h-8 px-3 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white" disabled={isLoading}>
              <Save className="w-3.5 h-3.5 mr-1.5" />
              Save
            </Button>

            <Button onClick={onDeploy} size="sm" className="h-8 px-3 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
              <Rocket className="w-3.5 h-3.5 mr-1.5" />
              Deploy
            </Button>

            {/* More Actions Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {onRefresh && (
                  <>
                    <DropdownMenuItem onClick={onRefresh} className="text-sm">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Refresh Data
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                {onDuplicate && (
                  <DropdownMenuItem onClick={onDuplicate} className="text-sm">
                    <Copy className="w-4 h-4 mr-2" />
                    Duplicate Cube
                  </DropdownMenuItem>
                )}
                {onExport && (
                  <DropdownMenuItem onClick={onExport} className="text-sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export XML
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className="text-sm">
                  <Settings className="w-4 h-4 mr-2" />
                  Properties
                </DropdownMenuItem>
                {onDelete && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onDelete} className="text-sm text-red-600">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Cube
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Compact Information Grid */}
        <div className="p-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Source Table */}
            <div className="space-y-1">
              <div className="flex items-center space-x-1.5">
                <Table className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs font-medium text-slate-600 uppercase tracking-wide">Source Table</span>
              </div>
              <p className="text-sm font-mono text-slate-900 bg-slate-50 px-2 py-1 rounded border">{tableName || "Not specified"}</p>
            </div>

            {/* Schema */}
            <div className="space-y-1">
              <div className="flex items-center space-x-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs font-medium text-slate-600 uppercase tracking-wide">Schema</span>
              </div>
              <p className="text-sm text-slate-900 bg-slate-50 px-2 py-1 rounded border">{schema || "default"}</p>
            </div>

            {/* Connection */}
            <div className="space-y-1">
              <div className="flex items-center space-x-1.5">
                <Activity className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs font-medium text-slate-600 uppercase tracking-wide">Connection</span>
              </div>
              <p className="text-sm text-slate-900 bg-slate-50 px-2 py-1 rounded border capitalize">{connection || "None"}</p>
            </div>

            {/* Dimensions & Measures */}
            <div className="space-y-1">
              <div className="flex items-center space-x-1.5">
                <Info className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs font-medium text-slate-600 uppercase tracking-wide">Structure</span>
              </div>
              <div className="flex space-x-2">
                <Badge variant="secondary" className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 border-blue-200">
                  {dimensionCount} Dims
                </Badge>
                <Badge variant="secondary" className="text-xs px-2 py-0.5 bg-green-50 text-green-700 border-green-200">
                  {measureCount} Measures
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Health Status Bar */}
        {status === "connected" && (
          <div className="px-4 pb-3">
            <div className="flex items-center space-x-2 text-xs text-slate-600">
              <div className="flex-1 bg-slate-100 rounded-full h-1 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 w-full" />
              </div>
              <span className="text-emerald-600 font-medium">System Ready</span>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="px-4 pb-3">
            <div className="flex items-center space-x-2 text-xs">
              <AlertTriangle className="w-3 h-3 text-red-500" />
              <span className="text-red-600 font-medium">Connection issues detected</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
