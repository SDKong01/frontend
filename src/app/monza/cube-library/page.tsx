"use client";

import { CubeLibrary } from "@/components/composed/monza/CubeLibrary";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAllCubes, deleteCubeAPI } from "@/services/monza/cubeServices";
import { toast } from "@/hooks/use-toast";
import { DatabaseColumn, DatabaseConnection } from "@/types/database";

export default function CubeLibraryPage() {
  const router = useRouter();
  const [cubes, setCubes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditCubes, setIsEditCubes] = useState<boolean>(false);
  const [sourceColumns, setSourceColumns] = useState<DatabaseColumn[]>([]);
  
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

  const [connectionStatus, setConnectionStatus] = useState<"disconnected" | "connecting" | "connected" | "error">("connected");

  useEffect(() => {
    loadCubes();
  }, []);

  const loadCubes = async () => {
    setIsLoading(true);
    try {
      const cubesData = await getAllCubes();
      // Handle the response based on the actual ParsedCubeData type
      if (Array.isArray(cubesData)) {
        setCubes(cubesData);
      } else {
        setCubes([]);
      }
    } catch (error) {
      console.error("Failed to load cubes:", error);
      setCubes([]); // Set empty array on error
      toast({
        title: "Error",
        description: "Failed to load cubes from the library",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CubeLibrary
          onEditCube={cube => {
            // Store cube data for editing and navigate to cube designer
            localStorage.setItem("cubeToEdit", JSON.stringify(cube));
            router.push("/monza/cube-designer");
          }}
          onSendToReport={() => {
            // Cube library will handle its own cube management
            router.push("/monza/report-studio");
          }}
          onCreateNew={() => {
            // Navigate to cube designer for creating new cube
            localStorage.removeItem("cubeToEdit");
            setIsEditCubes(false);
            router.push("/monza/cube-designer");
          }}
          initialCubes={[]}
        />
      </div>
    </div>
  );
}

