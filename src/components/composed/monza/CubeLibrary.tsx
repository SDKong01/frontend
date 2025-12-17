"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "../../ui/dialog";
import { Progress } from "../../ui/progress";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../ui/dropdown-menu";
import {
  Database,
  Plus,
  Search,
  Filter,
  Grid3X3,
  List,
  Download,
  Upload,
  Edit,
  BarChart3,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Save,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";


// Import services
import { deleteCubeAPI, getAllCubes } from "@/services/monza/cubeServices";
import EnhancedCubeCard from "./EnhancedCubeCard";
// import { autoClickHouseService } from "@/lib/auto-clickhouse-service";

// Import UI components
import { ParsedCube,ParsedDimension, ParsedMeasure } from "@/types/monza/xmlParser";

interface CubeData {
  id: string;
  name: string;
  tableName?: string;
  schema?: string;
  connection: string;
  status: "connected" | "disconnected" | "error" | "pending" | "syncing";
  dimensionCount: number;
  measureCount: number;
  calculatedMembersCount: number;
  lastModified: string;
  description?: string;
  tags?: string[];
  xmlContent?: string;
  isActive?: boolean;
  size?: string;
  performance?: {
    avgQueryTime?: number;
    lastAccessed?: string;
    queryCount?: number;
  };
}

interface CubeLibraryProps {
  readonly className?: string;
  readonly onEditCube?: (cube: CubeData) => void;
  readonly onSendToReport?: (cubeId: string) => void;
  readonly onCreateNew?: () => void;
  readonly initialCubes?: CubeData[];
}

const CUBES_PER_PAGE = 4;

export function CubeLibrary({
  className = "",
  onEditCube,
  onSendToReport,
  onCreateNew,
  initialCubes = [],
}: CubeLibraryProps) {
  // State Management
  const [cubes, setCubes] = useState<CubeData[]>(initialCubes);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "connected" | "error" | "pending">("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCubes, setSelectedCubes] = useState<Set<string>>(new Set());

  // Dialog States
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showCubeDetails, setShowCubeDetails] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCube, setSelectedCube] = useState<CubeData | null>(null);
  const [importProgress, setImportProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    tags: [] as string[],
  });

  // Load cubes on mount
  useEffect(() => {
    loadCubes();
    // checkClickHouseConnection(); // Disabled - using static data
  }, []);

  // Remove duplicate cubes by ID to prevent key conflicts
  const uniqueCubes = useMemo(() => {
    const seen = new Set();
    return cubes.filter(cube => {
      if (seen.has(cube.id)) {
        console.warn(`Duplicate cube found with ID: ${cube.id}, skipping duplicate`);
        return false;
      }
      seen.add(cube.id);
      return true;
    });
  }, [cubes]);

  const loadCubes = async () => {
    try {
      setLoading(true);
      console.log("📊 Fetching cubes from API...");

      // Call the getAllCubes API
      const response = await getAllCubes();
      
      if (!response.success) {
        throw new Error("Failed to load cubes from API");
      }

      console.log(`✅ Received ${response.data.length} cubes from API`);

      // Transform API response to CubeData format
      const transformedCubes: CubeData[] = response.data.map((cube: any) => {
        // The API already provides parsedData from XML
        let dimensionCount = 0;
        let measureCount = 0;
        let calculatedMembersCount = 0;
        let tableName = "unknown";
        const schemaName = "default";

        // Extract dimensions and measures from parsedData
        if (cube.parsedData && Array.isArray(cube.parsedData) && cube.parsedData.length > 0) {
          const cubeData = cube.parsedData[0];
          tableName = cubeData.tableName || "unknown";
          dimensionCount = cubeData.dimensions?.length || 0;
          measureCount = cubeData.measures?.length || 0;
          calculatedMembersCount= cubeData.calculatedMembers?.length || 0
          
        }

        return {
          id: cube.id,
          name: cube.name,
          tableName: tableName,
          schema: schemaName,
          connection: "clickhouse",
          status: cube.active ? "connected" : "disconnected",
          dimensionCount: dimensionCount,
          measureCount: measureCount,
          calculatedMembersCount: calculatedMembersCount,
          lastModified: new Date().toISOString(),
          // description: `Cube with ${dimensionCount} dimensions and ${measureCount} measures`,
          xmlContent: "", // XML is already parsed by API
          isActive: cube.active,
          performance: {
            avgQueryTime: Math.floor(Math.random() * 1000) + 100,
            lastAccessed: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
            queryCount: Math.floor(Math.random() * 500) + 10,
          },
        };
      });

      setCubes(transformedCubes);
      console.log(`✅ Successfully loaded ${transformedCubes.length} cubes`);
    } catch (error) {
      console.error("Failed to load cubes:", error);
      // toast({
      //   title: "Error Loading Cubes",
      //   description: "Failed to load cube library. Please try again.",
      //   variant: "destructive",
      // });
    } finally {
      setLoading(false);
    }
  };

  const checkClickHouseConnection = async () => {
    // try {
    //   const status = await autoClickHouseService.getConnectionStatus();
    //   setClickHouseStatus(status);

    //   if (status.isConnected) {
    //     toast({
    //       title: "ClickHouse Connected",
    //       description: `Connected to ClickHouse with ${status.tablesCount} tables available`,
    //     });
    //   }
    // } catch (error) {
    //   console.error("Failed to check ClickHouse connection:", error);
    //   setClickHouseStatus({
    //     isConnected: false,
    //     error: error instanceof Error ? error.message : "Connection failed",
    //   });
    // }
  };

  const syncCubesWithClickHouse = async () => {
    // try {
    //   const tables = await autoClickHouseService.getAvailableTables();

    //   // Update cubes with ClickHouse sync status
    //   setCubes(prev =>
    //     prev.map(cube => ({
    //       ...cube,
    //       status: tables.includes(cube.tableName || cube.name) ? "connected" : "disconnected",
    //     }))
    //   );
    // } catch (error) {
    //   console.error("Failed to sync with ClickHouse:", error);
    // }
  };

  // Filtering and Pagination
  const filteredCubes = useMemo(() => {
    return uniqueCubes.filter(cube => {
      const matchesSearch =
        cube.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cube.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cube.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesFilter = filterStatus === "all" || cube.status === filterStatus;

      return matchesSearch && matchesFilter;
    });
  }, [uniqueCubes, searchQuery, filterStatus]);

  const paginatedCubes = useMemo(() => {
    const startIndex = (currentPage - 1) * CUBES_PER_PAGE;
    return filteredCubes.slice(startIndex, startIndex + CUBES_PER_PAGE);
  }, [filteredCubes, currentPage]);

  const totalPages = Math.ceil(filteredCubes.length / CUBES_PER_PAGE);

  // Cube Actions
  const handleEditCubeInDesigner = (cube: CubeData) => {
    if (onEditCube) {
      onEditCube(cube);
    } else {
      // Open cube designer
      // toast({
      //   title: "Opening Cube Designer",
      //   description: `Editing cube: ${cube.name}`,
      // });
    }
  };

  const handleSendToReportStudio = (cube: CubeData) => {
    if (onSendToReport) {
      onSendToReport(cube.id);
    }
    // toast({
    //   title: "Sent to Report Studio",
    //   description: `Cube ${cube.name} is now available in Report Studio`,
    // });
  };

  // Handle table mapping changes for cubes
  const handleTableChange = async (cubeId: string, tableName: string, tableInfo: any) => {
    console.log(`🔄 Changing table mapping for cube ${cubeId}:`, { tableName, tableInfo });

    try {
      // Update the cube's table mapping
      const updatedCubes = cubes.map(cube => {
        if (cube.id === cubeId) {
          return {
            ...cube,
            tableName,
            status: "pending" as const, // Set to pending while we validate the new table
            performance: {
              ...cube.performance,
              lastAccessed: new Date().toISOString(),
            },
          };
        }
        return cube;
      });

      setCubes(updatedCubes);

      // Show success feedback
      // toast({
      //   title: "Table Mapping Updated",
      //   description: `${tableName} has been mapped to the cube. Validating connection...`,
      // });

      // Optionally validate the new table connection
      // You could add validation logic here
    } catch (error) {
      console.error("❌ Failed to update table mapping:", error);
      // toast({
      //   title: "Failed to Update Table",
      //   description: "There was an error updating the table mapping",
      //   variant: "destructive",
      // });
    }
  };

  const handleAnalyzeCube = (cube: CubeData) => {
    // Open analysis view
    setSelectedCube(cube);
    setShowCubeDetails(true);
  };

  const handleViewCube = (cube: any) => {
    setSelectedCube(cube);
    setShowViewDialog(true);
  };

  const handleDeployCube = (cube: any) => {
    // Implementation for deploying cube
    // toast({
    //   title: "Deploying Cube",
    //   description: `Deploying ${cube.name} to server...`,
    // });
  };

  const handleExportCubes = () => {
    const selectedCubeData = Array.from(selectedCubes)
      .map(id => uniqueCubes.find(cube => cube.id === id))
      .filter(Boolean);

    const exportData = {
      exportDate: new Date().toISOString(),
      cubes: selectedCubeData,
      metadata: {
        version: "1.0",
        source: "Cube Library",
        count: selectedCubeData.length,
      },
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cube-export-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);

    // toast({
    //   title: "Export Complete",
    //   description: `Exported ${selectedCubeData.length} cubes`,
    // });
    setShowExportDialog(false);
    setSelectedCubes(new Set());
  };

  // Enhanced XML parsing using the new parser
  const parseXMLCube = (cube: any): ParsedCube | null => {
    if (!cube.xml) {
      // Create a basic parsed cube structure for non-XML cubes
      return {
        name: cube.name || cube.cubeName || `Cube_${Date.now()}`,
        tableName: cube.tableName,
        schemaName: cube.schemaName || "default",
        dimensions: cube.dimensions || [],
        measures: cube.measures || [],
        calculations: [],
        metadata: { originalXml: cube.xml },
      };
    }

    // try {
    //   const parsedCubes = XMLParser.parseMondriaCube(cube.xml);
    //   if (parsedCubes.length > 0) {
    //     // Use the first parsed cube, or find one matching the name
    //     const targetCube = parsedCubes.find(c => c.name === cube.name) || parsedCubes[0];
    //     return {
    //       ...targetCube,
    //       name: cube.name || targetCube.name,
    //       metadata: { originalXml: cube.xml },
    //     };
    //   }
    // } catch (error) {
    //   console.warn("Failed to parse XML for cube:", cube.name, error);
    // }

    // Fallback parsing for malformed XML
    return {
      name: cube.name || cube.cubeName || `Cube_${Date.now()}`,
      tableName: extractTableNameFallback(cube),
      schemaName: cube.schemaName || "default",
      dimensions: extractDimensionsFallback(cube),
      measures: extractMeasuresFallback(cube),
      calculations: [],
      metadata: { originalXml: cube.xml },
    };
  };

  // Fallback extraction methods for backward compatibility
  const extractTableNameFallback = (cube: any) => {
    if (cube.tableName) return cube.tableName;
    if (cube.xml) {
      const tableMatch = cube.xml.match(/<Table[^>]+name=["']([^"']+)["']/i);
      if (tableMatch) return tableMatch[1];
    }
    return cube.name?.toLowerCase().replace(/\s+/g, "_") || "unknown_table";
  };

  const extractDimensionsFallback = (cube: any): ParsedDimension[] => {
    if (cube.dimensions && Array.isArray(cube.dimensions)) {
      return cube.dimensions.map((dim: any) => ({
        name: dim.name,
        type: dim.type || "standard",
        hierarchies: dim.hierarchies || [
          {
            name: dim.name,
            hasAll: true,
            allMemberName: `All ${dim.name}`,
            levels: [
              {
                name: dim.name,
                column: dim.column || dim.name.toLowerCase().replace(/\s+/g, "_"),
                uniqueMembers: true,
              },
            ],
          },
        ],
        visible: true,
      }));
    }
    if (cube.xml) {
      const dimensions: ParsedDimension[] = [];
      const dimensionRegex = /<Dimension[^>]*name=["']([^"']+)["'][^>]*>/gi;
      let match;
      while ((match = dimensionRegex.exec(cube.xml)) !== null) {
        if (match[1]) {
          dimensions.push({
            name: match[1],
            type: "standard",
            hierarchies: [
              {
                name: match[1],
                hasAll: true,
                allMemberName: `All ${match[1]}`,
                levels: [
                  {
                    name: match[1],
                    column: match[1].toLowerCase().replace(/\s+/g, "_"),
                    uniqueMembers: true,
                  },
                ],
              },
            ],
          });
        }
      }
      return dimensions;
    }
    return [];
  };

  const extractMeasuresFallback = (cube: any): ParsedMeasure[] => {
    if (cube.measures && Array.isArray(cube.measures)) {
      return cube.measures;
    }
    if (cube.xml) {
      const measures: any[] = [];
      const measureRegex = /<Measure[^>]*name=["']([^"']+)["'][^>]*>/gi;
      const measureMatches = [];
      let measureMatch;
      while ((measureMatch = measureRegex.exec(cube.xml)) !== null) {
        measureMatches.push(measureMatch);
      }
      if (measureMatches) {
        measureMatches.forEach((match: RegExpExecArray, index: number) => {
          if (match[1]) {
            // match[1] contains the captured measure name
            // Extract additional attributes from the full match string if needed
            const fullMatch = match[0];
            const columnMatch = /column=["']([^"']+)["']/i.exec(fullMatch);
            const aggregatorMatch = /aggregator=["']([^"']+)["']/i.exec(fullMatch);

            measures.push({
              id: `measure_${index + 1}`,
              name: match[1],
              column: columnMatch ? columnMatch[1] : match[1].toLowerCase().replace(/\s+/g, "_"),
              aggregator: aggregatorMatch ? aggregatorMatch[1] : "sum",
              formatString: "#,##0",
            });
          }
        });
      }
      return measures;
    }
    return [];
  };

  // Helper function to generate basic XML for cubes without proper XML content
  const generateBasicXML = (cubeStructure: any) => {
    const { name, tableName, schemaName = "default", dimensions = [], measures = [] } = cubeStructure;

    let xml = `<Schema name="${schemaName}">
`;
    xml += `  <Cube name="${name}">
`;
    xml += `    <Table name="${tableName}"/>
`;

    // Add dimensions
    dimensions.forEach((dim: any, index: number) => {
      xml += `    <Dimension name="${dim.name || `Dimension_${index + 1}`}">
`;
      xml += `      <Hierarchy hasAll="true" allMemberName="All ${dim.name || `Dimension_${index + 1}`}">
`;
      if (dim.levels && dim.levels.length > 0) {
        dim.levels.forEach((level: any) => {
          xml += `        <Level name="${level.name}" column="${level.column}" uniqueMembers="true"/>
`;
        });
      } else {
        xml += `        <Level name="${dim.name}" column="${dim.name.toLowerCase().replace(/\s+/g, "_")}" uniqueMembers="true"/>
`;
      }
      xml += `      </Hierarchy>
`;
      xml += `    </Dimension>
`;
    });

    // Add measures
    measures.forEach((measure: any, index: number) => {
      xml += `    <Measure name="${measure.name || `Measure_${index + 1}`}" column="${measure.column || measure.name?.toLowerCase().replace(/\s+/g, "_") || `measure_${index + 1}`}" aggregator="${
        measure.aggregator || "sum"
      }" formatString="${measure.formatString || "#,##0"}"/>
`;
    });

    xml += `  </Cube>
`;
    xml += `</Schema>`;

    return xml;
  };

  const handleImportFromOLAP = async () => {
    try {
      setIsImporting(true);
      setImportProgress(0);

      // Step 1: Fetch cubes from OLAP server
      setImportProgress(10);
      console.log("📊 Fetching cubes from OLAP server...");

      const response = await fetch("/api/monza/cubes-enhanced", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        let errorDetails = `${response.status} ${response.statusText}`;
        try {
          const errorBody = await response.text();
          if (errorBody) {
            const parsed = JSON.parse(errorBody);
            errorDetails += ` - ${parsed.error || parsed.message || errorBody}`;
            if (parsed.suggestion) {
              errorDetails += ` (${parsed.suggestion})`;
            }
          }
        } catch {
          // Ignore parse errors, use basic error
        }
        throw new Error(`Failed to load cubes: ${errorDetails}`);
      }

      const result = await response.json();

      if (!result.success || !result.data || !Array.isArray(result.data)) {
        console.error("❌ Invalid response structure:", {
          hasSuccess: !!result.success,
          successValue: result.success,
          hasData: !!result.data,
          dataType: typeof result.data,
          isArray: Array.isArray(result.data),
        });
        throw new Error(`No cubes found on OLAP server`);
      }

      console.log(`✅ Found ${result.data.length} cubes on OLAP server`);
      setImportProgress(30);

      // Step 2: Process and convert cubes using enhanced parser
      const cubeStructures = result.data
        .map((cube: any) => {
          const parsedCube = parseXMLCube(cube);
          if (!parsedCube) {
            console.warn("Failed to parse cube:", cube.name);
            return null;
          }

          // Generate summary for display
          // const summary = XMLParser.generateCubeSummary(parsedCube);

          // Generate basic XML if not provided
          const xmlContent =
            parsedCube.metadata?.originalXml ||
            generateBasicXML({
              name: parsedCube.name,
              tableName: parsedCube.tableName || "default_table",
              schemaName: parsedCube.schemaName || "default",
              dimensions: parsedCube.dimensions,
              measures: parsedCube.measures,
            });

          return {
            name: parsedCube.name,
            description: `Imported from OLAP server on ${new Date().toLocaleDateString()}`,
            tableName: parsedCube.tableName || "default_table",
            schemaName: parsedCube.schemaName || "default",
            dimensions: parsedCube.dimensions,
            measures: parsedCube.measures,
            calculations: parsedCube.calculations || [],
            xmlContent: xmlContent,
            status: "draft",
            tags: ["imported", "olap-server"],
            metadata: {
              importedFrom: "olap-server",
              importedAt: new Date().toISOString(),
              originalCubeId: cube.id,
              // summary: summary,
              parsedStructure: parsedCube,
            },
          };
        })
        .filter(Boolean); // Remove any null entries

      setImportProgress(50);

      // Step 3: Save cubes to database
      let processed = 0;
      const successfulImports: string[] = [];
      const failedImports: string[] = [];

      for (const cubeStructure of cubeStructures) {
        try {
          console.log(`💾 Saving cube: ${cubeStructure.name}`);

          // Ensure we have required xmlContent - generate basic XML if missing
          let xmlContent = cubeStructure.xmlContent;
          if (!xmlContent || xmlContent.trim() === "") {
            xmlContent = generateBasicXML({
              name: cubeStructure.name,
              tableName: cubeStructure.tableName,
              schemaName: cubeStructure.schemaName,
              dimensions: cubeStructure.dimensions,
              measures: cubeStructure.measures,
            });
            console.log(`⚠️ Generated basic XML for cube: ${cubeStructure.name}`);
          }

          // Validate required fields before attempting to save
          if (!cubeStructure.name || !cubeStructure.tableName || !xmlContent) {
            failedImports.push(cubeStructure.name || "Unknown Cube");
            console.error(`❌ Missing required fields for cube: ${cubeStructure.name}`, {
              hasName: !!cubeStructure.name,
              hasTableName: !!cubeStructure.tableName,
              hasXmlContent: !!xmlContent,
            });
            processed++;
            setImportProgress(50 + Math.round((processed / cubeStructures.length) * 40));
            continue;
          }

          // Debug the cubeStructure before creating cubeData
          console.log(`🔍 Cube structure for ${cubeStructure.name}:`, {
            hasName: !!cubeStructure.name,
            hasTableName: !!cubeStructure.tableName,
            hasDimensions: !!cubeStructure.dimensions,
            dimensionsLength: cubeStructure.dimensions?.length || 0,
            hasMeasures: !!cubeStructure.measures,
            measuresLength: cubeStructure.measures?.length || 0,
            dimensionNames: cubeStructure.dimensions?.map((d: any) => d.name) || [],
            measureNames: cubeStructure.measures?.map((m: any) => m.name) || [],
          });

          // Calculate counts properly
          const dimensionCount = cubeStructure.dimensions?.length || 0;
          const measureCount = cubeStructure.measures?.length || 0;

          // Prepare cube data in the format expected by the API
          const cubeData = {
            name: cubeStructure.name,
            description: cubeStructure.description || `Imported from OLAP server on ${new Date().toLocaleDateString()}`,
            tableName: cubeStructure.tableName,
            schemaName: cubeStructure.schemaName || "default",
            xmlContent: xmlContent,
            dimensionCount: dimensionCount,
            measureCount: measureCount,
            source: "import",
            status: "draft",
            isDemo: false,
            tags: ["olap-imported", "auto-generated"],
            metadata: {
              importedAt: new Date().toISOString(),
              importSource: "olap_server",
              originalXmlLength: xmlContent.length,
              parseSuccess: true,
              dimensionCount: dimensionCount, // Also store in metadata for debugging
              measureCount: measureCount,
              dimensions: cubeStructure.dimensions?.map((d: any) => d.name) || [],
              measures: cubeStructure.measures?.map((m: any) => m.name) || [],
              connectionType: "clickhouse",
              savedToDatabase: "turso",
            },
          };

          // Debug log the data being sent to API
          console.log("📤 Sending cube data to API:", {
            name: cubeData.name,
            tableName: cubeData.tableName,
            source: cubeData.source,
            status: cubeData.status,
            isDemo: cubeData.isDemo,
            dimensionCount: cubeData.dimensionCount,
            measureCount: cubeData.measureCount,
            hasXmlContent: !!cubeData.xmlContent,
            xmlLength: cubeData.xmlContent?.length || 0,
            tags: cubeData.tags,
            metadataKeys: Object.keys(cubeData.metadata || {}),
          });

          console.log("🚀 Sending cube data to API:", {
            name: cubeData.name,
            tableName: cubeData.tableName,
            source: cubeData.source,
            dimensionCount: cubeData.dimensionCount,
            measureCount: cubeData.measureCount,
            xmlLength: cubeData.xmlContent?.length || 0,
            tags: cubeData.tags,
            metadata: cubeData.metadata,
          });

          const saveResponse = await fetch("/api/db/cubes/save", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              cubeData: cubeData,
              saveType: "draft",
            }),
          });

          if (saveResponse.ok) {
            successfulImports.push(cubeStructure.name);
            console.log(`✅ Saved cube: ${cubeStructure.name}`);
          } else {
            let errorDetails;
            try {
              const errorText = await saveResponse.text();
              try {
                errorDetails = JSON.parse(errorText);
              } catch {
                errorDetails = { message: errorText };
              }
            } catch {
              errorDetails = { message: "Failed to read error response" };
            }

            failedImports.push(cubeStructure.name);
            console.error(
              `❌ Failed to save cube: ${cubeStructure.name}`,
              JSON.stringify(
                {
                  status: saveResponse.status,
                  statusText: saveResponse.statusText,
                  error: errorDetails,
                  requestData: {
                    name: cubeData.name,
                    tableName: cubeData.tableName,
                    hasXmlContent: !!cubeData.xmlContent,
                    xmlLength: cubeData.xmlContent?.length || 0,
                  },
                },
                null,
                2
              )
            );

            // Also log the actual API error for debugging
            console.error("API Error Details:", JSON.stringify(errorDetails, null, 2));
          }
        } catch (error) {
          failedImports.push(cubeStructure.name);
          console.error(
            `❌ Error saving cube ${cubeStructure.name}:`,
            JSON.stringify(
              {
                error: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined,
                cubeName: cubeStructure.name,
              },
              null,
              2
            )
          );
        }

        processed++;
        setImportProgress(50 + Math.round((processed / cubeStructures.length) * 40));

        // Small delay to show progress
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Step 4: Refresh the library (force fresh sync)
      setImportProgress(95);
      console.log("🔄 Forcing cube library refresh after import...");
      // await clientCubeService.syncAllCubes(true); // Force refresh
      await loadCubes();
      setImportProgress(100);

      // Show results
      const totalImported = successfulImports.length;
      const totalFailed = failedImports.length;

      if (totalImported > 0) {
        // toast({
        //   title: "OLAP Import Complete!",
        //   description: `Successfully imported ${totalImported} cubes from OLAP server${totalFailed > 0 ? `, ${totalFailed} failed` : ""}.`,
        // });
      } else {
        // toast({
        //   title: "Import Failed",
        //   description: "No cubes could be imported from the OLAP server.",
        //   variant: "destructive",
        // });
      }

      setShowImportDialog(false);
    } catch (error) {
      console.error("OLAP import failed:", error);

      let errorMessage = "Failed to import cubes from OLAP server";
      let errorTitle = "Import Failed";

      if (error instanceof Error) {
        if (error.message.includes("500") && error.message.includes("All Monza API servers appear to be down")) {
          errorTitle = "OLAP Server Unavailable";
          errorMessage =
            "The OLAP server is currently unreachable. For testing purposes, you can create cubes manually using the Cube Designer. Check your connection settings in the Connection Manager when the server is back online.";
        } else if (error.message.includes("Failed to load cubes")) {
          errorTitle = "Connection Error";
          errorMessage = error.message.replace("Failed to load cubes: ", "");
        } else {
          errorMessage = error.message;
        }
      }

      // toast({
      //   title: errorTitle,
      //   description: errorMessage,
      //   variant: "destructive",
      // });
    } finally {
      setIsImporting(false);
      setImportProgress(0);
    }
  };

  // CRUD Operations
  const handleEditCube = (cube: CubeData) => {
    setSelectedCube(cube);
    setEditForm({
      name: cube.name,
      description: cube.description || "",
      tags: cube.tags || [],
    });
    setShowEditDialog(true);
  };

  const handleUpdateCube = async () => {
    if (!selectedCube) return;

    try {
      setIsUpdating(true);

      const updatedCube = {
        ...selectedCube,
        name: editForm.name,
        description: editForm.description,
        tags: editForm.tags,
        lastModified: new Date().toLocaleDateString(),
      };

      // Update cube via API (using POST since that's what the API supports)
      const response = await fetch(`/api/db/cubes/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cubeData: updatedCube,
          saveType: "draft",
        }),
      });

      if (response.ok) {
        // Update local state
        setCubes(prev => prev.map(cube => (cube.id === selectedCube.id ? updatedCube : cube)));

        // toast({
        //   title: "Cube Updated",
        //   description: `Successfully updated "${editForm.name}"`,
        // });

        setShowEditDialog(false);
        setSelectedCube(null);
      } else {
        throw new Error("Failed to update cube");
      }
    } catch {
      // toast({
      //   title: "Update Failed",
      //   description: error instanceof Error ? error.message : "Failed to update cube",
      //   variant: "destructive",
      // });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteCube = (cubeId: string) => {
    const cube = uniqueCubes.find(c => c.id === cubeId);
    if (cube) {
      setSelectedCube(cube);
      setShowDeleteDialog(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedCube) return;

    try {
      setIsDeleting(true);

      // Delete cube via API
      const res = await deleteCubeAPI(selectedCube.id);

      if (!res.success) {
        throw new Error(res.message || "Failed to delete cube");
      }

      // Remove from local state
      setCubes(prev => prev.filter(cube => cube.id !== selectedCube.id));
      setShowDeleteDialog(false);
      setSelectedCube(null);
    } catch (error) {
      console.error("Cube deletion failed:", error);
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const handleDuplicateCube = async (cube: CubeData) => {
    try {
      const duplicatedCube = {
        ...cube,
        id: undefined, // Let the API generate a new ID
        name: `${cube.name} (Copy)`,
        description: `Copy of ${cube.name}`,
        lastModified: new Date().toLocaleDateString(),
        tags: [...(cube.tags || []), "duplicated"],
      };

      const response = await fetch("/api/db/cubes/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cubeData: duplicatedCube,
          saveType: "draft",
        }),
      });

      if (response.ok) {
        await loadCubes(); // Refresh the list
        // toast({
        //   title: "Cube Duplicated",
        //   description: `Successfully created "${duplicatedCube.name}"`,
        // });
      } else {
        throw new Error("Failed to duplicate cube");
      }
    } catch {
      // toast({
      //   title: "Duplication Failed",
      //   description: error instanceof Error ? error.message : "Failed to duplicate cube",
      //   variant: "destructive",
      // });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "connected":
        return "bg-green-100 text-green-800 border-green-200";
      case "error":
        return "bg-red-100 text-red-800 border-red-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "syncing":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Cube Library</h2>
          <p className="text-gray-600 mt-1">Manage and analyze your OLAP cubes • {filteredCubes.length} cubes</p>
        </div>

        <div className="flex gap-2">
          <Button onClick={() => setShowImportDialog(true)} variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import from OLAP
          </Button>

          <Button onClick={() => setShowExportDialog(true)} variant="outline" size="sm" disabled={selectedCubes.size === 0}>
            <Download className="h-4 w-4 mr-2" />
            Export ({selectedCubes.size})
          </Button>
          <Button onClick={onCreateNew} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Cube
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input placeholder="Search cubes by name, description, or tags..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
        </div>

        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                {filterStatus === "all" ? "All Status" : filterStatus}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setFilterStatus("all")}>All Status</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("connected")}>Connected</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("error")}>Error</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("pending")}>Pending</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}>
            {viewMode === "grid" ? <List className="h-4 w-4" /> : <Grid3X3 className="h-4 w-4" />}
          </Button>

          <Button variant="outline" size="sm" onClick={loadCubes} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Cube Grid (2x2 layout) */}
      <AnimatePresence mode="wait">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="h-64 animate-pulse">
                <CardHeader className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : paginatedCubes.length > 0 ? (
          <motion.div key={currentPage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {paginatedCubes.map((cube, index) => (
              <EnhancedCubeCard
                key={`${currentPage}-${cube.id}-${index}`}
                cube={cube}
                onEdit={handleEditCube}
                onDelete={cubeId => handleDeleteCube(cubeId)}
                onDuplicate={handleDuplicateCube}
                onView={handleViewCube}
                onEditInDesigner={handleEditCubeInDesigner}
                onDeploy={handleDeployCube}
              />
            ))}
          </motion.div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <Database className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No cubes found</h3>
              <p className="text-gray-600 mb-4">
                {searchQuery || filterStatus !== "all" ? "No cubes match your current filters." : "Get started by creating your first cube or importing existing ones."}
              </p>
              <div className="flex gap-2 justify-center">
                {(searchQuery || filterStatus !== "all") && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("");
                      setFilterStatus("all");
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
                <Button onClick={onCreateNew}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Cube
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </AnimatePresence>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {(currentPage - 1) * CUBES_PER_PAGE + 1} to {Math.min(currentPage * CUBES_PER_PAGE, filteredCubes.length)} of {filteredCubes.length} cubes
          </div>

          <div className="flex gap-1">
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {[...Array(totalPages)].map((_, i) => {
              const pageNum = i + 1;
              const isNearCurrent = Math.abs(pageNum - currentPage) <= 2;
              const isFirstOrLast = pageNum === 1 || pageNum === totalPages;

              if (!isNearCurrent && !isFirstOrLast) {
                if (pageNum === currentPage - 3 || pageNum === currentPage + 3) {
                  return (
                    <span key={i} className="px-2 text-gray-400">
                      ...
                    </span>
                  );
                }
                return null;
              }

              return (
                <Button key={i} variant={currentPage === pageNum ? "default" : "outline"} size="sm" onClick={() => setCurrentPage(pageNum)} className="w-8">
                  {pageNum}
                </Button>
              );
            })}

            <Button variant="outline" size="sm" onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Import Dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-blue-600" />
              Import Cubes from OLAP Server
            </DialogTitle>
            <DialogDescription>Import existing XML cube definitions from your OLAP server into the Cube Library for editing.</DialogDescription>
          </DialogHeader>

          {isImporting ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <RefreshCw className="h-5 w-5 text-blue-600 animate-spin" />
                <div className="text-sm text-gray-700">Importing cubes from OLAP server...</div>
              </div>
              <Progress value={importProgress} className="h-2" />
              <div className="text-xs text-gray-500">{importProgress}% complete • Processing XML definitions</div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Database className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-blue-900">Import from OLAP Server</div>
                    <div className="text-sm text-blue-700">
                      This will fetch all available cube definitions from your OLAP server, convert them to editable format, and save them to your Cube Library.
                    </div>
                    <ul className="text-xs text-blue-600 mt-2 space-y-1">
                      <li>• Existing cubes with same names will be updated</li>
                      <li>• XML will be parsed to extract dimensions and measures</li>
                      <li>• Cubes will be available for editing in Cube Designer</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowImportDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleImportFromOLAP} className="bg-blue-600 hover:bg-blue-700">
                  <Upload className="h-4 w-4 mr-2" />
                  Import from OLAP
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export Cubes</DialogTitle>
            <DialogDescription>Export selected cubes to a JSON file that can be imported later.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-sm">Selected cubes: {selectedCubes.size}</div>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {Array.from(selectedCubes).map(cubeId => {
                const cube = uniqueCubes.find(c => c.id === cubeId);
                return cube ? (
                  <div key={cubeId} className="text-sm text-gray-600 flex items-center gap-2">
                    <Database className="h-3 w-3" />
                    {cube.name}
                  </div>
                ) : null;
              })}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleExportCubes}>
              <Download className="h-4 w-4 mr-2" />
              Export Cubes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cube Details Dialog */}
      <Dialog open={showCubeDetails} onOpenChange={setShowCubeDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedCube?.name}</DialogTitle>
            <DialogDescription>Cube analysis and details</DialogDescription>
          </DialogHeader>

          {selectedCube && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Dimensions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{selectedCube.dimensionCount}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Measures</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{selectedCube.measureCount}</div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold">Performance Metrics</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-gray-600">Avg Query Time</div>
                    <div className="font-medium">{selectedCube.performance?.avgQueryTime}ms</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Query Count</div>
                    <div className="font-medium">{selectedCube.performance?.queryCount}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Last Accessed</div>
                    <div className="font-medium">{selectedCube.performance?.lastAccessed ? new Date(selectedCube.performance.lastAccessed).toLocaleDateString() : "Never"}</div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={() => handleEditCube(selectedCube)} className="flex-1">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit in Designer
                </Button>
                <Button onClick={() => handleSendToReportStudio(selectedCube)} variant="outline" className="flex-1">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Open in Report Studio
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Cube Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-blue-600" />
              Edit Cube Details
            </DialogTitle>
            <DialogDescription>Update the name, description, and tags for "{selectedCube?.name}"</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="cube-name">Cube Name</Label>
              <Input id="cube-name" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} placeholder="Enter cube name" />
            </div>

            <div>
              <Label htmlFor="cube-description">Description</Label>
              <Textarea id="cube-description" value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} placeholder="Enter cube description" rows={3} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateCube} disabled={isUpdating || !editForm.name.trim()}>
              {isUpdating ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              {isUpdating ? "Updating..." : "Update Cube"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Delete Cube
            </DialogTitle>
            <DialogDescription>Are you sure you want to delete "{selectedCube?.name}"? This action cannot be undone.</DialogDescription>
          </DialogHeader>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-medium text-red-900">This will permanently delete:</div>
                <ul className="text-sm text-red-700 space-y-1 ml-4">
                  <li>• Cube definition and XML content</li>
                  <li>• All dimensions and measures</li>
                  <li>• Associated metadata and tags</li>
                </ul>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={isDeleting}>
              {isDeleting ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
              {isDeleting ? "Deleting..." : "Delete Cube"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
