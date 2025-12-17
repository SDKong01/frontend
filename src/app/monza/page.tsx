"use client";

import { EnhancedCubeDashboard } from "@/components/composed/monza/EnhancedCubeDashboard";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DatabaseColumn, DatabaseConnection } from "@/types/database";
import { CubeDefinition } from "@/types/monza/monza";

export default function MonzaAdministrationPage() {
  const router = useRouter();
  // const [allCubes, setAllCubes] = useState<ParsedCubeData[]>([]);
  // const [stats, setStats] = useState({
  //   cubesTotal: 0,
  //   dimensionsTotal: 0,
  //   measuresTotal: 0,
  //   activeConnections: 1,
  //   fieldsAnalyzed: 0,
  //   deployedCubes: 0,
  // });
  const [isLoading, setIsLoading] = useState(true);
  const [currentCubeId, setCurrentCubeId] = useState<string | null>(null);
  const [sourceColumns, setSourceColumns] = useState<DatabaseColumn[]>([]);
  // const [filteredColumns, setFilteredColumns] = useState<DatabaseColumn[]>([]);
  
  // Cube definition state
  const [cubeDefinition, setCubeDefinition] = useState<CubeDefinition>({
    schemaName: "",
    cubeName: "",
    tableName: "",
    dimensions: [],
    measures: [],
    calculatedMember: []
  });

  // Connection configuration
  const [connectionConfig, setConnectionConfig] = useState<DatabaseConnection>(() => {
    return {
      connectionType: "clickhouse",
      username: process.env.NEXT_PUBLIC_CLICKHOUSE_USERNAME || "default",
      password: process.env.NEXT_PUBLIC_CLICKHOUSE_PASSWORD || "",
      hostname: process.env.NEXT_PUBLIC_CLICKHOUSE_HOST || "3.150.3.160",
      port: process.env.NEXT_PUBLIC_CLICKHOUSE_PORT || "8123",
      catalog: process.env.NEXT_PUBLIC_CLICKHOUSE_CATALOG || "default",
      schema: process.env.NEXT_PUBLIC_CLICKHOUSE_SCHEMA || "default",
      authMethod: "native" as const,
      useSSL: process.env.NEXT_PUBLIC_CLICKHOUSE_USE_SSL === "true",
      useProxy: false,
      useSSH: false,
      japiProvider: "http://10.13.1.13:13080/aps/JAPI",
      olapServer: "10.13.1.13",
      application: "Vision",
      cube: "Plan1",
    };
  });

  // const [connectionStatus, setConnectionStatus] = useState<"disconnected" | "connecting" | "connected" | "error">("connected");

  useEffect(() => {
    loadCubes();
  }, []);

  const loadCubes = async () => {
    setIsLoading(true);
    try {
      // const cubesData = await getAllCubes();
      // Handle ParsedCubeData - it's likely an array directly
      // const cubesArray = Array.isArray(cubesData) ? cubesData : [cubesData];
      // setAllCubes(cubesArray);

      // Calculate stats - add type safety
      // const dimensionsTotal = cubesArray.reduce(
      //   (sum: number, cube: any) => sum + (cube.dimensions?.length || 0),
      //   0
      // );
      // const measuresTotal = cubesArray.reduce(
      //   (sum: number, cube: any) => sum + (cube.measures?.length || 0),
      //   0
      // );

      // setStats({
      //   cubesTotal: cubesArray.length,
      //   dimensionsTotal,
      //   measuresTotal,
      //   activeConnections: 1,
      //   fieldsAnalyzed: dimensionsTotal + measuresTotal,
      //   deployedCubes: cubesArray.length,
      // });
    } catch (error) {
      console.error("Failed to load cubes:", error);
      // setAllCubes([]); // Set empty array on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNewCube = () => {
    // Reset all state for a fresh cube creation
    setCurrentCubeId(null);
    localStorage.removeItem("cubeToEdit");

    // Reset cube definition to empty state
    setCubeDefinition({
      schemaName: "",
      cubeName: "",
      tableName: "",
      dimensions: [],
      measures: [],
      calculatedMember: [],
    });

    // Clear any source data
    setSourceColumns([]);
    // setFilteredColumns([]);
    
    router.push("/monza/cube-designer");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <EnhancedCubeDashboard
          currentCube={
            cubeDefinition.cubeName
              ? {
                id: currentCubeId || "current",
                name: cubeDefinition.cubeName,
                tableName: cubeDefinition.tableName || "Not specified",
                schema: cubeDefinition.schemaName || "default",
                connection: connectionConfig.connectionType || "clickhouse",
                status: "connected" as const,
                dimensionCount: cubeDefinition.dimensions.length,
                measureCount: cubeDefinition.measures.length,
                lastModified: new Date().toLocaleDateString(),
                isActive: true,
              }
              : undefined
          }
          allCubes={[
            // Current working cube
            ...(cubeDefinition.cubeName
              ? [
                {
                  id: currentCubeId || "current",
                  name: cubeDefinition.cubeName,
                  tableName: cubeDefinition.tableName || "Not specified",
                  schema: cubeDefinition.schemaName || "default",
                  connection: connectionConfig.connectionType || "clickhouse",
                  status: "connected" as const,
                  dimensionCount: cubeDefinition.dimensions.length,
                  measureCount: cubeDefinition.measures.length,
                  lastModified: new Date().toLocaleDateString(),
                  isActive: true,
                },
              ]
              : []),
          ]}
          stats={{
            cubesTotal: cubeDefinition.cubeName ? 1 : 0,
            dimensionsTotal: cubeDefinition.dimensions.length,
            measuresTotal: cubeDefinition.measures.length,
            activeConnections: 1,
            fieldsAnalyzed: sourceColumns.length,
            deployedCubes: 0,
            avgResponseTime: 250,
            dataFreshness: "2 minutes ago",
          }}
          onEditCube={() => {
            router.push("/monza/cube-designer");
          }}
          onSaveCube={() => {}}
          onDeployCube={async () => {}}
          onCreateNewCube={handleCreateNewCube}
          onRefreshData={async () => {
            try {
              await loadCubes();
              console.log("✅ Data refreshed successfully");
            } catch (error) {
              console.error("❌ Failed to refresh data:", error);
            }
          }}
          onViewReports={() => {
            router.push("/monza/report-studio");
          }}
          onManageConnections={() => {
            // Navigate to connection management section
          }}
          isLoading={isLoading}
          className="w-full"
          // Shared connection state
          connectionStatus="connected"
          connectionConfig={connectionConfig}
          sourceColumns={sourceColumns}
          onConnectionChange={async newConfig => {
            setConnectionConfig(newConfig);
          }}
          onRefreshConnection={() => {
            // Refresh connection and data analysis
          }}
        />
      </div>
    </div>
  );
}
