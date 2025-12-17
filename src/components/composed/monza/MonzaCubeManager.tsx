"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMonzaApi } from "@/hooks/monza/use-monza-api";
import { MonzaCubeDefinition, ServerConnectionTest } from "@/types/monza/monza";
import React, { useEffect, useState } from "react";

import {
  Activity,
  AlertCircle,
  Box,
  CheckCircle,
  Code,
  Copy,
  Database,
  Download,
  Edit,
  ExternalLink,
  FileText,
  Globe,
  Info,
  Link,
  Monitor,
  MoreHorizontal,
  Play,
  Plus,
  Power,
  RefreshCw,
  Server,
  Settings,
  Share,
  Trash2,
  Upload,
  XCircle
} from "lucide-react";
// ConnectionTester removed for production
import { CubeConnection } from "@/types/monza/monza";
import { CubeConnectionManager } from "./CubeConnectionManager";
// import { clientCubeService } from "@/lib/client-cube-service";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface MonzaCubeManagerProps {
  readonly className?: string;
  readonly initialCube?: MonzaCubeDefinition;
  readonly onSendToReport?: (cubeId: string) => void;
  readonly onNavigateToWizard?: (cubeToEdit?: MonzaCubeDefinition) => void;
  readonly savedCubes?: any[];
}

export function MonzaCubeManager({ className, onSendToReport, onNavigateToWizard, savedCubes = [] }: MonzaCubeManagerProps) {
  const { loading, error, deleteCatalog, clearError } = useMonzaApi();

  // State
  const [activeView, setActiveView] = useState<"dashboard" | "cubes" | "system" | "testing">("dashboard");
  const [catalogs, setCatalogs] = useState<any[]>([]);
  const selectedServer = "GCP_MONZA"; // Default server
  const [servers, setServers] = useState<any[]>([]);
  const [serverTests, setServerTests] = useState<Record<string, ServerConnectionTest>>({});
  const [testingServers, setTestingServers] = useState(false);
  const [restartingTomcat, setRestartingTomcat] = useState(false);
  const [systemMetrics, setSystemMetrics] = useState({
    totalCubes: 0,
    activeCubes: 0,
    serverCount: 0,
    avgResponseTime: 0,
  });

  // XML Viewing and Upload
  const [showXmlDialog, setShowXmlDialog] = useState(false);
  const [selectedCubeXml, setSelectedCubeXml] = useState<string>("");
  const [selectedCubeName, setSelectedCubeName] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  // XML Editor state
  const [editableXml, setEditableXml] = useState<string>("");
  const [xmlEditorTab, setXmlEditorTab] = useState<"view" | "edit">("view");
  const [selectedCubeForXmlEdit, setSelectedCubeForXmlEdit] = useState<any>(null);

  // XML validation and editing functions
  const validateXML = (xml: string): { isValid: boolean; error?: string } => {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xml, "text/xml");
      const parseError = xmlDoc.getElementsByTagName("parsererror");

      if (parseError.length > 0) {
        return {
          isValid: false,
          error: parseError[0].textContent || "Invalid XML format",
        };
      }

      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : "Unknown XML error",
      };
    }
  };

  const saveXMLChanges = async () => {
    const validation = validateXML(editableXml);
    if (!validation.isValid) {
      alert(`XML Validation Error: ${validation.error}`);
      return;
    }

    try {
      if (selectedCubeForXmlEdit) {
        // Update local storage for imported/saved cubes
        if (selectedCubeForXmlEdit.tags?.includes("imported")) {
          // Handle imported cubes
          const existingCubes = localStorage.getItem("imported-cubes");
          const cubes = existingCubes ? JSON.parse(existingCubes) : [];
          const cubeIndex = cubes.findIndex((c: any) => c.id === selectedCubeForXmlEdit.id);

          if (cubeIndex !== -1) {
            cubes[cubeIndex].xmlContent = editableXml;
            localStorage.setItem("imported-cubes", JSON.stringify(cubes));
          }
        } else if (selectedCubeForXmlEdit.tags?.includes("saved")) {
          // Handle saved cubes - would need to regenerate cube definition from XML
          // For now, just update the XML content
          alert("Editing saved cube XML is not yet implemented. This would require parsing the XML back to cube definition.");
          return;
        }

        // Update display
        setSelectedCubeXml(editableXml);

        // Refresh the catalog list
        loadCatalogs();

        alert("XML changes saved successfully!");
      }
    } catch (error) {
      alert(`Failed to save XML changes: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  };

  // Import Cube from Endpoint
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importConfig, setImportConfig] = useState({
    endpoint: "",
    cubeName: "",
    headers: "",
    description: "",
  });
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string>("");

  // Connection Management
  const [showConnectionDialog, setShowConnectionDialog] = useState(false);
  const [selectedCubeForConnection, setSelectedCubeForConnection] = useState<any>(null);
  const [cubeConnections, setCubeConnections] = useState<Record<string, CubeConnection>>({});

  // Demo cubes data
  const demoCubes = [
    {
      id: "sales-cube-002",
      name: "Sales Analytics Cube",
      description: "Sales performance tracking across regions, products, and sales teams",
      active: true,
      createdAt: "2024-01-15T10:30:00Z",
      dimensions: ["Region", "Product", "Salesperson", "Customer", "Date"],
      measures: ["Revenue", "Quantity", "Profit", "Commission"],
      isDemo: true,
      source: "demo" as const,
      tableName: "sales_data",
      schemaName: "demo",
      connection: {
        id: "demo-conn-sales",
        type: "demo" as const,
        isDemo: true,
        catalog: "demo",
        schema: "demo",
        testResult: {
          success: true,
          message: "Demo connection - uses sample sales data",
          timestamp: new Date().toISOString(),
        },
      },
    },
    {
      id: "hr-cube-003",
      name: "Human Resources Cube",
      description: "Employee analytics including headcount, compensation, and performance metrics",
      active: true,
      createdAt: "2024-01-20T14:45:00Z",
      dimensions: ["Department", "JobLevel", "Location", "Tenure", "Period"],
      measures: ["Headcount", "Salary", "Benefits", "Rating"],
      isDemo: true,
      source: "demo" as const,
      tableName: "hr_data",
      schemaName: "demo",
      connection: {
        id: "demo-conn-hr",
        type: "demo" as const,
        isDemo: true,
        catalog: "demo",
        schema: "demo",
        testResult: {
          success: true,
          message: "Demo connection - uses sample HR data",
          timestamp: new Date().toISOString(),
        },
      },
    },
    {
      id: "financial-cube-001",
      name: "Financial Performance Cube",
      description: "Comprehensive financial analysis with P&L, Balance Sheet, and Cash Flow data",
      active: true,
      createdAt: "2024-01-25T09:15:00Z",
      dimensions: ["Account", "Period", "Entity", "Scenario", "Currency", "Product"],
      measures: ["Actual", "Budget", "Forecast", "PriorYear", "Units", "Rate"],
      isDemo: true,
      source: "demo" as const,
      tableName: "financial_data",
      schemaName: "demo",
      connection: {
        id: "demo-conn-financial",
        type: "demo" as const,
        isDemo: true,
        catalog: "demo",
        schema: "demo",
        testResult: {
          success: true,
          message: "Demo connection - uses sample financial data",
          timestamp: new Date().toISOString(),
        },
      },
    },
  ];

  // Generate unique ID for imported cubes
  const generateUniqueImportedId = () => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    const counter = Math.floor(Math.random() * 1000);
    return `imported-${timestamp}-${random}-${counter}`;
  };

  // Clean up duplicate imported cubes on component mount
  const cleanupDuplicateImportedCubes = () => {
    try {
      const importedCubes = JSON.parse(localStorage.getItem("imported-cubes") || "[]");
      const seenIds = new Set();
      const uniqueCubes = [];

      for (const cube of importedCubes) {
        if (!seenIds.has(cube.id)) {
          seenIds.add(cube.id);
          uniqueCubes.push(cube);
        } else {
          console.warn("Removing duplicate cube with ID:", cube.id);
          // Reassign a new unique ID to the duplicate
          const newId = generateUniqueImportedId();
          console.log("Reassigning new ID:", newId);
          uniqueCubes.push({ ...cube, id: newId });
          seenIds.add(newId);
        }
      }

      if (uniqueCubes.length !== importedCubes.length || uniqueCubes.some((cube, index) => cube.id !== importedCubes[index]?.id)) {
        localStorage.setItem("imported-cubes", JSON.stringify(uniqueCubes));
        console.log(`Cleaned up duplicate imported cubes and reassigned IDs`);
      }
    } catch (error) {
      console.error("Error cleaning up duplicate imported cubes:", error);
    }
  };

  // Load initial data
  useEffect(() => {
    cleanupDuplicateImportedCubes();
    loadCatalogs();
    loadServers();
    updateSystemMetrics();
    loadUnifiedCubes();

    // Load saved connections
    const savedConnections = localStorage.getItem("cube-connections");
    if (savedConnections) {
      setCubeConnections(JSON.parse(savedConnections));
    }

    const interval = setInterval(() => {
      updateSystemMetrics();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Load unified cubes for synchronization
  const loadUnifiedCubes = async () => {
    // try {
    //   const syncResult = await clientCubeService.syncAllCubes();
    //   if (syncResult.success) {
    //     console.log(`📊 Administration: Loaded ${syncResult.cubes.length} unified cubes`);
    //     // Update catalogs with unified data
    //     const administrationCubes = syncResult.cubes.map(cube => clientCubeService.toReportStudioFormat(cube));
    //     setCatalogs(prev => {
    //       // Merge with existing catalogs, avoiding duplicates
    //       const existing = prev.filter(cat => !administrationCubes.some(unified => unified.id === cat.id));
    //       return [...administrationCubes, ...existing];
    //     });
    //   }
    // } catch (error) {
    //   console.error("Failed to load unified cubes in administration:", error);
    // }
  };

  useEffect(() => {
    updateSystemMetrics();
  }, [catalogs, servers, serverTests]);

  // Reload catalogs when savedCubes changes
  useEffect(() => {
    loadCatalogs();
  }, [savedCubes]);

  const loadCatalogs = async () => {
    try {
      const response = await fetch(`/api/monza/catalogs?server=${selectedServer}`);
      const result = await response.json();

      // Load imported cubes from localStorage
      const importedCubes = JSON.parse(localStorage.getItem("imported-cubes") || "[]");

      if (result.success) {
        // Merge demo cubes, saved cubes, imported cubes, and actual catalogs
        const actualCatalogs = result.data || [];
        const allCatalogs = [...demoCubes, ...savedCubes, ...importedCubes, ...actualCatalogs];
        setCatalogs(allCatalogs);
      } else {
        // If API fails, show demo cubes, saved cubes, and imported cubes
        setCatalogs([...demoCubes, ...savedCubes, ...importedCubes]);
      }
    } catch (error) {
      console.error("Failed to load catalogs:", error);
      // If API fails, show demo cubes, saved cubes, and imported cubes
      const importedCubes = JSON.parse(localStorage.getItem("imported-cubes") || "[]");
      setCatalogs([...demoCubes, ...savedCubes, ...importedCubes]);
    }
  };

  const loadServers = async () => {
    try {
      const response = await fetch("/api/monza/servers");
      const result = await response.json();
      if (result.success) {
        setServers(result.data || []);
      }
    } catch (error) {
      console.error("Failed to load servers:", error);
    }
  };

  const updateSystemMetrics = () => {
    setSystemMetrics({
      totalCubes: catalogs.length,
      activeCubes: catalogs.filter(c => c.active).length,
      serverCount: servers.length,
      avgResponseTime:
        Object.values(serverTests)
          .filter(test => test?.responseTime)
          .reduce((sum, test) => sum + (test.responseTime || 0), 0) / Math.max(1, Object.values(serverTests).filter(test => test?.responseTime).length),
    });
  };

  const handleTestAllServers = async () => {
    setTestingServers(true);
    try {
      const response = await fetch("/api/monza/test-connections");
      const result = await response.json();
      if (result.success) {
        setServerTests(result.data || {});
      }
    } catch (error) {
      console.error("Failed to test servers:", error);
    } finally {
      setTestingServers(false);
    }
  };

  const handleRestartTomcat = async () => {
    // setRestartingTomcat(true);
    // try {
    //   // Use proxy service for Tomcat restart
    //   const restartUrl = process.env.TOMCAT_RESTART_URL || "http://localhost:8000/restart-tomcat";
    //   const result = await proxyService.post(restartUrl);

    //   if (result.success) {
    //     alert(`✅ Tomcat restart initiated successfully via ${result.source}!`);
    //     console.log("Tomcat restart result:", result.data);
    //   } else {
    //     throw new Error(result.error || "Failed to restart Tomcat");
    //   }
    // } catch (error) {
    //   console.error("Error restarting Tomcat:", error);
    //   alert(`❌ Error restarting Tomcat: ${error instanceof Error ? error.message : "Unknown error"}`);
    // } finally {
    //   setRestartingTomcat(false);
    // }
  };

  const handleDeleteCatalog = async (catalogId: string) => {
    const catalogToDelete = catalogs.find(c => c.id === catalogId);

    if (!catalogToDelete) {
      alert("❌ Cube not found!");
      return;
    }

    // Check if it's a protected cube
    if (catalogToDelete.id.startsWith("demo-")) {
      alert("❌ Demo cubes cannot be deleted!");
      return;
    }

    if (catalogToDelete.tags?.includes("saved")) {
      alert("❌ Saved cubes are protected from deletion!");
      return;
    }

    const confirmMessage = `Are you sure you want to delete "${catalogToDelete.name}"?\n\nThis action cannot be undone.`;

    if (confirm(confirmMessage)) {
      try {
        console.log("Deleting cube:", catalogToDelete);

        // Handle different types of cubes
        if (catalogToDelete.tags?.includes("imported")) {
          // Delete from imported cubes localStorage
          const importedCubes = JSON.parse(localStorage.getItem("imported-cubes") || "[]");
          const updatedImported = importedCubes.filter((cube: any) => cube.id !== catalogId);
          localStorage.setItem("imported-cubes", JSON.stringify(updatedImported));
          console.log("Removed from imported cubes storage");
        } else {
          // Try to delete from API (for actual server catalogs)
          try {
            const deleteResult = await deleteCatalog(catalogId);
            if (!deleteResult) {
              console.warn("API deletion failed, continuing with local removal");
            }
          } catch (apiError) {
            console.warn("API deletion error:", apiError);
            // Continue with local removal even if API fails
          }
        }

        // Remove cube connections if any
        const updatedConnections = { ...cubeConnections };
        delete updatedConnections[catalogId];
        setCubeConnections(updatedConnections);
        localStorage.setItem("cube-connections", JSON.stringify(updatedConnections));

        // Reload all catalogs to refresh the display
        await loadCatalogs();

        alert(`✅ "${catalogToDelete.name}" has been deleted successfully!`);
      } catch (error) {
        console.error("Failed to delete catalog:", error);
        alert(`❌ Failed to delete "${catalogToDelete.name}": ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }
  };

  // Connection Management Functions
  const openConnectionDialog = (cube: any) => {
    setSelectedCubeForConnection(cube);
    setShowConnectionDialog(true);
  };

  const handleSaveConnection = (connection: CubeConnection) => {
    if (selectedCubeForConnection) {
      // Save connection to cube
      const updatedConnections = {
        ...cubeConnections,
        [selectedCubeForConnection.id]: connection,
      };
      setCubeConnections(updatedConnections);

      // Save to localStorage
      localStorage.setItem("cube-connections", JSON.stringify(updatedConnections));

      // Update the cube with connection info
      if (selectedCubeForConnection.source === "imported") {
        const existingImported = JSON.parse(localStorage.getItem("imported-cubes") || "[]");
        const updatedImported = existingImported.map((cube: any) => (cube.id === selectedCubeForConnection.id ? { ...cube, connection, hasConnection: true } : cube));
        localStorage.setItem("imported-cubes", JSON.stringify(updatedImported));
      } else {
        const existingSaved = JSON.parse(localStorage.getItem("saved-cubes") || "[]");
        const updatedSaved = existingSaved.map((cube: any) => (cube.id === selectedCubeForConnection.id ? { ...cube, connection, hasConnection: true } : cube));
        localStorage.setItem("saved-cubes", JSON.stringify(updatedSaved));
      }

      loadCatalogs(); // Refresh the display
    }
  };

  const checkCubeConnection = (cube: any) => {
    // Check if cube has connection
    if (cube.isDemo) return cube.connection;
    if (cube.connection) return cube.connection;
    return cubeConnections[cube.id] || null;
  };

  const handleAnalyzeCube = (cube: any) => {
    const connection = checkCubeConnection(cube);

    // For imported cubes, ensure we have both connection AND XML structure
    if (cube.tags?.includes("imported")) {
      if (!connection) {
        alert("⚠️ This imported cube requires a database connection to sync with the XML structure.\n\nPlease configure the database connection first.");
        openConnectionDialog(cube);
        return;
      }

      if (!connection.testResult?.success && !connection.isDemo) {
        alert("⚠️ Database connection needs to be tested to ensure data synchronization.\n\nPlease test the connection first.");
        openConnectionDialog(cube);
        return;
      }

      if (!cube.dimensions || !cube.measures || (cube.dimensions.length === 0 && cube.measures.length === 0)) {
        alert("⚠️ This cube doesn't have dimensions/measures from XML structure.\n\nPlease re-import the cube or edit it to sync the structure.");
        return;
      }

      // Additional validation for imported cubes - check if XML content exists
      if (!cube.xmlContent) {
        alert("⚠️ This imported cube is missing XML content.\n\nPlease re-import the cube with valid XML.");
        return;
      }
    } else {
      // Regular cube handling
      if (!connection) {
        openConnectionDialog(cube);
        return;
      }

      if (!connection.testResult?.success && !connection.isDemo) {
        if (confirm("This cube's database connection hasn't been tested. Would you like to configure it first?")) {
          openConnectionDialog(cube);
          return;
        }
      }
    }

    // Prepare cube data with proper structure for Report Studio
    const cubeForReport = {
      ...cube,
      dimensions: cube.dimensions || [],
      measures: cube.measures || [],
      connection: connection,
    };

    console.log("Sending cube to Report Studio:", cubeForReport);

    // Connection is valid - proceed to Report Studio
    onSendToReport?.(cubeForReport);
  };

  const handleCreateCube = () => {
    console.log("Create New Cube clicked - navigating to wizard");
    if (onNavigateToWizard) {
      onNavigateToWizard();
    } else {
      console.warn("onNavigateToWizard callback not provided");
    }
  };

  const handleEditCube = (cube: any) => {
    console.log("Edit cube clicked:", cube);

    // For imported cubes, prepare the cube data with XML structure
    if (cube.tags?.includes("imported")) {
      const connection = checkCubeConnection(cube);

      if (!connection) {
        alert("⚠️ This imported cube requires a database connection to edit properly.\n\nPlease configure the database connection first.");
        openConnectionDialog(cube);
        return;
      }

      // Create a cube definition for the designer with XML structure
      const cubeToEdit: MonzaCubeDefinition = {
        name: cube.name,
        description: cube.description || "",
        tableName: cube.tableName || "unknown_table",
        schemaName: cube.schemaName || "default",
        xmlContent: cube.xmlContent || "",
        connection: connection,
        source: cube.source,
        dimensions:
          cube.dimensions?.map((dimName: string) => ({
            name: dimName,
            hierarchy: {
              name: dimName,
              hasAll: true,
              allMemberName: `All ${dimName}`,
              levels: [
                {
                  name: dimName,
                  column: `${dimName.toLowerCase()}_id`,
                  uniqueMembers: true,
                },
              ],
            },
          })) || [],
        measures:
          cube.measures?.map((measureName: string) => ({
            name: measureName,
            column: measureName.toLowerCase().replace(/ /g, "_"),
            aggregator: "sum" as const,
            formatString: "#,##0",
            visible: true,
          })) || [],
      };

      // Add extra properties for imported cubes (will be handled in the wizard)
      (cubeToEdit as any).isImported = true;
      (cubeToEdit as any).originalXmlStructure = {
        dimensions: cube.dimensions || [],
        measures: cube.measures || [],
      };
      (cubeToEdit as any).tags = cube.tags;
      (cubeToEdit as any).id = cube.id;

      console.log("Sending imported cube to designer:", cubeToEdit);
      console.log("Original XML structure being sent:", (cubeToEdit as any).originalXmlStructure);
      console.log("Connection being sent:", cubeToEdit.connection);
      console.log(`🗃️ Table info being sent: ${cubeToEdit.schemaName}.${cubeToEdit.tableName}`);

      if (onNavigateToWizard) {
        onNavigateToWizard(cubeToEdit);
      }
    } else {
      // For regular cubes, send as-is
      if (onNavigateToWizard) {
        onNavigateToWizard(cube);
      }
    }
  };

  // Parse XML to extract dimensions, measures, and table information
  const parseXmlStructure = (xmlContent: string) => {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlContent, "text/xml");

      const dimensions: string[] = [];
      const measures: string[] = [];
      let tableName = "";
      let schemaName = "";

      // Extract dimensions
      const dimensionElements = xmlDoc.getElementsByTagName("Dimension");
      for (let i = 0; i < dimensionElements.length; i++) {
        const dimension = dimensionElements[i];
        const name = dimension.getAttribute("name") || dimension.getAttribute("id");
        if (name) dimensions.push(name);
      }

      // Extract measures
      const measureElements = xmlDoc.getElementsByTagName("Measure");
      for (let i = 0; i < measureElements.length; i++) {
        const measure = measureElements[i];
        const name = measure.getAttribute("name") || measure.getAttribute("id");
        if (name) measures.push(name);
      }

      // Also try Schema elements for Mondrian cubes
      const schemaElements = xmlDoc.getElementsByTagName("Schema");
      if (schemaElements.length > 0) {
        const schema = schemaElements[0];

        // Get schema name
        schemaName = schema.getAttribute("name") || "";

        // Look for cube definitions
        const cubeElements = schema.getElementsByTagName("Cube");
        for (let i = 0; i < cubeElements.length; i++) {
          const cube = cubeElements[i];

          // Get table information from cube
          const tableElements = cube.getElementsByTagName("Table");
          if (tableElements.length > 0) {
            const table = tableElements[0];
            tableName = table.getAttribute("name") || "";
            if (!schemaName) {
              schemaName = table.getAttribute("schema") || "";
            }
          }

          // Get dimension usage
          const dimUsages = cube.getElementsByTagName("DimensionUsage");
          for (let j = 0; j < dimUsages.length; j++) {
            const dimUsage = dimUsages[j];
            const name = dimUsage.getAttribute("name");
            if (name && !dimensions.includes(name)) dimensions.push(name);
          }

          // Get measures
          const measureElements = cube.getElementsByTagName("Measure");
          for (let j = 0; j < measureElements.length; j++) {
            const measure = measureElements[j];
            const name = measure.getAttribute("name");
            if (name && !measures.includes(name)) measures.push(name);
          }
        }
      }

      // If no table found in XML, try to find table references in other elements
      if (!tableName) {
        const tableRefs = xmlDoc.getElementsByTagName("Table");
        if (tableRefs.length > 0) {
          tableName = tableRefs[0].getAttribute("name") || "";
          if (!schemaName) {
            schemaName = tableRefs[0].getAttribute("schema") || "";
          }
        }
      }

      console.log("Parsed XML structure:", { dimensions, measures, tableName, schemaName });
      console.log(`🗃️ Extracted table info: ${schemaName}.${tableName}`);

      // Warn if no table name was found
      if (!tableName) {
        console.warn("⚠️ No table name found in XML. This may cause database query errors.");
      }

      return { dimensions, measures, tableName, schemaName };
    } catch (error) {
      console.error("Error parsing XML structure:", error);
      return { dimensions: [], measures: [], tableName: "", schemaName: "" };
    }
  };

  // Import cube from endpoint
  const handleImportFromEndpoint = async () => {
    if (!importConfig.cubeName) {
      setImportError("Please give it a name");
      return;
    }

    const hasManualXml = importConfig.headers.trim().length > 10;
    const hasEndpoint = importConfig.endpoint.trim().length > 0;

    if (!hasManualXml && !hasEndpoint) {
      setImportError("Please enter a URL or paste XML content");
      return;
    }

    setImporting(true);
    setImportError("");

    try {
      let xmlContent = "";
      let source = "";

      if (hasManualXml) {
        // Use manually pasted XML content
        xmlContent = importConfig.headers.trim();
        source = "manual";
        console.log("Using manual XML content, length:", xmlContent.length);
      } else {
        // Use proxy service for automatic CORS bypass
        console.log("Fetching XML from endpoint:", importConfig.endpoint);

        // const result = await proxyService.get<string>(importConfig.endpoint, {
        //   Accept: "application/xml, text/xml, */*",
        // });

        // if (!result.success) {
        //   throw new Error(result.error || "Failed to fetch XML from endpoint");
        // }

        // xmlContent = result.data;
        // source = result.source;
        // console.log(`✅ XML fetched via ${result.source}, length:`, xmlContent.length);
      }

      // Simple validation
      if (!xmlContent.trim() || xmlContent.trim().length < 10) {
        throw new Error("No content received");
      }

      // Check if it looks like XML
      if (!xmlContent.trim().startsWith("<?xml") && !xmlContent.trim().startsWith("<")) {
        throw new Error("This doesn't look like XML content");
      }

      // Check for XML parsing errors (basic validation)
      try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlContent, "text/xml");
        const parseError = xmlDoc.getElementsByTagName("parsererror");
        if (parseError.length > 0) {
          throw new Error("Invalid XML format: " + parseError[0].textContent);
        }

        // Extract cube information for better naming
        const cubes = xmlDoc.getElementsByTagName("Cube");
        if (cubes.length > 0 && !importConfig.cubeName.includes("Schema")) {
          const cubeNames = Array.from(cubes)
            .map(cube => cube.getAttribute("name"))
            .filter(Boolean);
          console.log("Found cubes in XML:", cubeNames);
        }
      } catch (parseError) {
        console.warn("XML parsing validation failed:", parseError);
        // Continue anyway - might be a parser limitation
      }

      // Parse XML structure to extract dimensions, measures, and table info
      const xmlStructure = parseXmlStructure(xmlContent);

      // Create catalog entry with parsed structure
      const newCatalog = {
        id: generateUniqueImportedId(),
        name: importConfig.cubeName,
        description: importConfig.description || `Imported ${source === "manual" ? "manually" : "from " + importConfig.endpoint}`,
        active: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: ["imported"],
        source: source,
        endpoint: importConfig.endpoint || "manual",
        xmlContent: xmlContent,
        dimensions: xmlStructure.dimensions,
        measures: xmlStructure.measures,
        tableName: xmlStructure.tableName || "unknown_table",
        schemaName: xmlStructure.schemaName || "default",
        isDemo: false,
        hasConnection: false, // Will be set to true when connection is configured
      };

      // Add to catalogs
      setCatalogs(prev => [newCatalog, ...prev]);

      // Save to localStorage
      const existingImported = JSON.parse(localStorage.getItem("imported-cubes") || "[]");
      existingImported.push(newCatalog);
      localStorage.setItem("imported-cubes", JSON.stringify(existingImported));

      // Reset form and close dialog
      setImportConfig({ endpoint: "", cubeName: "", headers: "", description: "" });
      setShowImportDialog(false);

      const sourceText = source === "proxy" ? " (via proxy)" : source === "manual" ? " (manual)" : "";

      // Show success message with structure and table info
      const structureInfo =
        xmlStructure.dimensions.length > 0 || xmlStructure.measures.length > 0 ? `\n📊 Found: ${xmlStructure.dimensions.length} dimensions, ${xmlStructure.measures.length} measures` : "";

      const tableInfo = xmlStructure.tableName ? `\n🗃️ Table: ${xmlStructure.schemaName ? xmlStructure.schemaName + "." : ""}${xmlStructure.tableName}` : "";

      alert(`✅ "${importConfig.cubeName}" imported successfully${sourceText}!${structureInfo}${tableInfo}\n\n🔌 Please configure database connection to sync data.`);

      // Automatically open connection dialog for imported cube
      setTimeout(() => {
        setSelectedCubeForConnection(newCatalog);
        setShowConnectionDialog(true);
      }, 500);
    } catch (error) {
      console.error("Import error:", error);

      // Simple error handling
      let errorMessage = "Something went wrong";
      if (error instanceof Error) {
        if (error.message.includes("Both direct and proxy access failed")) {
          errorMessage = "Can't connect to that URL. Try pasting the XML content instead!";
        } else {
          errorMessage = error.message;
        }
      }

      setImportError(errorMessage);
    } finally {
      setImporting(false);
    }
  };

  const handleViewXml = async (catalog: any) => {
    // Handle demo cubes with mock XML
    if (catalog.id.startsWith("demo-")) {
      const mockXml = `<?xml version="1.0" encoding="UTF-8"?>
<Schema name="${catalog.name}">
  <Cube name="${catalog.name}" visible="true">
    <Table name="demo_table" schema="demo"/>
    ${catalog.dimensions
      .map(
        (dim: string) => `
    <Dimension name="${dim}" visible="true">
      <Hierarchy name="${dim}" hasAll="true" allMemberName="All ${dim}">
        <Level name="${dim}" column="${dim.toLowerCase()}_id" uniqueMembers="true"/>
      </Hierarchy>
    </Dimension>`
      )
      .join("")}
    ${catalog.measures
      .map(
        (measure: string) => `
    <Measure name="${measure}" column="${measure.toLowerCase().replace(/ /g, "_")}" aggregator="sum" visible="true"/>`
      )
      .join("")}
  </Cube>
</Schema>`;
      setSelectedCubeXml(mockXml);
      setSelectedCubeName(catalog.name);
      setEditableXml(mockXml);
      setSelectedCubeForXmlEdit(catalog);
      setXmlEditorTab("view");
      setShowXmlDialog(true);
      return;
    }

    // Handle saved cubes with generated XML from cube definition
    if (catalog.tags?.includes("saved") && catalog.cubeDefinition) {
      const cubeDefinition = catalog.cubeDefinition;
      const savedXml = `<?xml version="1.0" encoding="UTF-8"?>
<Schema name="${cubeDefinition.name}">
  <Cube name="${cubeDefinition.name}" visible="true">
    <Table name="${cubeDefinition.tableName}" schema="${cubeDefinition.schemaName || "default"}"/>
    ${cubeDefinition.dimensions
      ?.map(
        (dim: any) => `
    <Dimension name="${dim.name}" visible="true">
      <Hierarchy name="${dim.hierarchy?.name || dim.name}" hasAll="${dim.hierarchy?.hasAll || true}" allMemberName="${dim.hierarchy?.allMemberName || "All"}">
        ${dim.hierarchy?.levels
          ?.map(
            (level: any) => `
        <Level name="${level.name}" column="${level.column}" uniqueMembers="${level.uniqueMembers || false}"/>`
          )
          .join("")}
      </Hierarchy>
    </Dimension>`
      )
      .join("")}
    ${cubeDefinition.measures
      ?.map(
        (measure: any) => `
    <Measure name="${measure.name}" column="${measure.column}" aggregator="${measure.aggregator}" formatString="${measure.formatString}" visible="${measure.visible !== false}"/>`
      )
      .join("")}
  </Cube>
</Schema>`;
      setSelectedCubeXml(savedXml);
      setSelectedCubeName(catalog.name);
      setEditableXml(savedXml);
      setSelectedCubeForXmlEdit(catalog);
      setXmlEditorTab("view");
      setShowXmlDialog(true);
      return;
    }

    // Handle real cubes from server
    try {
      const response = await fetch(`/api/monza/xml?catalogId=${catalog.id}&server=${selectedServer}`);
      const result = await response.json();
      if (result.success && result.data) {
        setSelectedCubeXml(result.data.xml || "XML content not available");
        setSelectedCubeName(catalog.name);
        setEditableXml(result.data.xml || "XML content not available");
        setSelectedCubeForXmlEdit(catalog);
        setXmlEditorTab("view");
        setShowXmlDialog(true);
      } else {
        alert("Failed to load XML content");
      }
    } catch (error) {
      console.error("Failed to load XML:", error);
      alert("Failed to load XML content");
    }
  };

  const handleUploadXml = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // Read file content as text
      const xmlContent = await file.text();

      const response = await fetch("/api/monza/upload-xml", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          xml: xmlContent,
          filename: file.name,
          server: selectedServer,
        }),
      });

      const result = await response.json();
      if (result.success) {
        alert("XML uploaded successfully!");
        await loadCatalogs(); // Refresh catalog list
      } else {
        alert(`Failed to upload XML: ${result.error}`);
      }
    } catch (error) {
      console.error("Failed to upload XML:", error);
      alert(`Failed to upload XML: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setUploading(false);
      // Reset the input
      event.target.value = "";
    }
  };

  const handleDownloadXml = () => {
    if (selectedCubeXml) {
      const blob = new Blob([selectedCubeXml], { type: "text/xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${selectedCubeName || "cube"}.xml`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className={`bg-gray-50 dark:bg-gray-900 min-h-screen ${className}`}>
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Database className="h-8 w-8 text-blue-600" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">MONZA Control Center</h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Enterprise Cube Management & Analytics Platform</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button onClick={handleTestAllServers} disabled={testingServers} variant="outline">
                <RefreshCw className={`h-4 w-4 mr-2 ${testingServers ? "animate-spin" : ""}`} />
                Test Servers
              </Button>
              <Button onClick={handleRestartTomcat} disabled={restartingTomcat} variant="destructive">
                <Power className={`h-4 w-4 mr-2 ${restartingTomcat ? "animate-spin" : ""}`} />
                Restart
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="px-6 py-2">
          <Alert variant="destructive" className="mb-2">
            <XCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{error}</span>
              <Button variant="ghost" size="sm" onClick={clearError}>
                Dismiss
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="px-6">
        <Tabs value={activeView} onValueChange={value => setActiveView(value as "dashboard" | "cubes" | "system" | "testing")} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-gray-100 dark:bg-gray-800">
            <TabsTrigger value="dashboard" className="flex items-center">
              <Monitor className="h-4 w-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="cubes" className="flex items-center">
              <Box className="h-4 w-4 mr-2" />
              Active Cubes
            </TabsTrigger>
            <TabsTrigger value="system" className="flex items-center">
              <Settings className="h-4 w-4 mr-2" />
              System Control
            </TabsTrigger>
            <TabsTrigger value="testing" className="flex items-center">
              <Globe className="h-4 w-4 mr-2" />
              Connection Tests
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Content */}
          <TabsContent value="dashboard" className="px-6 py-6 space-y-6">
            {/* Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Box className="h-8 w-8 text-blue-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Cubes</p>
                      <p className="text-2xl font-bold text-gray-900">{systemMetrics.totalCubes}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Activity className="h-8 w-8 text-green-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Active</p>
                      <p className="text-2xl font-bold text-gray-900">{systemMetrics.activeCubes}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Server className="h-8 w-8 text-purple-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Servers</p>
                      <p className="text-2xl font-bold text-gray-900">{systemMetrics.serverCount}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <RefreshCw className="h-8 w-8 text-orange-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Avg Response</p>
                      <p className="text-2xl font-bold text-gray-900">{Math.round(systemMetrics.avgResponseTime)}ms</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* System Status */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Server className="h-5 w-5 mr-2" />
                    Server Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {servers.length === 0 ? (
                      <div className="text-center py-4">
                        <Server className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-gray-500">Loading servers...</p>
                      </div>
                    ) : (
                      servers.map(server => {
                        const test = serverTests[server.name];
                        return (
                          <div key={server.name} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className={`w-3 h-3 rounded-full ${test?.connected ? "bg-green-500" : "bg-red-500"}`} />
                              <div>
                                <p className="font-medium">{server.name}</p>
                                <p className="text-sm text-gray-500">{server.apiBaseUrl}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant={test?.connected ? "default" : "destructive"}>{test?.connected ? "Online" : "Offline"}</Badge>
                              {test?.responseTime && <p className="text-xs text-gray-500 mt-1">{test.responseTime}ms</p>}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {catalogs.length === 0 ? (
                      <div className="text-center py-4">
                        <Box className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-gray-500">No recent activity</p>
                      </div>
                    ) : (
                      catalogs.slice(0, 5).map(catalog => (
                        <div key={catalog.id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm">{catalog.name}</p>
                            <p className="text-xs text-gray-500">Created {new Date(catalog.createdAt).toLocaleString()}</p>
                          </div>
                          <Badge variant={catalog.active ? "default" : "secondary"}>{catalog.active ? "Active" : "Inactive"}</Badge>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Active Cubes Tab */}
          <TabsContent value="cubes" className="px-6 py-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Active Cubes</h3>
              <div className="flex items-center space-x-3">
                <Button onClick={handleCreateCube} variant="default">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Cube
                </Button>
                <Button onClick={() => setShowImportDialog(true)} variant="outline">
                  <Globe className="h-4 w-4 mr-2" />
                  Import Cube
                </Button>
                <label htmlFor="xml-upload" className="cursor-pointer">
                  <Button variant="outline" disabled={uploading} asChild>
                    <span>
                      <Upload className={`h-4 w-4 mr-2 ${uploading ? "animate-spin" : ""}`} />
                      Upload XML
                    </span>
                  </Button>
                </label>
                <input id="xml-upload" type="file" accept=".xml" onChange={handleUploadXml} className="hidden" />
                <Button onClick={loadCatalogs} disabled={loading} variant="outline">
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>
            </div>

            {catalogs.length === 0 ? (
              <div className="text-center py-12">
                <Box className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No cubes found</h3>
                <p className="text-gray-500 mb-6">Get started by creating your first cube or uploading an existing XML definition</p>
                <div className="flex items-center justify-center space-x-3">
                  <Button onClick={handleCreateCube}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Cube
                  </Button>
                  <Button variant="outline" onClick={() => setShowImportDialog(true)}>
                    <Globe className="h-4 w-4 mr-2" />
                    Import Cube
                  </Button>
                  <Button variant="outline" onClick={() => document.getElementById("xml-upload")?.click()}>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload XML
                  </Button>
                  <Button
                    onClick={() => {
                      const input = document.createElement("input");
                      input.type = "file";
                      input.accept = ".xml";
                      input.onchange = e => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = event => {
                            const xmlContent = event.target?.result as string;
                            if (xmlContent) {
                              // Pass the XML content to the parent for multi-cube processing
                              onNavigateToWizard?.({
                                name: "Multi-Cube XML",
                                tableName: "",
                                dimensions: [],
                                measures: [],
                                multiCubeXML: xmlContent,
                                isMultiCube: true,
                              });
                            }
                          };
                          reader.readAsText(file);
                        }
                      };
                      input.click();
                    }}
                    variant="outline"
                    className="border-purple-600 text-purple-600 hover:bg-purple-50"
                  >
                    <Database className="h-4 w-4 mr-2" />
                    Multi-Cube XML
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {catalogs.map(catalog => (
                  <Card key={catalog.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex flex-col space-y-1 min-w-0">
                          <span className="truncate font-semibold" title={catalog.name}>
                            {catalog.name}
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {/* Demo Indicator */}
                            {(catalog.isDemo || catalog.id.startsWith("demo-")) && (
                              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-600 border-blue-200">
                                DEMO
                              </Badge>
                            )}
                            {/* Saved Indicator */}
                            {catalog.tags?.includes("saved") && (
                              <Badge variant="outline" className="text-xs bg-green-50 text-green-600 border-green-200">
                                SAVED
                              </Badge>
                            )}
                            {/* Imported Indicator */}
                            {catalog.tags?.includes("imported") && (
                              <Badge variant="outline" className="text-xs bg-purple-50 text-purple-600 border-purple-200">
                                IMPORTED
                              </Badge>
                            )}
                            {/* Connection Status */}
                            {(() => {
                              const connection = checkCubeConnection(catalog);
                              if (!connection && !catalog.isDemo && !catalog.id.startsWith("demo-")) {
                                return (
                                  <Badge variant="outline" className="text-xs bg-red-50 text-red-600 border-red-200">
                                    NO CONNECTION
                                  </Badge>
                                );
                              } else if (connection?.testResult?.success || connection?.isDemo || catalog.isDemo) {
                                return (
                                  <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-600 border-emerald-200">
                                    CONNECTED
                                  </Badge>
                                );
                              } else if (connection && !connection.testResult?.success) {
                                return (
                                  <Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-600 border-yellow-200">
                                    NEEDS TESTING
                                  </Badge>
                                );
                              }
                              return null;
                            })()}
                          </div>
                        </div>
                        <Badge variant={catalog.active ? "default" : "secondary"}>{catalog.active ? "Active" : "Inactive"}</Badge>
                      </CardTitle>
                      <CardDescription className="line-clamp-2">{catalog.description || "No description available"}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {/* Cube Info */}
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex justify-between">
                            <span>Created:</span>
                            <span>{catalog.createdAt ? new Date(catalog.createdAt).toLocaleDateString() : "Unknown"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Server:</span>
                            <span>{catalog.id.startsWith("demo-") ? "Demo" : catalog.tags?.includes("saved") ? "Saved" : catalog.tags?.includes("imported") ? "Imported" : selectedServer}</span>
                          </div>
                          {catalog.dimensions && (
                            <div className="flex justify-between">
                              <span>Dimensions:</span>
                              <span>{catalog.dimensions.length}</span>
                            </div>
                          )}
                          {catalog.measures && (
                            <div className="flex justify-between">
                              <span>Measures:</span>
                              <span>{catalog.measures.length}</span>
                            </div>
                          )}
                        </div>

                        {/* Enhanced Action Buttons - Organized by Function */}
                        <div className="space-y-3 mt-4 pt-4 border-t border-gray-100">
                          {/* Status Indicator */}
                          <div className="flex items-center justify-center">
                            <div
                              className={`flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium ${
                                catalog.isDemo || catalog.id.startsWith("demo-")
                                  ? "bg-blue-100 text-blue-800 border border-blue-200"
                                  : checkCubeConnection(catalog)?.testResult?.success
                                  ? "bg-green-100 text-green-800 border border-green-200"
                                  : "bg-orange-100 text-orange-800 border border-orange-200"
                              }`}
                            >
                              <div
                                className={`w-2 h-2 rounded-full ${
                                  catalog.isDemo || catalog.id.startsWith("demo-") ? "bg-blue-500" : checkCubeConnection(catalog)?.testResult?.success ? "bg-green-500" : "bg-orange-500"
                                }`}
                              />
                              <span>
                                {catalog.isDemo || catalog.id.startsWith("demo-") ? "Demo Mode" : checkCubeConnection(catalog)?.testResult?.success ? "Connected & Ready" : "Connection Required"}
                              </span>
                            </div>
                          </div>

                          {/* Primary Actions Row */}
                          <div className="flex gap-2">
                            {onSendToReport && (
                              <Button
                                onClick={() => handleAnalyzeCube(catalog)}
                                className="flex-1 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                                size="sm"
                              >
                                <Play className="h-4 w-4 mr-2" />
                                Analyze
                              </Button>
                            )}
                            {onNavigateToWizard && (
                              <Button
                                onClick={() => handleEditCube(catalog)}
                                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                                size="sm"
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </Button>
                            )}
                          </div>

                          {/* Secondary Actions Row */}
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewXml(catalog)}
                              className="flex-1 border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all duration-200"
                            >
                              <FileText className="h-4 w-4 mr-2" />
                              XML
                            </Button>

                            {/* Connection Status & Action */}
                            {!catalog.isDemo && !catalog.id.startsWith("demo-") ? (
                              checkCubeConnection(catalog)?.testResult?.success ? (
                                <Button variant="outline" size="sm" className="flex-1 border-green-300 text-green-700 hover:border-green-400 hover:bg-green-50 transition-all duration-200" disabled>
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Connected
                                </Button>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openConnectionDialog(catalog)}
                                  className="flex-1 border-orange-300 text-orange-700 hover:border-orange-400 hover:bg-orange-50 transition-all duration-200"
                                >
                                  <Link className="h-4 w-4 mr-2" />
                                  Connect
                                </Button>
                              )
                            ) : (
                              <Button variant="outline" size="sm" className="flex-1 border-blue-300 text-blue-700 hover:border-blue-400 hover:bg-blue-50 transition-all duration-200" disabled>
                                <Database className="h-4 w-4 mr-2" />
                                Demo
                              </Button>
                            )}
                          </div>

                          {/* Management Actions Row */}
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                handleDeleteCatalog(catalog.id);
                              }}
                              disabled={loading || catalog.id.startsWith("demo-") || catalog.tags?.includes("saved")}
                              className="flex-1 border-red-300 text-red-700 hover:border-red-400 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                              title={
                                loading
                                  ? "Loading..."
                                  : catalog.id.startsWith("demo-")
                                  ? "Demo cubes cannot be deleted"
                                  : catalog.tags?.includes("saved")
                                  ? "Saved cubes are protected from deletion"
                                  : "Delete this cube"
                              }
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </Button>

                            {/* Quick Actions Menu */}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="flex-1 border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all duration-200">
                                  <MoreHorizontal className="h-4 w-4 mr-2" />
                                  More
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />

                                <DropdownMenuItem
                                  onClick={() => {
                                    navigator.clipboard.writeText(catalog.name);
                                    alert("Cube name copied to clipboard!");
                                  }}
                                >
                                  <Copy className="h-4 w-4 mr-2" />
                                  Copy Name
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  onClick={() => {
                                    const cubeInfo = `Cube: ${catalog.name}\nDimensions: ${catalog.dimensions?.length || 0}\nMeasures: ${catalog.measures?.length || 0}\nType: ${
                                      catalog.tags?.join(", ") || "Standard"
                                    }`;
                                    navigator.clipboard.writeText(cubeInfo);
                                    alert("Cube info copied to clipboard!");
                                  }}
                                >
                                  <Info className="h-4 w-4 mr-2" />
                                  Copy Details
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  onClick={() => {
                                    // Future: Share cube functionality
                                    alert("Share functionality coming soon!");
                                  }}
                                >
                                  <Share className="h-4 w-4 mr-2" />
                                  Share Cube
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem
                                  onClick={() => {
                                    // Future: Export cube to different formats
                                    alert("Export options coming soon!");
                                  }}
                                >
                                  <Download className="h-4 w-4 mr-2" />
                                  Export
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  onClick={() => {
                                    // Future: Clone cube functionality
                                    alert("Clone functionality coming soon!");
                                  }}
                                >
                                  <Copy className="h-4 w-4 mr-2" />
                                  Clone Cube
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem
                                  onClick={() => {
                                    // Future: Open in new tab/window
                                    alert("External view coming soon!");
                                  }}
                                >
                                  <ExternalLink className="h-4 w-4 mr-2" />
                                  Open in New Tab
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* System Control Tab */}
          <TabsContent value="system" className="px-6 py-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold">System Control</h3>
                <p className="text-gray-600">Monitor and manage MONZA infrastructure</p>
              </div>
              <div className="flex items-center space-x-3">
                <Button onClick={handleTestAllServers} disabled={testingServers} variant="outline">
                  <RefreshCw className={`h-4 w-4 mr-2 ${testingServers ? "animate-spin" : ""}`} />
                  Test All Servers
                </Button>
                <Button onClick={handleRestartTomcat} disabled={restartingTomcat} variant="destructive">
                  <Power className={`h-4 w-4 mr-2 ${restartingTomcat ? "animate-spin" : ""}`} />
                  Restart
                </Button>
              </div>
            </div>

            {/* Server Infrastructure */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Server className="h-5 w-5 mr-2" />
                  Server Infrastructure
                </CardTitle>
                <CardDescription>Monitor and control MONZA server instances</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {servers.length === 0 ? (
                    <div className="text-center py-8">
                      <Server className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                      <p className="text-gray-500">Loading server configurations...</p>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {servers.map(server => {
                        const test = serverTests[server.name];
                        return (
                          <div key={server.name} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center space-x-3">
                              <div className={`w-3 h-3 rounded-full ${test?.connected ? "bg-green-500" : "bg-red-500"}`} />
                              <div>
                                <h4 className="font-semibold">{server.name}</h4>
                                <p className="text-sm text-gray-500">{server.apiBaseUrl}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant={test?.connected ? "default" : "destructive"}>{test?.connected ? "Online" : "Offline"}</Badge>
                              {test?.responseTime && <span className="text-xs text-gray-500">{test.responseTime}ms</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Connection Testing Tab */}
          <TabsContent value="testing" className="px-6 py-6 space-y-6">
            {/* ConnectionTester removed for production */}
          </TabsContent>
        </Tabs>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6">
            <div className="flex items-center space-x-3">
              <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
              <span className="font-medium">{loading ? "Processing..." : "Loading..."}</span>
            </div>
          </Card>
        </div>
      )}

      {/* XML Viewing & Editing Dialog */}
      <Dialog open={showXmlDialog} onOpenChange={setShowXmlDialog}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <Code className="h-5 w-5 mr-2" />
                XML Definition: {selectedCubeName}
              </span>
              <Button variant="outline" size="sm" onClick={handleDownloadXml} disabled={!selectedCubeXml}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </DialogTitle>
            <DialogDescription>View, edit, and manage the XML definition for this cube</DialogDescription>
          </DialogHeader>

          <div className="mt-4 overflow-auto max-h-[70vh]">
            <Tabs value={xmlEditorTab} onValueChange={value => setXmlEditorTab(value as "view" | "edit")} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="view">View XML</TabsTrigger>
                <TabsTrigger value="edit">Edit XML</TabsTrigger>
              </TabsList>

              <TabsContent value="view" className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-800">📋 Read-only view of the cube's XML definition</p>
                </div>
                <Textarea
                  value={selectedCubeXml}
                  readOnly
                  className="font-mono text-sm min-h-[400px] w-full resize-none bg-gray-50 border-blue-200 focus:border-blue-400"
                  placeholder="Loading XML content..."
                />
              </TabsContent>

              <TabsContent value="edit" className="space-y-4">
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-orange-600" />
                    <p className="text-sm text-orange-800">
                      <strong>XML Editor:</strong> Make changes to the XML definition.
                      {selectedCubeForXmlEdit?.tags?.includes("imported")
                        ? " Changes will be saved to local storage."
                        : selectedCubeForXmlEdit?.tags?.includes("saved")
                        ? " Note: Editing saved cube XML has limitations."
                        : " Server cubes cannot be edited through this interface."}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <Textarea
                    value={editableXml}
                    onChange={e => setEditableXml(e.target.value)}
                    className="font-mono text-sm min-h-[400px] w-full resize-none border-orange-200 focus:border-orange-400"
                    placeholder="Edit XML cube definition..."
                    disabled={!selectedCubeForXmlEdit?.tags?.includes("imported")}
                  />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {validateXML(editableXml).isValid ? (
                        <div className="flex items-center space-x-1 text-green-600">
                          <CheckCircle className="w-4 h-4" />
                          <span className="text-sm">Valid XML</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1 text-red-600">
                          <AlertCircle className="w-4 h-4" />
                          <span className="text-sm">Invalid XML</span>
                        </div>
                      )}
                    </div>

                    <div className="flex space-x-2">
                      <Button onClick={() => setEditableXml(selectedCubeXml)} variant="outline" size="sm">
                        Reset Changes
                      </Button>
                      <Button
                        onClick={saveXMLChanges}
                        disabled={!validateXML(editableXml).isValid || !selectedCubeForXmlEdit?.tags?.includes("imported")}
                        className="bg-orange-600 hover:bg-orange-700"
                        size="sm"
                      >
                        Save Changes
                      </Button>
                    </div>
                  </div>

                  {!selectedCubeForXmlEdit?.tags?.includes("imported") && (
                    <div className="p-3 bg-gray-50 rounded-lg border">
                      <p className="text-sm text-gray-600">
                        💡 <strong>Note:</strong> Only imported cubes can be edited through this interface. Server cubes should be edited through the MONZA administration interface, and saved cubes
                        can be re-edited in the Cube Designer.
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>

      {/* Import Cube Dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="flex items-center space-x-2">
              <Globe className="w-5 h-5 text-blue-600" />
              <span>Import Cube from Endpoint</span>
            </DialogTitle>
            <DialogDescription>Import XML cube definition - Easy and simple!</DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {/* Simple URL Input */}
            <div>
              <Label htmlFor="import-endpoint" className="text-sm font-medium">
                XML URL (Optional)
              </Label>
              <Input
                id="import-endpoint"
                value={importConfig.endpoint}
                onChange={e => setImportConfig(prev => ({ ...prev, endpoint: e.target.value }))}
                placeholder="http://localhost:8000/xml"
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">Leave empty if you want to paste XML content below</p>
              <p className="text-xs text-green-600 mt-1">✨ Auto-bypass for CORS/Firewall issues</p>
            </div>

            {/* Simple Name Input */}
            <div>
              <Label htmlFor="import-cube-name" className="text-sm font-medium">
                Give it a Name *
              </Label>
              <Input id="import-cube-name" value={importConfig.cubeName} onChange={e => setImportConfig(prev => ({ ...prev, cubeName: e.target.value }))} placeholder="My XML Cubes" className="mt-1" />
            </div>

            {/* Simple Description */}
            <div>
              <Label htmlFor="import-description" className="text-sm font-medium">
                Description (Optional)
              </Label>
              <Input
                id="import-description"
                value={importConfig.description}
                onChange={e => setImportConfig(prev => ({ ...prev, description: e.target.value }))}
                placeholder="What does this contain?"
                className="mt-1"
              />
            </div>

            {/* Simple Instructions */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <h4 className="font-medium text-green-900 mb-2">📋 Easy Steps</h4>
              <div className="text-sm text-green-800 space-y-1">
                <div>
                  <strong>Option 1:</strong> Enter URL above and click Import
                </div>
                <div>
                  <strong>Option 2:</strong> Paste XML content below
                </div>
                <div className="text-xs text-green-600 mt-2">That's it! Choose what works for you.</div>
              </div>
            </div>

            {/* Simple XML Paste */}
            <div>
              <Label htmlFor="xml-content" className="text-sm font-medium">
                📄 Or Paste Your XML Here
              </Label>
              <Textarea
                id="xml-content"
                value={importConfig.headers}
                onChange={e => setImportConfig(prev => ({ ...prev, headers: e.target.value }))}
                placeholder="Paste your XML content here..."
                className="mt-1 font-mono text-sm"
                rows={6}
              />
              <p className="text-xs text-gray-500 mt-1">Just copy and paste your XML - it's that simple!</p>
            </div>

            {/* Error Display */}
            {importError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-center space-x-2 text-red-800">
                  <XCircle className="w-4 h-4" />
                  <span className="font-medium">Import Error</span>
                </div>
                <p className="text-red-700 text-sm mt-1">{importError}</p>
              </div>
            )}
          </div>

          {/* Action Buttons - Fixed Footer */}
          <div className="flex-shrink-0 flex gap-3 pt-4 border-t bg-background">
            <Button onClick={handleImportFromEndpoint} disabled={importing || (!importConfig.endpoint && !importConfig.headers) || !importConfig.cubeName} className="flex-1">
              {importing ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Getting XML...
                </>
              ) : (
                <>
                  <Globe className="w-4 h-4 mr-2" />
                  Import XML
                </>
              )}
            </Button>
            <Button variant="outline" onClick={() => setShowImportDialog(false)} disabled={importing}>
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Connection Management Dialog */}
      <CubeConnectionManager
        isOpen={showConnectionDialog}
        onClose={() => setShowConnectionDialog(false)}
        onSave={handleSaveConnection}
        initialConnection={selectedCubeForConnection?.connection || cubeConnections[selectedCubeForConnection?.id]}
        cubeName={selectedCubeForConnection?.name || "Unknown Cube"}
      />
    </div>
  );
}
