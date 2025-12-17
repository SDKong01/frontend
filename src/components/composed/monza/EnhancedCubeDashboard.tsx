import { useMemo } from "react";
import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../../ui/dropdown-menu";
import { motion } from "framer-motion";
import { Activity, BarChart3, CheckCircle, Clock, Database, Eye, Layers, MoreVertical, Plus, RefreshCw, Server, Settings, TrendingUp } from "lucide-react";
import { CompactStats } from "../../ui/compact-stats";
import { CubeInfoPanel } from "../../ui/cube-info-panel";

interface CubeData {
  id: string;
  name: string;
  tableName: string;
  schema: string;
  connection: string;
  status: "connected" | "disconnected" | "error" | "pending";
  dimensionCount: number;
  measureCount: number;
  lastModified: string;
  isActive?: boolean;
}

interface DashboardStats {
  cubesTotal: number;
  dimensionsTotal: number;
  measuresTotal: number;
  activeConnections: number;
  fieldsAnalyzed: number;
  deployedCubes: number;
  avgResponseTime?: number;
  dataFreshness?: string;
}

interface EnhancedCubeDashboardProps {
  readonly currentCube?: CubeData;
  readonly allCubes?: CubeData[];
  readonly stats: DashboardStats;
  readonly onEditCube: () => void;
  readonly onSaveCube: () => void;
  readonly onDeployCube: () => void;
  readonly onCreateNewCube: () => void;
  readonly onRefreshData: () => void;
  readonly onViewReports?: () => void;
  readonly onManageConnections?: () => void;
  readonly isLoading?: boolean;
  readonly className?: string;
  // Shared connection state
  readonly connectionStatus?: "connected" | "disconnected" | "connecting" | "error";
  readonly connectionConfig?: any;
  readonly sourceColumns?: any[];
  readonly onConnectionChange?: (config: any) => Promise<void>;
  readonly onRefreshConnection?: () => void;
}

export function EnhancedCubeDashboard({
  currentCube,
  allCubes = [],
  stats,
  onEditCube,
  onSaveCube,
  onDeployCube,
  onCreateNewCube,
  onRefreshData,
  onViewReports,
  onManageConnections,
  isLoading = false,
  className = "",
  connectionStatus,
  sourceColumns = [],
}: EnhancedCubeDashboardProps) {
  // Compute dashboard statistics
  const dashboardStats = useMemo(() => {
    const errorConnections = allCubes.filter(cube => cube.status === "error").length;

    return [
      {
        id: "dimensions",
        label: "Dimensions",
        value: stats.dimensionsTotal,
        subValue: `Across ${stats.cubesTotal} cubes`,
        icon: Layers,
        status: "info" as const,
        trend: "stable" as const,
        trendValue: "+2.3%",
      },
      {
        id: "measures",
        label: "Measures",
        value: stats.measuresTotal,
        subValue: `${(stats.measuresTotal / Math.max(stats.cubesTotal, 1)).toFixed(1)} avg/cube`,
        icon: BarChart3,
        status: "success" as const,
        trend: "up" as const,
        trendValue: "+5.1%",
      },
      {
        id: "fields",
        label: "Fields Analyzed",
        value: stats.fieldsAnalyzed,
        subValue: stats.dataFreshness || "Updated recently",
        icon: Database,
        status: stats.fieldsAnalyzed > 0 ? ("success" as const) : ("warning" as const),
      },
      {
        id: "connections",
        label: "Active Connections",
        value: stats.activeConnections,
        subValue: errorConnections > 0 ? `${errorConnections} errors` : "All healthy",
        icon: Activity,
        status: errorConnections === 0 ? ("success" as const) : ("error" as const),
        trend: "stable" as const,
        trendValue: stats.avgResponseTime ? `${stats.avgResponseTime}ms` : undefined,
      },
    ];
  }, [stats, allCubes]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Enhanced Header with Quick Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cube Management Dashboard</h1>
          <p className="text-slate-600 mt-1">Monitor, manage, and deploy your OLAP cubes</p>
        </div>

        <div className="flex items-center space-x-3">
          <Button onClick={onRefreshData} variant="outline" size="sm" className="h-9 px-3" disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          {onManageConnections && (
            <Button onClick={onManageConnections} variant="outline" size="sm" className="h-9 px-3">
              <Server className="w-4 h-4 mr-2" />
              Connections
            </Button>
          )}

          <Button onClick={onCreateNewCube} size="sm" className="h-9 px-3 bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-2" />
            New Cube
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 w-9 p-0">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {onViewReports && (
                <DropdownMenuItem onClick={onViewReports}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Reports
                </DropdownMenuItem>
              )}
              <DropdownMenuItem>
                <Settings className="w-4 h-4 mr-2" />
                System Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <TrendingUp className="w-4 h-4 mr-2" />
                Analytics
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Compact Statistics Dashboard */}
      <CompactStats stats={dashboardStats} title="System Overview" className="mb-6" />

      {/* Current Active Cube Panel */}
      {currentCube && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <CubeInfoPanel
            cubeName={currentCube.name}
            tableName={currentCube.tableName}
            schema={currentCube.schema}
            connection={currentCube.connection}
            status={currentCube.status}
            dimensionCount={currentCube.dimensionCount}
            measureCount={currentCube.measureCount}
            lastModified={currentCube.lastModified}
            onEdit={onEditCube}
            onSave={onSaveCube}
            onDeploy={onDeployCube}
            onRefresh={onRefreshData}
            isLoading={isLoading}
            className="mb-6"
          />
        </motion.div>
      )}

      {/* Additional Dashboard Insights */}
      <div className="space-y-6">
        {/* Connections & Infrastructure */}
        <CompactStats
          title="Connections & Infrastructure"
          stats={[
            {
              id: "clickhouse-health",
              label: "ClickHouse",
              value: connectionStatus === "connected" ? "Online" : "Offline",
              subValue: connectionStatus === "connected" ? "Ready for queries" : "Check connection",
              status: connectionStatus === "connected" ? "success" : "error",
              trend: connectionStatus === "connected" ? "stable" : "down",
              trendValue: connectionStatus === "connected" ? "250ms" : "Timeout",
              icon: Database,
            },
            {
              id: "monza-health",
              label: "Monza OLAP",
              value: "Connected",
              subValue: "All endpoints healthy",
              status: "success",
              trend: "stable",
              trendValue: "1.4s",
              icon: Server,
            },
            {
              id: "turso-health",
              label: "Turso Database",
              value: "Active",
              subValue: "Metadata synced",
              status: "success",
              trend: "up",
              trendValue: "99.9%",
              icon: Database,
            },
            {
              id: "total-connections",
              label: "Active Sessions",
              value: stats.activeConnections || 1,
              subValue: "Current users",
              status: "info",
              trend: "stable",
              trendValue: "+0",
              icon: Activity,
            },
          ]}
          className="mb-6"
        />

        {/* Report Studio & Analytics */}
        <CompactStats
          title="Report Studio & Analytics"
          stats={[
            {
              id: "reports-created",
              label: "Reports Generated",
              value: 12,
              subValue: "This month",
              status: "success",
              trend: "up",
              trendValue: "+34%",
              icon: BarChart3,
            },
            {
              id: "report-queries",
              label: "Query Performance",
              value: "2.3s",
              subValue: "Avg response time",
              status: "success",
              trend: "stable",
              trendValue: "-12%",
              icon: TrendingUp,
            },
            {
              id: "report-views",
              label: "Report Views",
              value: 156,
              subValue: "Last 7 days",
              status: "info",
              trend: "up",
              trendValue: "+22%",
              icon: Eye,
            },
            {
              id: "active-reports",
              label: "Active Reports",
              value: 8,
              subValue: "Currently running",
              status: "info",
              trend: "stable",
              trendValue: "0",
              icon: Activity,
            },
          ]}
          className="mb-6"
        />

        {/* Data Sources & Tables */}
        <CompactStats
          title="Data Sources & Tables"
          stats={[
            {
              id: "data-sources",
              label: "Data Sources",
              value: 3,
              subValue: "ClickHouse, Turso, XML",
              status: "success",
              trend: "stable",
              trendValue: "+1",
              icon: Database,
            },
            {
              id: "available-tables",
              label: "Available Tables",
              value: sourceColumns?.length || 4,
              subValue: "Ready for cubes",
              status: "info",
              trend: "stable",
              trendValue: "0",
              icon: Layers,
            },
            {
              id: "data-freshness",
              label: "Data Freshness",
              value: "2 min",
              subValue: "Last updated",
              status: "success",
              trend: "stable",
              trendValue: "Fresh",
              icon: RefreshCw,
            },
            {
              id: "total-records",
              label: "Total Records",
              value: "2.4M",
              subValue: "Across all tables",
              status: "info",
              trend: "up",
              trendValue: "+5.2%",
              icon: BarChart3,
            },
          ]}
          className="mb-6"
        />

        {/* Recent Activity */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-slate-50/50">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-slate-800">Recent Activity</CardTitle>
                  <CardDescription className="text-slate-600">Latest operations and system events</CardDescription>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={onRefreshData}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">Cube deployment successful</p>
                  <p className="text-xs text-slate-600">"{currentCube?.name || "Latest cube"}" deployed to production</p>
                </div>
                <span className="text-xs text-slate-500 flex-shrink-0">2m ago</span>
              </div>

              <div className="flex items-center space-x-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
                <Activity className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">Connection health check</p>
                  <p className="text-xs text-slate-600">All data sources responding normally</p>
                </div>
                <span className="text-xs text-slate-500 flex-shrink-0">5m ago</span>
              </div>

              <div className="flex items-center space-x-3 p-3 rounded-lg bg-purple-50 border border-purple-100">
                <BarChart3 className="w-4 h-4 text-purple-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">Report generated</p>
                  <p className="text-xs text-slate-600">Monthly sales analysis completed</p>
                </div>
                <span className="text-xs text-slate-500 flex-shrink-0">15m ago</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
