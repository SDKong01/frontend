import React from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardContent } from "./card";
import {
  Database,
  Table,
  Layers,
  Activity,
  Edit3,
  Save,
  Rocket,
  MoreHorizontal,
  Copy,
  Download,
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Zap,
  Globe,
  Box,
  BarChart3,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./dropdown-menu";
import { motion } from "framer-motion";

interface EnhancedCubeCardProps {
  readonly id: string;
  readonly name: string;
  readonly tableName: string;
  readonly schema: string;
  readonly connection: string;
  readonly status: "connected" | "disconnected" | "error" | "pending";
  readonly dimensionCount: number;
  readonly measureCount: number;
  readonly lastModified: string;
  readonly description?: string;
  readonly isActive?: boolean;
  readonly deployedAt?: string;
  readonly size?: "compact" | "standard" | "expanded";
  readonly onEdit: () => void;
  readonly onSave: () => void;
  readonly onDeploy: () => void;
  readonly onDelete?: () => void;
  readonly onDuplicate?: () => void;
  readonly onExport?: () => void;
  readonly onRefresh?: () => void;
  readonly onViewDetails?: () => void;
  readonly isLoading?: boolean;
  readonly className?: string;
}

const statusConfig = {
  connected: {
    icon: CheckCircle2,
    label: "Connected",
    className: "text-emerald-600 bg-emerald-50 border-emerald-200",
    dotColor: "bg-emerald-500",
    bgGradient: "from-emerald-50/50 to-emerald-100/30",
    borderColor: "border-emerald-200/50",
  },
  disconnected: {
    icon: XCircle,
    label: "Disconnected",
    className: "text-slate-600 bg-slate-50 border-slate-200",
    dotColor: "bg-slate-400",
    bgGradient: "from-slate-50/50 to-slate-100/30",
    borderColor: "border-slate-200/50",
  },
  error: {
    icon: AlertTriangle,
    label: "Error",
    className: "text-red-600 bg-red-50 border-red-200",
    dotColor: "bg-red-500",
    bgGradient: "from-red-50/50 to-red-100/30",
    borderColor: "border-red-200/50",
  },
  pending: {
    icon: Clock,
    label: "Connecting",
    className: "text-amber-600 bg-amber-50 border-amber-200",
    dotColor: "bg-amber-500",
    bgGradient: "from-amber-50/50 to-amber-100/30",
    borderColor: "border-amber-200/50",
  },
};

const getStatusGradient = (status: "connected" | "disconnected" | "error" | "pending"): string => {
  switch (status) {
    case "connected":
      return "from-emerald-400 to-emerald-600";
    case "error":
      return "from-red-400 to-red-600";
    case "pending":
      return "from-amber-400 to-amber-600";
    default:
      return "from-slate-300 to-slate-400";
  }
};

export function EnhancedCubeCard({
  id,
  name,
  tableName,
  schema,
  connection,
  status,
  dimensionCount,
  measureCount,
  lastModified,
  description,
  isActive = false,
  deployedAt,
  size = "standard",
  onEdit,
  onSave,
  onDeploy,
  onDelete,
  onDuplicate,
  onExport,
  onRefresh,
  onViewDetails,
  isLoading = false,
  className = "",
}: EnhancedCubeCardProps) {
  const statusInfo = statusConfig[status];
  const StatusIcon = statusInfo.icon;

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    hover: { y: -4, transition: { duration: 0.2 } },
  };

  const getCardHeight = () => {
    switch (size) {
      case "compact":
        return "h-56"; // Increased from h-48
      case "expanded":
        return "h-96"; // Increased from h-80
      default:
        return "h-72"; // Increased from h-64
    }
  };

  return (
    <motion.div variants={cardVariants} initial="hidden" animate="visible" whileHover="hover" className={`group relative ${className}`}>
      <Card className={`${getCardHeight()} border-2 ${statusInfo.borderColor} bg-gradient-to-br ${statusInfo.bgGradient} hover:shadow-xl transition-all duration-300 overflow-hidden rounded-2xl`}>
        {/* Premium Header with Gradient Overlay */}
        <div className="relative p-6 pb-4 border-b border-white/20 bg-gradient-to-r from-indigo-600/10 via-purple-600/5 to-blue-600/10">
          {/* Status Indicator Strip */}
          <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${getStatusGradient(status)}`} />

          <div className="flex items-start justify-between">
            {/* Cube Icon & Title */}
            <div className="flex items-start space-x-4 min-w-0 flex-1">
              <div className="relative">
                <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
                  <Box className="w-7 h-7 text-white" />
                </div>
                {/* Activity Pulse for Active Cubes */}
                {isActive && <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-400 rounded-full animate-pulse border-2 border-white shadow-sm" />}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <h3 className="text-xl font-bold text-slate-800 truncate group-hover:text-indigo-700 transition-colors leading-tight">{name || "Untitled Cube"}</h3>

                <div className="flex items-center space-x-3">
                  <Badge variant="outline" className={`px-3 py-1 text-xs border ${statusInfo.className} font-medium`}>
                    <div className={`w-2 h-2 rounded-full ${statusInfo.dotColor} mr-2 animate-pulse`} />
                    <StatusIcon className="w-3.5 h-3.5 mr-1.5" />
                    {statusInfo.label}
                  </Badge>

                  {isActive && (
                    <Badge className="px-3 py-1 text-xs bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0">
                      <Zap className="w-3.5 h-3.5 mr-1.5" />
                      Active
                    </Badge>
                  )}
                </div>

                {description && size !== "compact" && <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">{description}</p>}
              </div>
            </div>

            {/* Quick Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity bg-white/10 hover:bg-white/20 backdrop-blur-sm">
                  <MoreHorizontal className="w-4 h-4 text-slate-700" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white/95 backdrop-blur-sm">
                {onViewDetails && (
                  <DropdownMenuItem onClick={onViewDetails} className="text-sm">
                    <Database className="w-4 h-4 mr-2" />
                    View Details
                  </DropdownMenuItem>
                )}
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

        <CardContent className="p-6 flex-1 flex flex-col justify-between">
          {/* Technical Information Grid */}
          <div className="space-y-5 mb-6">
            <div className="grid grid-cols-1 gap-4">
              {/* Source Table */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Table className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Source Table</span>
                </div>
                <p className="text-base font-mono text-slate-900 bg-white/70 px-4 py-2.5 rounded-lg border border-white/50 shadow-sm truncate">{tableName || "Not specified"}</p>
              </div>

              {/* Schema & Connection Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <span className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Schema</span>
                  </div>
                  <p className="text-base text-slate-900 bg-white/70 px-4 py-2.5 rounded-lg border border-white/50 shadow-sm truncate">{schema || "default"}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-indigo-600" />
                    <span className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Connection</span>
                  </div>
                  <p className="text-base text-slate-900 bg-white/70 px-4 py-2.5 rounded-lg border border-white/50 shadow-sm truncate capitalize">
                    {connection === "clickhouse" || connection.toLowerCase().includes("clickhouse") ? "ClickHouse" : connection || "Auto-Connect"}
                  </p>
                </div>
              </div>
            </div>

            {/* Structure Overview */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Data Structure</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-xl text-center shadow-md hover:shadow-lg transition-shadow">
                  <div className="text-2xl font-bold">{dimensionCount}</div>
                  <div className="text-sm opacity-90 font-medium">Dimensions</div>
                </div>
                <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-4 py-3 rounded-xl text-center shadow-md hover:shadow-lg transition-shadow">
                  <div className="text-2xl font-bold">{measureCount}</div>
                  <div className="text-sm opacity-90 font-medium">Measures</div>
                </div>
              </div>
            </div>

            {/* Last Modified */}
            {size !== "compact" && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Last Modified</span>
                </div>
                <p className="text-sm text-slate-600 bg-white/50 px-3 py-2 rounded-lg border border-white/30">{lastModified}</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 mt-auto pt-2">
            <Button
              onClick={onEdit}
              variant="outline"
              size="sm"
              className="flex-1 h-10 text-sm font-medium bg-white/90 hover:bg-white border-indigo-200 text-indigo-700 hover:text-indigo-800 shadow-sm hover:shadow-md transition-all rounded-lg"
              disabled={isLoading}
            >
              <Edit3 className="w-4 h-4 mr-2" />
              Edit
            </Button>

            <Button
              onClick={onSave}
              size="sm"
              className="flex-1 h-10 text-sm font-medium bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-md hover:shadow-lg transition-all border-0 rounded-lg"
              disabled={isLoading}
            >
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>

            <Button
              onClick={onDeploy}
              size="sm"
              className="flex-1 h-10 text-sm font-medium bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg transition-all border-0 rounded-lg"
              disabled={isLoading}
            >
              <Rocket className="w-4 h-4 mr-2" />
              Deploy
            </Button>
          </div>

          {/* Deployment Status Strip */}
          {deployedAt && (
            <div className="mt-4 pt-3 border-t border-white/20">
              <div className="flex items-center space-x-2 text-sm text-slate-600 bg-emerald-50/80 px-3 py-2 rounded-lg">
                <Globe className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700 font-medium">Deployed {deployedAt}</span>
              </div>
            </div>
          )}

          {/* ClickHouse Performance Indicator */}
          {status === "connected" && (
            <div className="mt-4 pt-3 border-t border-white/20">
              <div className="flex items-center justify-between bg-gradient-to-r from-emerald-50/80 to-blue-50/80 px-3 py-2.5 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Database className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm font-medium text-slate-700">ClickHouse Ready</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm text-emerald-700 font-medium">Optimal</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
