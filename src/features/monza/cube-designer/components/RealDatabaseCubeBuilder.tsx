"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TableSelector } from "@/components/ui/table-selector";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Database,
  Download,
  Menu,
  Plus,
  Rocket,
  Save
} from "lucide-react";
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { DimensionPreviewDialog } from "@/components/composed/monza/DimensionPreviewDialog";
import { toast } from "@/hooks/use-toast";
import { useCubeXml } from "@/hooks/monza/useCubeXml";
import { useTableSelection } from "@/hooks/monza/useTableSelection";
import { deleteCubeAPI, getAllCubes, refreshCubes, saveOrUpdateCube } from "@/services/monza/cubeServices";
import { fetchTableColumns } from "@/services/monza/databaseTablesServices";
import { DatabaseColumn, DatabaseConnection } from "@/types/database";
import { CreateCubeDefinition, CubeDefinition, CubeStructure, SaveCubeResponse } from "@/types/monza/monza";
import { useRouter } from "next/navigation";
import ApplicationConnectedStep from "./ApplicationConnectedStep";
import AvailableFieldsPanel from "./AvailableFieldsPanel";
import { CalculatedMemberStep } from "./CalculatedMemberStep";
import CommonDialog from "./CommonDialog";
import { CubeSummaryStep } from "./CubeSummaryStep";
import { DimensionsStep } from "./DimensionsStep";
import { MeasuresStep } from "./MeasuresStep";
import { XmlEditModal } from "./XmlEditModal";
import RoleSelector from "@/components/ui/RoleSelector";
import { validateDimensions, validateMeasures, validateCalculatedMembers, DimensionErrors, MeasureErrors, CalculatedMemberErrors } from "@/hooks/monza/useCubeValidation";

// Types are now imported from @/types/database

type StepStatus = "waiting" | "in_progress" | "completed";

interface WorkflowStep {
  id:  "application"| "dimensions" | "measures" | "calculatedMember" | "preview";
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  status: StepStatus;
}

export default function RealDatabaseCubeBuilder() {
  const [activeStep, setActiveStep] = useState<"application"| "dimensions" | "measures" | "calculatedMember" | "preview">("application");

  // XML Editor state
  const [editableXML, setEditableXML] = useState<string>("");

  // XML Editing Modal state for deployed cubes
  const [showXmlEditModal, setShowXmlEditModal] = useState(false);

  // Current cube being edited (for save/autosave)
  const [currentCubeId, setCurrentCubeId] = useState<string | null>(null);

  // Column preview state
  const [showColumnPreview, setShowColumnPreview] = useState(false);
  const [previewColumn, setPreviewColumn] = useState<{ tableName: string; columnName: string; title?: string } | null>(null);

  const [cubeDefinition, setCubeDefinition] = useState<CubeDefinition>({
    schemaName: "",
    cubeName: "",
    tableName: "",
    dimensions: [],
    measures: [],
    calculatedMember: []
  });

  // XML validation and parsing functions
  const { generateXML, downloadXML } = useCubeXml({ cubeDefinition });


  const [sourceColumns, setSourceColumns] = useState<DatabaseColumn[]>([]);
  const [filteredColumns, setFilteredColumns] = useState<DatabaseColumn[]>([]);

  // Automatic ClickHouse connection configuration
  const [connectionConfig, setConnectionConfig] = useState<DatabaseConnection>(() => {
    // Initialize with environment-based defaults for automatic connection
    return {
      connectionType: "clickhouse",
      // Common fields
      username: process.env.NEXT_PUBLIC_CLICKHOUSE_USERNAME || "default",
      password: process.env.NEXT_PUBLIC_CLICKHOUSE_PASSWORD || "",
      // ClickHouse connection from environment
      hostname: process.env.NEXT_PUBLIC_CLICKHOUSE_HOST || "3.150.3.160",
      port: process.env.NEXT_PUBLIC_CLICKHOUSE_PORT || "8123",
      catalog: process.env.NEXT_PUBLIC_CLICKHOUSE_CATALOG || "default",
      schema: process.env.NEXT_PUBLIC_CLICKHOUSE_SCHEMA || "default",
      authMethod: "native" as const,
      useSSL: process.env.NEXT_PUBLIC_CLICKHOUSE_USE_SSL === "true",
      useProxy: false,
      useSSH: false,
      // Essbase defaults (not used for auto-connection)
      japiProvider: "http://10.13.1.13:13080/aps/JAPI",
      olapServer: "10.13.1.13",
      application: "Vision",
      cube: "Plan1",
    };
  });


  const [editingDimension, setEditingDimension] = useState<string | null>(null);
  const [editingMeasure, setEditingMeasure] = useState<string | null>(null);
  const [editingCalculatedMember, setEditingCalculatedMember] = useState<string | null>(null);
  
  // Validation errors state
  const [dimensionErrors, setDimensionErrors] = useState<DimensionErrors>({});
  const [measureErrors, setMeasureErrors] = useState<MeasureErrors>({});
  const [calculatedMemberErrors, setCalculatedMemberErrors] = useState<CalculatedMemberErrors>({});

  // Auto-validate dimensions when they change (real-time validation)
  useEffect(() => {
    // Only validate if there are errors to clear
    if (Object.keys(dimensionErrors).length > 0 && activeStep === "dimensions") {
      validateDimensions(cubeDefinition, setDimensionErrors);
    }
  }, [cubeDefinition.dimensions, activeStep]);

  // Auto-validate measures when they change (real-time validation)
  useEffect(() => {
    // Only validate if there are errors to clear
    if (Object.keys(measureErrors).length > 0 && activeStep === "measures") {
      validateMeasures(cubeDefinition, setMeasureErrors);
    }
  }, [cubeDefinition.measures, activeStep]);

  // Auto-validate calculated members when they change (real-time validation)
  useEffect(() => {
    // Only validate if there are errors to clear
    if (Object.keys(calculatedMemberErrors).length > 0 && activeStep === "calculatedMember") {
      validateCalculatedMembers(cubeDefinition, setCalculatedMemberErrors);
    }
  }, [cubeDefinition.calculatedMember, cubeDefinition.measures, activeStep]);
  
  const [connectionStatus, setConnectionStatus] = useState<"disconnected" | "connecting" | "connected" | "error">("disconnected");
  const [isLoading, setLoading] = useState(false);
  const [draftCubes, setDraftCubes] = useState<any[]>([]);
  const [isDraftMode, setIsDraftMode] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // ✅ PRESERVED: Cube exists dialog for cube name validation
  const [showCubeExistsDialog, setShowCubeExistsDialog] = useState(false);
  // Cube creation state and draft cubes
  const [isEditCubes, setIsEditCubes] = useState<boolean>(false);
  
  // Track which steps have been completed during edit mode
  const [freezeSteps, setFreezeSteps] = useState(false);
  const [editModeCompletedSteps, setEditModeCompletedSteps] = useState<Set<string>>(new Set());

  // XML Auto-fetching state
  const [isAutoFetchingXML, setIsAutoFetchingXML] = useState(false);
  const [availableCubeStructures, setAvailableCubeStructures] = useState<CubeStructure[]>([]);
  const [selectedCubeStructure, setSelectedCubeStructure] = useState<CubeStructure | null>(null);

  // New cube creation state
  const [showCreateCubeModal, setShowCreateCubeModal] = useState(false);
  const [isCreatingNewCube, setIsCreatingNewCube] = useState(false);
  const [newCubeData, setNewCubeData] = useState({
    cubeName: "",
    tableName: "",
    schemaName: "default",
    role: "",
  });

  // Sidebar collapse states
  const [isLeftSidebarCollapsed, setIsLeftSidebarCollapsed] = useState(false);
  const [isRightSidebarCollapsed, setIsRightSidebarCollapsed] = useState(false);

  // Save confirmation dialog state
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [pendingStepNavigation, setPendingStepNavigation] = useState<"dimensions" | "measures" | "calculatedMember" | "preview" | "application" | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Track changes made in each step
  const [hasChangesInDimensions, setHasChangesInDimensions] = useState(false);
  const [hasChangesInMeasures, setHasChangesInMeasures] = useState(false);
  const [hasChangesInCalculatedMember, setHasChangesInCalculatedMember] = useState(false);
  
  // Store initial snapshots when entering a step
  const [initialDimensionsSnapshot, setInitialDimensionsSnapshot] = useState<string>("");
  const [initialMeasuresSnapshot, setInitialMeasuresSnapshot] = useState<string>("");
  const [initialCalculatedMemberSnapshot, setInitialCalculatedMemberSnapshot] = useState<string>("");

  // Workflow steps configuration - Connection step removed, XML import added
  const [steps, setSteps] = useState<WorkflowStep[]>([
    {
      id: "application",
      title: "Application",
      description: "Connect to application and manage cubes",
      icon: Database,
      status: "in_progress",
    },
    {
      id: "dimensions",
      title: "Dimensions Designer",
      description: "Create and modify dimensions",
      icon: Menu,
      status: "waiting",
    },
    {
      id: "measures",
      title: "Measures Designer",
      description: "Define and configure measures",
      icon: Plus,
      status: "waiting",
    },
    {
      id: "calculatedMember",
      title: "Calculated Member Designer",
      description: "Define and configure calculated member",
      icon: Plus,
      status: "waiting",
    },
    {
      id: "preview",
      title: "Cube Summary",
      description: "Preview and export XML",
      icon: Download,
      status: "waiting",
    },
  ]);


  // Helper function to extract table name from cube data
  const extractTableName = (cube: any): string => {
    // Try different possible field names for table
    if (cube.tableName) return cube.tableName;
    if (cube.table_name) return cube.table_name;
    if (cube.table) return cube.table;

    // Try to extract from XML if available
    if (cube.xml) {
      try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(cube.xml, "text/xml");
        const tableElement = xmlDoc.querySelector("Table");
        if (tableElement) {
          const tableName = tableElement.getAttribute("name");
          if (tableName) return tableName;
        }
      } catch (error) {
        console.warn("Failed to extract table name from XML:", error);
      }
    }

    // Use cube name as fallback
    return cube.name || cube.cubeName || "Unknown Table";
  };

  // Helper function to extract dimensions from cube data
  const extractDimensions = (cube: any): string[] => {
    // First try from direct API response
    if (cube.dimensions && Array.isArray(cube.dimensions)) {
      return cube.dimensions.map((dim: any) => dim.name || dim).filter(Boolean);
    }
    // Try to extract from XML if available
    if (cube.xml) {
      try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(cube.xml, "text/xml");
        // Look for Dimension elements
        const dimensionElements = xmlDoc.querySelectorAll("Dimension");
        const dimensions: string[] = [];

        dimensionElements.forEach(dimElement => {
          const dimName = dimElement.getAttribute("name");
          if (dimName) {
            dimensions.push(dimName);
          }
        });

        if (dimensions.length > 0) {
          return dimensions;
        }
      } catch (error) {
        console.warn("Failed to extract dimensions from XML:", error);
      }
    }
    return [];
  };

  // Helper function to extract full dimension structure with hierarchy levels
  const extractFullDimensions = (cube: any): any[] => {
    // First try from direct API response
    if (cube.dimensions && Array.isArray(cube.dimensions)) {
      return cube.dimensions.map((dim: any) => ({
        id: dim.id || uuidv4(),
        name: dim.name || dim,
        allMemberName: dim.allMemberName || "All Items",
        type: dim.type || "String",
        levels: dim.levels || dim.hierarchies?.[0]?.levels || []
      }));
    }

    // Try to extract from XML if available
    if (cube.xml) {
      try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(cube.xml, "text/xml");

        // Look for Dimension elements
        const dimensionElements = xmlDoc.querySelectorAll("Dimension");
        const dimensions: any[] = [];

        dimensionElements.forEach((dimElement) => {
          const dimName = dimElement.getAttribute("name");
          if (dimName) {
            // Extract hierarchy levels from XML
            const hierarchyElement = dimElement.querySelector("Hierarchy");
            const levels: any[] = [];

            if (hierarchyElement) {
              const levelElements = hierarchyElement.querySelectorAll("Level");
              levelElements.forEach((levelElement, levelIndex) => {
                levels.push({
                  id: uuidv4(),
                  name: levelElement.getAttribute("name") || `Level ${levelIndex + 1}`,
                  column: levelElement.getAttribute("column") || "",
                  uniqueMembers: levelElement.getAttribute("uniqueMembers") === "true",
                  ordinalColumn: levelElement.getAttribute("ordinalColumn") || ""
                });
              });
            }

            dimensions.push({
              id: uuidv4(),
              name: dimName,
              allMemberName: "All Items",
              type: "String",
              levels: levels
            });
          }
        });

        if (dimensions.length > 0) {
          return dimensions;
        }
      } catch (error) {
        console.warn("Failed to extract full dimensions from XML:", error);
      }
    }
    return [];
  };

  // Helper function to extract measures from cube data
  const extractMeasures = (cube: any): string[] => {
    // First try from direct API response
    if (cube?.measures && Array.isArray(cube.measures)) {
      return cube?.measures.map((measure: any) => measure).filter(Boolean);
    }

    // Try to extract from XML if available
    if (cube.xml) {
      try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(cube.xml, "text/xml");

        // Look for Measure elements
        const measureElements = xmlDoc.querySelectorAll("Measure");
        const measures: string[] = [];

        measureElements.forEach(measureElement => {
          const measureName = measureElement.getAttribute("name");
          if (measureName) {
            measures.push(measureName);
          }
        });

        if (measures.length > 0) {
          return measures;
        }
      } catch (error) {
        console.warn("Failed to extract measures from XML:", error);
      }
    }

    return [];
  };

  // Handle creating a new cube
  const handleCreateNewCube = async () => {
    // sanitize cube name (trim + collapse spaces)
    const cleanedCubeName = newCubeData.cubeName.replace(/\s+/g, " ").trim();
    const cleanedTableName = newCubeData.tableName.trim();

    if (!cleanedCubeName || !cleanedTableName) {
      toast({
        title: "Missing Information",
        description: "Please provide both cube name and table name.",
        variant: "destructive",
      });
      return;
    }
    setIsCreatingNewCube(true);
    try {
      // 🔍 Step 1: Check if cube name already exists
      const allCubesResponse = await getAllCubes();
      if (allCubesResponse.success) {
        const existingCube = allCubesResponse.data.find(
          (cube: any) => cube.name.toLowerCase().trim() === cleanedCubeName.toLowerCase()
        );

        if (existingCube) {
          toast({
            title: "Cube Name Already Exists",
            description: `A cube named "${cleanedCubeName}" already exists. Please choose a different name.`,
            variant: "destructive",
          });
          setIsCreatingNewCube(false);
          return;
        }
      }

      // ✅ Step 2: Create minimal XML for draft cube
      let draftXml = `<Cube name="${cleanedCubeName}">\n`;
      draftXml += `  <Table name="${cleanedTableName}" />\n`;
      draftXml += `</Cube>`;
      console.log("XML: ", draftXml);

      // ✅ Step 3: Save draft cube to API with active: false
      const cubePayload: CreateCubeDefinition = {
        name: cleanedCubeName,
        xml: draftXml,
        active: true, // Draft mode
      };

      const response: SaveCubeResponse = await saveOrUpdateCube(cubePayload);
      if (!response.success) {
        throw new Error("Failed to create draft cube");
      }

      // ✅ Step 4: Update local state with API response
      setCubeDefinition({
        id: response.id,
        schemaName: newCubeData.schemaName.trim() || "default",
        cubeName: cleanedCubeName,
        tableName: cleanedTableName,
        dimensions: [],
        measures: [],
        calculatedMember: []
      });

      setCurrentCubeId(String(response.id));
      await analyzeSelectedTable(newCubeData.schemaName, cleanedTableName);

      // reset UI state
      setShowCreateCubeModal(false);
      setNewCubeData({
        cubeName: "",
        tableName: "",
        schemaName: "default",
        role: ""
      });
      setActiveStep("dimensions");
      setIsEditCubes(false);
      setIsDraftMode(true);
    } catch (error) {
      console.error("Failed to create new cube:", error);
      toast({
        title: "Error",
        description: "Failed to create new cube.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingNewCube(false);
    }
    handleLoadCubesFromApplication();
  };

  // Handle creating a draft cube
  const handleLoadDraftedCube = async (cube: any) => {
    setSelectedCubeStructure(
      selectedCubeStructure?.name === cube.name ? null : cube
    );

    // Support both API format and localStorage format
    const cubeName = cube.name || cube.cube_name;
    const tableName = cube.tableName || cube.table_name;
    const schemaName = cube.schemaName || cube.schema_name || "default";

    if (!cubeName?.trim() || !tableName?.trim()) {
      toast({
        title: "Invalid Draft Cube",
        description: "Draft cube is missing required information.",
        variant: "destructive",
      });
      return;
    }

    try {
      loadCubeStructure(cube);
      await analyzeSelectedTable(schemaName, tableName);

      setCubeDefinition({
        id: cube.id,
        schemaName: schemaName,
        cubeName: cubeName,
        tableName: tableName,
        dimensions: cube.fullDimensions || [],
        measures: cube.measures || [],
        calculatedMember: cube.calculatedMember || []
      });
      setEditModeCompletedSteps(new Set(["application"]));
      setCurrentCubeId(cube.id ? String(cube.id) : null);
      setActiveStep("dimensions");
      // Drafts should start in create mode
      setIsEditCubes(true);
      setIsDraftMode(true);
    } catch (error) {
      console.error("Failed to load cube:", error);
      toast({
        title: "Error",
        description: "Failed to load draft cube.",
        variant: "destructive",
      });
    }
  };

  //Delete Cube
  const handleDeleteCube = async () => {
    if (currentCubeId === null) {
      toast({
        title: "Missing cube id",
        description: "Cannot delete without a cube id.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsDeleting(true);
      // Call the delete API
      const res = await deleteCubeAPI(currentCubeId);

      if (!res.success) {
        throw new Error(res.message || "Failed to delete cube");
      }

      // Remove any draft with current id from localStorage
      const storedCubes = JSON.parse(localStorage.getItem("cubes") || "[]");
      const afterRemoval = storedCubes.filter((c: any) => c.id !== currentCubeId);
      localStorage.setItem("cubes", JSON.stringify(afterRemoval));
      setDraftCubes(afterRemoval);

      // Reset state and navigate back to dashboard
      setCurrentCubeId(null);
      setIsEditCubes(false);
      setIsDraftMode(false);
      setShowDeleteDialog(false);
      setFreezeSteps(false);
      handleLoadCubesFromApplication();
      setCubeDefinition({
        schemaName: "",
        cubeName: "",
        tableName: "",
        dimensions: [],
        measures: [],
        calculatedMember: []
      });

      toast({
        title: "Cube Deleted",
        description: `Cube "${cubeDefinition.cubeName}" has been removed.`,
      });

    } catch (e) {
      toast({
        title: "Delete failed",
        description: e instanceof Error ? e.message : "Unknown error",
        variant: "destructive",
      });
      console.error(e);
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  // Load cubes from application list api
  const handleLoadCubesFromApplication = async () => {
    setIsAutoFetchingXML(true); // Reuse this state for loading indicator

    try {
      setLoading(true);
      const response = await getAllCubes();
      if (!response.success) {
        throw new Error("Failed to load cubes");
      }
      if (response.success && response.data.length > 0) {
        // Convert cubes to the expected format
        const cubeStructures = response.data.flatMap((cube: any) => {
          if (!cube.parsedData || cube.parsedData.length === 0) return [];

          // Each cube can have multiple parsedData entries
          return cube.parsedData.map((parsed: any) => {
            const tableName = extractTableName(parsed);
            const dimensions = extractDimensions(parsed);
            const fullDimensions = extractFullDimensions(parsed);
            const measures = extractMeasures(parsed);

            return {
              id: cube?.id,
              name: cube.name || cube.cubeName,
              schemaName: cube.schemaName || "default",
              tableName: tableName,
              dimensions: dimensions,
              fullDimensions: fullDimensions,
              measures: measures,
              calculatedMembers: parsed.calculatedMembers || [],
              xmlContent: parsed.xml || cube.xml || "",
              cubeId: parsed.id || cube.id,
              active: cube.active ?? parsed.active ?? true,
            };
          });
        });

        // Separate active cubes and draft cubes
        const activeCubes = cubeStructures.filter((cube: any) => cube.active !== false);
        const draftCubesFromAPI = cubeStructures.filter((cube: any) => cube.active === false);

        setAvailableCubeStructures(activeCubes);
        setDraftCubes(draftCubesFromAPI);

        // Auto-select the first cube if only one is available
        if (cubeStructures.length === 1) {
          setSelectedCubeStructure(cubeStructures[0]);
        }
        if (response.data && response.data.length > 0) {
          console.log("🔍 Raw API response sample (first cube):", {
            rawCube: response.data[0],
            keys: Object.keys(response.data[0]),
          });
        }
      } else {
        console.error("❌ Cube loading failed");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      console.error(errorMessage, "❌ Application cube loading error:", error);
    } finally {
      setLoading(false);
      setFreezeSteps(false);
      setIsAutoFetchingXML(false);
      setSelectedCubeStructure(null);
      // Only reset edit mode completed steps, but preserve cubeDefinition if user is working on a cube
      if (!currentCubeId && activeStep !== "application") {
        // Only clear if not working on a cube and not on application step
        setEditModeCompletedSteps(new Set());
      } else {
        setEditModeCompletedSteps(new Set());
      }
      // DO NOT clear cubeDefinition here - it should be preserved if user is working on a cube
    }
  };

  // Handle XML editing for deployed cubes
  const handleEditXML = (id: any) => {
    if (!id) return;
    setShowXmlEditModal(true);
  };

  // Handle table mapping changes for cube structures
  const handleCubeTableChange = (cubeIndex: number, tableName: string) => {

    const updatedCubes = [...availableCubeStructures];
    if (updatedCubes[cubeIndex]) {
      updatedCubes[cubeIndex] = {
        ...updatedCubes[cubeIndex],
        tableName: tableName,
      };

      setAvailableCubeStructures(updatedCubes);

      // If this is the currently selected cube, update the cube definition as well
      if (selectedCubeStructure && selectedCubeStructure.name === updatedCubes[cubeIndex].name) {
        setSelectedCubeStructure(updatedCubes[cubeIndex]);
        setCubeDefinition(prev => ({
          ...prev,
          tableName: tableName,
        }));
      }
    }
  };

  // Load cube structure into cube definition
  const loadCubeStructure = (cubeStructure: any) => {
    // Use fullDimensions if available, otherwise extract from XML
    let fullDimensions = cubeStructure.fullDimensions || [];
    setCurrentCubeId(cubeStructure?.id ? String(cubeStructure.id) : null);
    if (fullDimensions.length === 0) {
      fullDimensions = extractFullDimensions({
        xml: cubeStructure.xmlContent,
        dimensions: cubeStructure.dimensions
      });
    }

    // Set basic cube info
    setCubeDefinition(prev => ({
      ...prev,
      id: cubeStructure.id,
      schemaName: cubeStructure.schemaName,
      cubeName: cubeStructure.name,
      tableName: cubeStructure.tableName,
      dimensions: fullDimensions.length > 0 ? fullDimensions : cubeStructure.dimensions.map((dimName: string, index: number) => ({
        id: `dim_${index}_${Date.now()}`,
        name: dimName,
        allMemberName: `All ${dimName}`,
        type: "String" as const,
        levels: [
          {
            id: `level_${index}_${Date.now()}`,
            name: dimName,
            column: `${dimName.toLowerCase().replace(/\s+/g, "_")}_id`,
            uniqueMembers: true,
            ordinalColumn: "",
          },
        ],
      })),
      measures: cubeStructure?.measures.map((measure: any, index: number) => ({
        id: `measure_${index}_${Date.now()}`,
        name: measure?.name,
        column: measure?.column,
        aggregator: measure?.aggregator,
        formatString: measure?.formatString,
        visible: true,
      })),
      calculatedMember: cubeStructure.calculatedMembers?.map((cm: any, index: number) => ({
        id: `calc_${index}_${Date.now()}`,
        name: cm?.name || "",
        formula: cm?.formula || "",
        formatString: cm?.properties?.find((p: any) => p.name === "FORMAT_STRING")?.value || "#,##0.00",
        solveOrder: cm?.properties?.find((p: any) => p.name === "SOLVE_ORDER")?.value || "1",
      })) || [],
    }));

    // Set XML
    setEditableXML(cubeStructure.xmlContent);
  };

  // Check application status and load cubes when on application step
  useEffect(() => {
    if (activeStep === "application") {
      handleLoadCubesFromApplication();
    }
  }, [activeStep]);

  useEffect(() => {
    if (selectedCubeStructure) {
      analyzeSelectedTable(selectedCubeStructure?.schemaName, selectedCubeStructure?.tableName);
    }
  }, [cubeDefinition, selectedCubeStructure]);

  useEffect(() => {
    const storedDrafts = JSON.parse(localStorage.getItem("cubes") || "[]");
    setDraftCubes(storedDrafts);
  }, []);

  // Update step status based on progress - Updated for new workflow
  useEffect(() => {
     if (freezeSteps) return;
    const hasCreatedCube = Boolean(
      (cubeDefinition.cubeName && cubeDefinition.cubeName.trim()) &&
      (cubeDefinition.tableName && cubeDefinition.tableName.trim())
    );

    // New: Check if at least one dimension has levels
    // const hasValidDimensionWithLevels =
    //   Array.isArray(cubeDefinition.dimensions) &&
    //   cubeDefinition.dimensions.some(dim => Array.isArray(dim.levels) && dim.levels.length > 0);
    const hasValidDimensionWithLevels =
      Array.isArray(cubeDefinition.dimensions) &&
      cubeDefinition.dimensions.some(dim => Array.isArray(dim.levels) && 
        dim.levels?.some(level =>
          level.column?.trim() &&
          level.name?.trim()
        )
      );

    const hasValidMeasures =
      Array.isArray(cubeDefinition.measures) && cubeDefinition.measures?.length > 0;

    setSteps(prevSteps =>
      prevSteps.map((step) => {
        let computedStatus: StepStatus = step.status;

        // ✅ When editing an existing cube: use different logic
        if (isEditCubes) {
          // If this step has been completed during edit mode
          if (editModeCompletedSteps.has(step.id)) {
            computedStatus = "completed";
          }
          // If this is the current active step
          else if (activeStep === step.id) {
            computedStatus = "in_progress";
          }
          // Otherwise, check if it can be accessed based on cube data
          else {
            switch (step.id) {
              case "application":
                computedStatus = hasCreatedCube ? "in_progress" : "waiting";
                break;
              case "dimensions":
                computedStatus = hasCreatedCube ? "in_progress" : "waiting";
                break;
              case "measures":
                computedStatus = hasValidDimensionWithLevels ? "in_progress" : "waiting";
                break;
              case "calculatedMember":
                computedStatus = hasValidMeasures && hasValidDimensionWithLevels ? "in_progress" : "waiting";
                break;
              case "preview":
                computedStatus = hasValidDimensionWithLevels && hasValidMeasures ? "in_progress" : "waiting";
                break;
              default:
                computedStatus = "waiting";
                break;
            }
          }
        } else {
          // Normal mode: original logic
          switch (step.id) {
            case "application":
              computedStatus =
                isDraftMode || availableCubeStructures.length > 0 && selectedCubeStructure
                  ? "completed"
                  : availableCubeStructures.length > 0 || isAutoFetchingXML
                    ? "in_progress"
                    : "waiting";
              break;

            case "dimensions":
              computedStatus = hasValidDimensionWithLevels
                ? "completed"
                : hasCreatedCube
                  ? "in_progress"
                  : "waiting";
              break;

            case "measures":
              computedStatus = hasValidMeasures
                ? "completed"
                : hasValidDimensionWithLevels
                  ? "in_progress"
                  : "waiting";
              break;

            case "calculatedMember":
              computedStatus =
                activeStep === "preview" && hasValidMeasures
                  ? "completed"
                  : hasValidMeasures && hasValidDimensionWithLevels
                    ? "in_progress"
                    : "waiting";
              break;

            case "preview":
              computedStatus =
                hasValidDimensionWithLevels && hasValidMeasures && activeStep === "preview"
                  ? "completed"
                  : hasValidDimensionWithLevels && hasValidMeasures
                    ? "in_progress"
                    : "waiting";
              break;

            default:
              break;
          }
        }
        return { ...step, status: computedStatus };
      })
    );
  }, [availableCubeStructures.length, selectedCubeStructure, cubeDefinition, isAutoFetchingXML, isEditCubes, activeStep, editModeCompletedSteps, isDraftMode]);

  // Take snapshot when entering a step and reset change flags
  useEffect(() => {
    if (activeStep === "dimensions") {
      setInitialDimensionsSnapshot(JSON.stringify(cubeDefinition.dimensions));
      setHasChangesInDimensions(false);
    } else if (activeStep === "measures") {
      setInitialMeasuresSnapshot(JSON.stringify(cubeDefinition.measures));
      setHasChangesInMeasures(false);
    } else if (activeStep === "calculatedMember") {
      setInitialCalculatedMemberSnapshot(JSON.stringify(cubeDefinition.calculatedMember));
      setHasChangesInCalculatedMember(false);
    }
  }, [activeStep]);

  // Monitor changes in dimensions
  useEffect(() => {
    if (activeStep === "dimensions" && initialDimensionsSnapshot) {
      const currentSnapshot = JSON.stringify(cubeDefinition.dimensions);
      setHasChangesInDimensions(currentSnapshot !== initialDimensionsSnapshot);
    }
  }, [cubeDefinition.dimensions, activeStep, initialDimensionsSnapshot]);

  // Monitor changes in measures
  useEffect(() => {
    if (activeStep === "measures" && initialMeasuresSnapshot) {
      const currentSnapshot = JSON.stringify(cubeDefinition.measures);
      setHasChangesInMeasures(currentSnapshot !== initialMeasuresSnapshot);
    }
  }, [cubeDefinition.measures, activeStep, initialMeasuresSnapshot]);

  // Monitor changes in calculated members
  useEffect(() => {
    if (activeStep === "calculatedMember" && initialCalculatedMemberSnapshot) {
      const currentSnapshot = JSON.stringify(cubeDefinition.calculatedMember);
      setHasChangesInCalculatedMember(currentSnapshot !== initialCalculatedMemberSnapshot);
    }
  }, [cubeDefinition.calculatedMember, activeStep, initialCalculatedMemberSnapshot]);

  const analyzeSelectedTable = async (schemaName?: string, tableName?: string) => {
    // const schemaToAnalyze = schemaName || "default";
    const schemaToAnalyze = process.env.NEXT_PUBLIC_CLICKHOUSE_SCHEMA || "default";
    const tableToAnalyze = tableName || cubeDefinition.tableName;

    if (!tableToAnalyze) {
      console.error("No table name provided for analysis");
      alert("Please select a table first");
      return;
    }

    try {
      const dataResponse = await fetchTableColumns(schemaToAnalyze, tableToAnalyze);
      const columns: DatabaseColumn[] =
        dataResponse?.columns?.map((row: any) => ({
          name: row.column_name,
          type: row.data_type,
          isNullable: row.is_nullable === "YES"
        })) ?? [];

      if (!cubeDefinition.tableName && tableToAnalyze) {
        setCubeDefinition((prev) => ({ 
          ...prev, 
          tableName: tableToAnalyze,
          // Preserve cubeName and schemaName if they exist
          cubeName: prev.cubeName || "",
          schemaName: prev.schemaName || schemaToAnalyze
        }));
      }
      setSourceColumns(columns);
    } catch (error) {
      alert(
        "Failed to analyze table: " +
        (error instanceof Error ? error.message : "Unknown error")
      );
    }
  };

  const router = useRouter();


  // Explore database to discover catalogs and schemas
  const tableSel = useTableSelection({
    connectionConfig,
    setConnectionConfig,
    analyzeSelectedTable,
    setCubeDefinition,
    cubeDefinition,
  });

  // Filter columns based on search and cardinality
  useEffect(() => {
    const filtered = sourceColumns.filter(column => column?.name?.toLowerCase());
    setFilteredColumns(filtered);
  }, [sourceColumns]);

  // Save cube at each step without navigation/refresh
  const saveAndContinue = async (): Promise<boolean> => {
    const { cubeName } = cubeDefinition;

    // --- Basic Validation ---
    if (!cubeName) {
      toast({
        title: "Missing Information",
        description: "Cube name is required before saving.",
        variant: "destructive",
      });
      return false;
    }

    // --- Validate based on current step ---
    if (activeStep === "dimensions") {
      const isValid = validateDimensions(cubeDefinition, setDimensionErrors);
      if (!isValid) {
        toast({
          title: "Validation Errors",
          description: "Please fix the errors shown below the dimensions before continuing.",
          variant: "destructive",
        });
        return false;
      }
    } else if (activeStep === "measures") {
      const isValid = validateMeasures(cubeDefinition, setMeasureErrors);
      if (!isValid) {
        toast({
          title: "Validation Errors",
          description: "Please fix the errors shown below the measures before continuing.",
          variant: "destructive",
        });
        return false;
      }
    } else if (activeStep === "calculatedMember") {
      const isValid = validateCalculatedMembers(cubeDefinition, setCalculatedMemberErrors);
      if (!isValid) {
        toast({
          title: "Calculated Member Validation Errors",
          description: "Please fix the errors shown in the calculated member step before continuing.",
          variant: "destructive",
        });
        setShowSaveDialog(false);
        return false;
      }
    }

    try {
      const cubeXml = generateXML();

      const isUpdate = Boolean(cubeDefinition.id || (currentCubeId && isEditCubes));
      const cubeIdForUpdate = cubeDefinition.id || (isEditCubes && currentCubeId ? currentCubeId : null);

      // --- Determine active status ---
      const activeStatus = isDraftMode ? false : true;

      // --- Prepare payload for API ---
      const cubePayload: CreateCubeDefinition = {
        // Include id only if updating an existing cube
        ...(isUpdate && cubeIdForUpdate ? { id: cubeIdForUpdate } : {}),
        name: cubeName,
        xml: cubeXml,
        active: activeStatus,
      };

      // --- Call API (single endpoint) ---
      const response: SaveCubeResponse = await saveOrUpdateCube(cubePayload);
      if (!response.success) throw new Error("Failed to save cube");

      // --- Update currentCubeId and cubeDefinition.id after successful save ---
      if (response.id && !cubeDefinition.id) {
        setCurrentCubeId(response.id);
        setCubeDefinition(prev => ({ ...prev, id: response.id }));
        setIsEditCubes(true);
      }

      return true;
    } catch (error) {
      console.error("❌ Failed to save cube:", error);
      return false;
    }
  };

  const saveCacheCubeData = async () => {
    const { cubeName, dimensions, measures } = cubeDefinition;

    // --- Validation ---
    if (!cubeName) {
      toast({
        title: "Missing Information",
        description: "Cube name is required before saving.",
        variant: "destructive",
      });
      return;
    }

    // Validate that cube has at least one dimension and one measure when activating (active: true)
    if (isDraftMode) {
      if (dimensions.length === 0) {
        toast({
          title: "Missing Dimensions",
          description: "Cube must contain at least one dimension before activation.",
          variant: "destructive",
        });
        return;
      }

      if (measures.length === 0) {
        toast({
          title: "Missing Measures",
          description: "Cube must contain at least one measure before activation.",
          variant: "destructive",
        });
        return;
      }
    }

    // Validate dimensions using inline validation
    const isDimensionsValid = validateDimensions(cubeDefinition, setDimensionErrors);
    if (!isDimensionsValid) {
      setActiveStep("dimensions");
      toast({
        title: "Dimension Validation Errors",
        description: "Please fix the errors shown in the Dimensions step.",
        variant: "destructive",
      });
      return;
    }

    // Validate measures using inline validation
    const isMeasuresValid = validateMeasures(cubeDefinition, setMeasureErrors);
    if (!isMeasuresValid) {
      setActiveStep("measures");
      toast({
        title: "Measure Validation Errors",
        description: "Please fix the errors shown in the Measures step.",
        variant: "destructive",
      });
      return;
    }

    // Validate calculated members if any exist
    if (cubeDefinition.calculatedMember && cubeDefinition.calculatedMember.length > 0) {
      const isValid = validateCalculatedMembers(cubeDefinition, setCalculatedMemberErrors);
      if (!isValid) {
        setActiveStep("calculatedMember");
        toast({
          title: "Calculated Member Validation Errors",
          description: "Please fix the errors shown in the calculated member step before continuing.",
          variant: "destructive",
        });
        return;
      }
    }

    // const hasValidDimensions =
    //   Array.isArray(dimensions) &&
    //   dimensions.some((dim) => Array.isArray(dim.levels) && dim.levels.length > 0);

    // if (!hasValidDimensions) {
    //   toast({
    //     title: "Missing Information",
    //     description:
    //       "Cube must contain at least one dimension with at least one level.",
    //     variant: "destructive",
    //   });
    //   return;
    // }

    // const hasValidMeasures = Array.isArray(measures) && measures.length > 0;
    // if (!hasValidMeasures) {
    //   toast({
    //     title: "Missing Information",
    //     description: "Cube must contain at least one measure.",
    //     variant: "destructive",
    //   });
    //   return;
    // }

    try {
      const cubeXml = generateXML();

      const isUpdate = Boolean(cubeDefinition.id || (currentCubeId && isEditCubes));
      const cubeIdForUpdate = cubeDefinition.id || (isEditCubes && currentCubeId ? currentCubeId : null);

      // --- Prepare local ID for localStorage ---
      const localCubeId = currentCubeId || uuidv4();

      // --- Determine active status ---
      // If currently in draft mode and being saved from preview step, activate it (active: true)
      // Otherwise, keep it as draft (active: false) or maintain existing status
      const shouldActivate = isDraftMode && activeStep === "preview";
      const activeStatus = shouldActivate ? true : (isUpdate ? undefined : false);

      // --- Prepare payload for API ---
      const cubePayload: CreateCubeDefinition = {
        // Include id only if updating an existing cube
        ...(isUpdate && cubeIdForUpdate ? { id: cubeIdForUpdate } : {}),
        name: cubeName,
        xml: cubeXml,
        active: activeStatus !== undefined ? activeStatus : true,
      };

      // --- Save to localStorage (draft or final cache) ---
      const storedCubes = JSON.parse(localStorage.getItem("cubes") || "[]");

      const updatedCubes = isUpdate
        ? storedCubes.map((c: any) =>
          c.id === localCubeId ? { ...c, ...cubePayload } : c
        )
        : [...storedCubes, { id: localCubeId, ...cubePayload }];

      localStorage.setItem("cubes", JSON.stringify(updatedCubes));

      // --- Call API (single endpoint) ---
      const response: SaveCubeResponse = await saveOrUpdateCube(cubePayload);
      if (!response.success) throw new Error("Failed to save cube");

      // setSaveSuccess(true);
      // setLastSaveAction(isEditCubes ? "update" : "create");
      const refreshResponse = await refreshCubes();
      if (!refreshResponse.success) throw new Error("Failed to refresh cubes");

      // --- Handle Draft Cleanup ---
      if (!isUpdate && currentCubeId) {
        // Remove old draft cube after successful creation
        const filtered = updatedCubes.filter(
          (c: any) => c.id !== currentCubeId
        );
        localStorage.setItem("cubes", JSON.stringify(filtered));
        setDraftCubes(filtered);
        setIsEditCubes(true);
        setIsDraftMode(false);
      }

      // --- Update currentCubeId and cubeDefinition.id after successful save ---
      if (response.id) {
        setCurrentCubeId(response.id);
        setCubeDefinition(prev => ({ ...prev, id: response.id }));
      }

      // --- Show success message ---
      toast({
        title: isUpdate ? "Cube Updated" : "Cube Created",
        description: `Cube "${cubeName}" has been ${isUpdate ? "updated" : "created"} successfully.`,
      });

      // --- Navigate to application step after successful save/update ---
      setActiveStep("application");

    } catch (error) {
      console.error("❌ Failed to save cache cube data:", error);
      toast({
        title: "Error",
        description: `Failed to save cube: ${error instanceof Error ? error.message : "Unknown error"
          }`,
        variant: "destructive",
      });
    } finally {
      setSelectedCubeStructure(null);
      setIsEditCubes(false);
      setFreezeSteps(false);
      setEditModeCompletedSteps(new Set()); // Reset completed steps after saving
      setCurrentCubeId(null); // Clear current cube ID
      setIsDraftMode(false); // Exit draft mode
      // Clear cube definition to reset step statuses
      setCubeDefinition({
        schemaName: "",
        cubeName: "",
        tableName: "",
        dimensions: [],
        measures: [],
        calculatedMember: []
      });
      handleLoadCubesFromApplication();
    }
  };

  // const handleDeleteDraftedCube = (cubeOrId: any) => {
  //   const idToDelete = typeof cubeOrId === "string" ? cubeOrId : cubeOrId?.id;
  //   if (!idToDelete) return;

  //   const storedCubes = JSON.parse(localStorage.getItem("cubes") || "[]");
  //   const updatedCubes = storedCubes.filter((c: any) => c.id !== idToDelete);
  //   localStorage.setItem("cubes", JSON.stringify(updatedCubes));
  //   setDraftCubes(updatedCubes);
  // }

  const closeColumnPreview = () => {
    setShowColumnPreview(false);
    setPreviewColumn(null);
  };

  useEffect(() => {
    if (activeStep === "application") {
      const xml = generateXML();
      setEditableXML(xml);
    }
  }, [cubeDefinition, activeStep]);

  // Sync editable XML when cube definition changes
  useEffect(() => {
    if (activeStep === "preview") {
      const xml = generateXML();
      setEditableXML(xml);
    }
  }, [cubeDefinition, activeStep]);

  // const hasValidDimensionWithLevels = cubeDefinition.dimensions.some(dim => dim.levels?.length > 0);
  const hasValidDimensionWithLevels = cubeDefinition.dimensions.some(dim =>
    dim.levels?.some(level =>
      level.column?.trim() &&
      level.name?.trim()
    )
  );

  const getStepStatusIcon = (status: StepStatus) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-white" />;
      case "in_progress":
        return <Circle className="w-5 h-5 text-white" />;
      case "waiting":
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStepStatusColor = (status: StepStatus, isActive: boolean) => {
    if (isActive) {
      return "bg-teal-600 text-white border-teal-600";
    }
    switch (status) {
      case "completed":
        return "bg-green-600 text-white border-green-600";
      case "in_progress":
        return "bg-teal-500 text-white border-teal-500";
      case "waiting":
        return "bg-gray-300 text-gray-500 border-gray-300";
    }
  };

  const getStepStatusLabel = (status: StepStatus) => {
    switch (status) {
      case "completed":
        return "COMPLETED";
      case "in_progress":
        return "IN PROGRESS";
      case "waiting":
        return "WAITING";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="min-h-screen bg-gray-50">
          <div className="flex bg-gradient-to-br from-green-50 via-gray-50 to-green-100" 
          // style={{ height: "calc(100vh - 64px)" }}
          >
            {/* Workflow Sidebar */}
            <div className={`${isLeftSidebarCollapsed ? 'w-16' : 'w-80'} bg-white shadow-xl border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out relative flex-shrink-0`}>
              {/* Collapse Toggle Button */}
              <div className="absolute top-4 right-[-17px] z-20">
                <button
                  onClick={() => setIsLeftSidebarCollapsed(!isLeftSidebarCollapsed)}
                  className="p-2 rounded-lg bg-white shadow-md border border-gray-200 hover:bg-gray-50 transition-colors"
                  title={isLeftSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                  {isLeftSidebarCollapsed ? (
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                  ) : (
                    <ChevronLeft className="w-4 h-4 text-gray-600" />
                  )}
                </button>
              </div>

              {/* Header */}
              {activeStep === "application"&& !isLeftSidebarCollapsed && (
                <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-green-50 to-teal-50">
                  <h1 className="text-xl font-semibold text-gray-900">Cube Builder Wizard</h1>
                  <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                    Build and deploy OLAP cubes from your database. Connect to your data source, analyze fields, design dimensions and measures, then deploy to MONZA for business intelligence.
                  </p>
                </div>
              )}
              {/* Workflow Steps */}
              <div className={`flex-1 ${isLeftSidebarCollapsed ? 'p-2' : 'p-6'} bg-gray-50 transition-all duration-300 ease-in-out`}>
                {/* Progress indicator for collapsed view */}
                {isLeftSidebarCollapsed && (
                  <div className="mb-4 flex flex-col items-center">
                    <div className="text-xs text-gray-500 mb-2">
                      {steps.filter(step => step.status === "completed").length}/{steps.length}
                    </div>
                    <div className="w-8 h-1 bg-gray-200 rounded-full">
                      <div
                        className="h-1 bg-gradient-to-r from-teal-500 to-green-500 rounded-full transition-all duration-500"
                        style={{ width: `${(steps.filter(step => step.status === "completed").length / steps.length) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-4">
                  {steps.map((step, index) => {
                    const isActive = activeStep === step.id;
                    const hasCreatedCube = Boolean((cubeDefinition.cubeName && cubeDefinition.cubeName.trim()) && (cubeDefinition.tableName && cubeDefinition.tableName.trim()));
                    const previousStepAccessible = index === 0 || steps[index - 1].status === "completed" || steps[index - 1].status === "in_progress";
                    const hasValidMeasures = Array.isArray(cubeDefinition.measures) && cubeDefinition.measures.length > 0;
                    const isDimensionsStep = step.id === "dimensions";
                    const isMeasuresStep = step.id === "measures";
                    const isPreviewStep = step.id === "preview";
                    const canAccess = isDimensionsStep
                      ? hasCreatedCube && previousStepAccessible
                      : isMeasuresStep
                        ? hasValidDimensionWithLevels && previousStepAccessible // Require levels before Measures
                        : step.id === "calculatedMember"
                          ? hasValidDimensionWithLevels && hasValidMeasures && previousStepAccessible // Require both before Calculated Member
                          : isPreviewStep
                            ? hasValidDimensionWithLevels && hasValidMeasures && previousStepAccessible // Require both before Preview
                            : previousStepAccessible;

                    if (isLeftSidebarCollapsed) {
                      // Collapsed view - show only icons
                      return (
                        <motion.div key={step.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }}>
                          <button
                            onClick={() => {
                              if (canAccess) {
                                // Check if we need to show save dialog when navigating between specific steps
                                const shouldShowSaveDialog = 
                                  (activeStep === "dimensions" && hasChangesInDimensions && (step.id === "measures" || step.id === "calculatedMember" || step.id === "preview")) ||
                                  (activeStep === "measures" && hasChangesInMeasures && (step.id === "calculatedMember" || step.id === "preview" || step.id === "dimensions")) ||
                                  (activeStep === "calculatedMember" && hasChangesInCalculatedMember && (step.id === "preview" || step.id === "dimensions" || step.id === "measures"));

                                if (shouldShowSaveDialog) {
                                  // Show save dialog
                                  setPendingStepNavigation(step.id);
                                  setShowSaveDialog(true);
                                  return;
                                }

                                setActiveStep(step.id);
                              }
                            }}
                            disabled={!canAccess}
                            className={`w-full flex flex-col items-center p-3 rounded-lg transition-all duration-200 ${canAccess ? "cursor-pointer hover:shadow-sm" : "cursor-not-allowed opacity-50"} ${isActive ? "bg-white shadow-md border border-teal-100" : "bg-white hover:bg-gray-50"
                              }`}
                            title={`${step.title} - ${step.description}`}
                          >
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-200 
                               ${getStepStatusColor(step.status, isActive)} relative
                            `}
                            >
                              {step.status === "in_progress" && isActive ? (
                                <Clock className="w-5 h-5 text-white" />
                              ) : (
                                <span>{index + 1}</span>
                              )}
                            </div>
                          </button>
                        </motion.div>
                      );
                    }

                    // Expanded view - show full content
                    return (
                      <motion.div key={step.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }}>
                        <button
                          onClick={() => {
                            if (canAccess) {
                              // Check if we need to show save dialog when navigating between specific steps
                              const shouldShowSaveDialog = 
                                (activeStep === "dimensions" && hasChangesInDimensions && (step.id === "measures" || step.id === "calculatedMember" || step.id === "preview")) ||
                                (activeStep === "measures" && hasChangesInMeasures && (step.id === "calculatedMember" || step.id === "preview" || step.id === "dimensions")) ||
                                (activeStep === "calculatedMember" && hasChangesInCalculatedMember && (step.id === "preview" || step.id === "dimensions" || step.id === "measures"));

                              if (shouldShowSaveDialog) {
                                // Show save dialog
                                setPendingStepNavigation(step.id);
                                setShowSaveDialog(true);
                                return;
                              }

                              // Mark the current step as completed when navigating away in edit mode
                              if (isEditCubes && activeStep !== step.id) {
                                setEditModeCompletedSteps(prev => new Set(prev).add(activeStep));
                              }
                              setActiveStep(step.id);
                            }
                            if (step.id !== "measures") {
                              setCubeDefinition((prev) => ({
                                ...prev,
                                calculatedMember: prev.calculatedMember.filter(
                                  (cm) => cm.name.trim() !== "" && cm.formula.trim() !== ""
                                ),
                              }));
                            }
                            if (step.id === "application") {
                              setSelectedCubeStructure(null);
                              setIsEditCubes(false);
                              setEditModeCompletedSteps(new Set()); // Reset completed steps when going back to application
                              setCurrentCubeId(null); // Clear current cube ID
                              setIsDraftMode(false); // Exit draft mode
                              // Clear cube definition to reset step statuses
                              setCubeDefinition({
                                schemaName: "",
                                cubeName: "",
                                tableName: "",
                                dimensions: [],
                                measures: [],
                                calculatedMember: []
                              });
                            }
                          }}
                          disabled={!canAccess}
                          className={`w-full text-left p-4 rounded-lg transition-all duration-200 ${canAccess ? "cursor-pointer hover:shadow-sm" : "cursor-not-allowed opacity-50"} ${isActive ? "bg-white shadow-md border border-teal-100" : "bg-white hover:bg-gray-50"
                            }`}
                        >
                          <div className="flex items-start space-x-3">
                            {/* Step Icon and Status */}
                            <div className="flex-shrink-0 flex flex-col items-center">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${getStepStatusColor(step.status, isActive)}`}>
                                {step.status === "in_progress" && isActive ? <Clock className="w-5 h-5 text-white animate-pulse" /> : getStepStatusIcon(step.status)}
                              </div>
                              {index < steps.length - 1 && <div className={`w-0.5 h-8 mt-2 transition-all duration-300 ${step.status === "completed" ? "bg-green-400" : "bg-gray-300"}`} />}
                            </div>

                            {/* Step Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <h3 className={`text-xs font-medium tracking-wide ${isActive ? "text-teal-600" : "text-gray-500"}`}>STEP {index + 1}</h3>
                                <span
                                  className={`text-xs px-2 py-1 rounded-full font-medium uppercase tracking-wide ${step.status === "completed" ? "bg-green-100 text-green-700" : step.status === "in_progress" ? "bg-teal-100 text-teal-700" : "bg-gray-100 text-gray-500"
                                    }`}
                                >
                                  {getStepStatusLabel(step.status)}
                                </span>
                              </div>
                              <h4 className={`text-lg font-semibold mb-1 ${isActive ? "text-gray-900" : "text-gray-700"}`}>{step.title}</h4>
                              <p className={`text-sm ${isActive ? "text-gray-600" : "text-gray-500"}`}>{step.description}</p>
                            </div>
                          </div>
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden bg-white transition-all duration-300 ease-in-out min-w-0">
              {/* Content Header */}
              <div className="bg-gradient-to-r from-white to-green-50 border-b border-gray-200 px-8 py-6 transition-all duration-300 ease-in-out">
                {/* Progress Bar */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                    <span className="text-sm text-gray-500">
                      {steps.filter(step => step.status === "completed").length} of {steps.length} steps completed
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-teal-500 to-green-500 h-2 rounded-full transition-all duration-500 ease-in-out"
                      style={{ width: `${(steps.filter(step => step.status === "completed").length / steps.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Single Cube Management - Two-column layout for height optimization */}
                {cubeDefinition.cubeName && selectedCubeStructure && (
                  <div className="group mb-3 px-3 py-2 bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 items-center">
                      {/* Left Column: Cube Info */}
                      <div className="flex items-center space-x-2 min-w-0">
                        <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center flex-shrink-0">
                          <Database className="w-3 h-3 text-blue-600" />
                        </div>
                        <div className="flex items-center space-x-1 flex-1 min-w-0">
                          <h3
                            className="font-medium text-sm text-blue-900 hover:text-blue-700 truncate"
                            title={cubeDefinition.cubeName}
                          >
                            {cubeDefinition.cubeName}
                          </h3>
                        </div>
                      </div>

                      {/* Right Column: Stats and Actions */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center font-medium text-sm text-blue-900 hover:text-blue-700 space-x-3">
                          <span className="hidden md:inline">{cubeDefinition.tableName || "No table"}</span>
                          <span className="text-blue-500">•</span>
                          <span>{cubeDefinition.dimensions.length}D</span>
                          <span className="text-blue-500">•</span>
                          <span>{cubeDefinition.measures.length}M</span>
                          <span className="text-blue-500">•</span>
                          <span>{cubeDefinition.calculatedMember.length}CM</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-semibold text-gray-900 mb-1">{steps.find(s => s.id === activeStep)?.title}</h2>
                    <p className="text-base text-gray-600">{steps.find(s => s.id === activeStep)?.description}</p>
                  </div>

                  {/* Dynamic Action Buttons */}
                  <div className="flex space-x-3 relative z-10">
                    {activeStep !== "application"&& (
                      <Button
                        onClick={() => {
                          setActiveStep("application")
                          setSelectedCubeStructure(null);
                          setIsEditCubes(false);
                          setEditModeCompletedSteps(new Set()); // Reset completed steps when exiting
                          setCurrentCubeId(null); // Clear current cube ID
                          setIsDraftMode(false); // Exit draft mode
                          // Clear cube definition to reset step statuses
                          setCubeDefinition({
                            schemaName: "",
                            cubeName: "",
                            tableName: "",
                            dimensions: [],
                            measures: [],
                            calculatedMember: []
                          });
                        }}
                        className="flex items-center space-x-2">
                        <span>Exit</span>
                      </Button>
                    )}
                    {activeStep === "preview" && (
                      <>
                        <Button onClick={downloadXML} variant="outline" className="flex items-center space-x-2">
                          <Download className="w-4 h-4" />
                          <span>Download XML</span>
                        </Button>
                        {cubeDefinition.dimensions.length > 0 && cubeDefinition.measures.length > 0 && (
                          <>
                            <Button
                              onClick={saveCacheCubeData}
                              className="bg-green-600 hover:bg-green-700 text-white flex items-center space-x-2"
                            >
                              <Database className="w-4 h-4" />
                              <span>{isDraftMode ? "Save Cube" : "Edit Cube"}</span>
                            </Button>
                            <Button onClick={() => router.push("/monza")} className="bg-teal-600 hover:bg-teal-700 flex items-center space-x-2">
                              <Rocket className="w-4 h-4" />
                              <span>Go to Dashboard</span>
                            </Button>
                            <Button
                              onClick={() => {
                                router.push("/monza/report-studio");
                              }}
                              variant="outline"
                              className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 flex items-center space-x-2"
                            >
                              <BarChart3 className="w-4 h-4" />
                              <span>Send to Report</span>
                            </Button>
                          </>
                        )}
                      </>
                    )}

                    {activeStep === "application"&& cubeDefinition.tableName && sourceColumns.length > 0 && (
                      <Button onClick={() => {
                        if (isEditCubes) {
                          setEditModeCompletedSteps(prev => new Set(prev).add("application"));
                        }
                        setActiveStep("dimensions");
                      }} className="bg-teal-600 hover:bg-teal-700 flex items-center space-x-2">
                        <ArrowRight className="w-4 h-4" />
                        <span>Design Dimensions</span>
                      </Button>
                    )}

                     {activeStep === "dimensions" && cubeDefinition.dimensions.length > 0 && hasValidDimensionWithLevels && (
                       <Button onClick={async () => {
                         // Save and continue
                         const saved = await saveAndContinue();
                         if (saved) {
                           if (isEditCubes) {
                             setEditModeCompletedSteps(prev => new Set(prev).add("dimensions"));
                           }
                           setActiveStep("measures");
                         }
                       }} className="bg-teal-600 hover:bg-teal-700 flex items-center space-x-2">
                         <ArrowRight className="w-4 h-4" />
                         <span>Save & Design Measures</span>
                       </Button>
                     )}

                     {activeStep === "measures" && cubeDefinition.measures.length > 0 && (
                       <Button onClick={async () => {
                         // Save and continue (validation is done inside saveAndContinue)
                         const saved = await saveAndContinue();
                         if (saved) {
                           if (isEditCubes) {
                             setEditModeCompletedSteps(prev => new Set(prev).add("measures"));
                           }
                           setActiveStep("calculatedMember");
                         }
                       }} className="bg-teal-600 hover:bg-teal-700 flex items-center space-x-2">
                         <ArrowRight className="w-4 h-4" />
                         <span>Save & Create Calculated Member</span>
                       </Button>
                     )}

                     {activeStep === "calculatedMember" && cubeDefinition.measures.length > 0 && (
                       <Button onClick={async () => {
                         // Save and continue
                         const saved = await saveAndContinue();
                         if (saved) {
                           if (isEditCubes) {
                             setEditModeCompletedSteps(prev => new Set(prev).add("calculatedMember"));
                           }
                           setActiveStep("preview");
                         }
                       }} className="bg-teal-600 hover:bg-teal-700 flex items-center space-x-2">
                         <ArrowRight className="w-4 h-4" />
                         <span>Save & Preview & Generate</span>
                       </Button>
                     )}
                  </div>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50 to-green-50 transition-all duration-300 ease-in-out">
                <div className="p-8 transition-all duration-300 ease-in-out">
                  <div className="max-w-7xl mx-auto">
                    <AnimatePresence mode="wait">
                      {/* Application Connect Step - Replaces Connection Step */}
                      {activeStep === "application"&& (
                        <ApplicationConnectedStep
                          activeStep={activeStep}
                          availableCubeStructures={availableCubeStructures}
                          draftCubes={draftCubes}
                          tableSel={tableSel}
                          connectionConfig={connectionConfig}
                          connectionStatus={connectionStatus}
                          isAutoFetchingXML={isAutoFetchingXML}
                          selectedCubeStructure={selectedCubeStructure}
                          cubeDefinition={cubeDefinition}
                          setShowCreateCubeModal={setShowCreateCubeModal}
                          loadCubeStructure={loadCubeStructure}
                          setSelectedCubeStructure={setSelectedCubeStructure}
                          setIsEditCubes={setIsEditCubes}
                          setActiveStep={setActiveStep}
                          setShowDeleteDialog={setShowDeleteDialog}
                          setCurrentCubeId={setCurrentCubeId}
                          handleLoadCubesFromApplication={handleLoadCubesFromApplication}
                          handleCubeTableChange={handleCubeTableChange}
                          handleEditXML={handleEditXML}
                          handleLoadDraftedCube={handleLoadDraftedCube}
                          // handleDeleteDraftedCube={handleDeleteDraftedCube}
                          analyzeSelectedTable={analyzeSelectedTable}
                          setEditModeCompletedSteps={setEditModeCompletedSteps}
                          setFreezeSteps={setFreezeSteps}
                        />
                      )}

                       {/* Dimensions Step */}
                       {activeStep === "dimensions" && (
                         <DimensionsStep
                           cubeDefinition={cubeDefinition}
                           setCubeDefinition={setCubeDefinition}
                           sourceColumns={sourceColumns}
                           editingDimension={editingDimension}
                           setEditingDimension={setEditingDimension}
                           dimensionErrors={dimensionErrors}
                         />
                       )}

                       {/* Measures Step */}
                       {activeStep === "measures" && (
                         <MeasuresStep
                           cubeDefinition={cubeDefinition}
                           setCubeDefinition={setCubeDefinition}
                           sourceColumns={sourceColumns}
                           setEditingMeasure={setEditingMeasure}
                           measureErrors={measureErrors}
                         />
                       )}

                      {/* calculatedMember Step */}
                      {activeStep === "calculatedMember" && (
                        <CalculatedMemberStep
                          cubeDefinition={cubeDefinition}
                          setCubeDefinition={setCubeDefinition}
                          sourceColumns={sourceColumns}
                          setEditingCalculatedMember={setEditingCalculatedMember}
                          calculatedMemberErrors={calculatedMemberErrors}
                        />
                      )}

                      {/* XML Preview Step */}
                      {activeStep === "preview" && (
                        <CubeSummaryStep
                          cubeDefinition={cubeDefinition}
                          setCubeDefinition={setCubeDefinition}
                          activeStep={activeStep}
                          setActiveStep={setActiveStep}
                          isEditCubes={isEditCubes}
                          xml={editableXML}
                          handleLoadCubesFromApplication={handleLoadCubesFromApplication}
                          analyzeSelectedTable={analyzeSelectedTable}
                        />
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar - Available Fields Panel */}
            {(activeStep === "dimensions" || activeStep === "measures") && (
              <div className={`${cubeDefinition.dimensions.length === 0 ? 'hidden' : ''} ${isRightSidebarCollapsed ? 'w-16' : 'w-80'} bg-white shadow-xl border-l border-gray-200 flex flex-col transition-all duration-300 ease-in-out flex-shrink-0`}>
                <AvailableFieldsPanel
                  cubeDefinition={cubeDefinition}
                  sourceColumns={sourceColumns}
                  filteredColumns={filteredColumns}
                  // handleDragStart={handleDragStart}
                  isCollapsed={isRightSidebarCollapsed}
                  onToggleCollapse={() => setIsRightSidebarCollapsed(!isRightSidebarCollapsed)}
                />
              </div>
            )}

            {/* Column Preview Dialog */}
            {showColumnPreview && previewColumn && (
              <DimensionPreviewDialog
                isOpen={showColumnPreview}
                onClose={closeColumnPreview}
                tableName={previewColumn.tableName}
                columnName={previewColumn.columnName}
                title={previewColumn.title}
              />
            )}
          </div>

        {/* Create New Cube Dialog */}
        <CommonDialog
          open={showCreateCubeModal}
          onOpenChange={setShowCreateCubeModal}
          title="Create New Cube"
          description="Enter the details for your new cube. You'll be able to add dimensions and measures in the next steps."
          icon={<Plus className="w-5 h-5 text-green-600" />}
          confirmText="Create Cube"
          cancelText="Cancel"
          onConfirm={handleCreateNewCube}
          onCancel={() => setShowCreateCubeModal(false)}
          loading={isCreatingNewCube}
          className="max-w-md"
          confirmIcon={<Plus className="w-4 h-4 mr-2" />}
          disabled={!newCubeData.cubeName.trim() || !newCubeData.tableName.trim() || isCreatingNewCube}
        >
          {/* Body Form */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="cube-name">Cube Name *</Label>
              <Input
                id="cube-name"
                value={newCubeData.cubeName}
                onChange={(e) =>
                  setNewCubeData((prev) => ({ ...prev, cubeName: e.target.value }))
                }
                placeholder="e.g., Sales Analysis"
                disabled={isCreatingNewCube}
              />
            </div>
            <div>
              <Label htmlFor="table-name">Table Name (K-Table) *</Label>
              <TableSelector
                currentTable={newCubeData.tableName}
                connectionConfig={connectionConfig}
                connectionStatus={
                  connectionStatus === "connected" ? "connected" : "disconnected"
                }
                onTableChange={(tableName) =>
                  setNewCubeData((prev) => ({ ...prev, tableName }))
                }
                variant="compact"
                className="w-full"
                menuWidth="w-[25rem]"
                disabled={isCreatingNewCube}
              />
              <p className="text-xs text-gray-500 mt-1">
                The source table that will be used for this cube
              </p>
            </div>
            <div>
              <RoleSelector
                value={newCubeData.role}
                onChange={(role) =>
                  setNewCubeData(prev => ({ ...prev, role }))
                }
                product={"Monza"} 
                disabled={isCreatingNewCube}
              />
            </div>
          </div>
        </CommonDialog>

        {/* Cube Exists Dialog */}
        {/* <CommonDialog
          open={showCubeExistsDialog}
          onOpenChange={setShowCubeExistsDialog}
          title={<span className="text-red-600">Cube Already Exists</span>}
          description={
            <>
              A cube named <strong>{newCubeData.cubeName}</strong> already exists. <br />
              Please enter a different name.
            </>
          }
          cancelText="OK"
          onCancel={() => setShowCubeExistsDialog(false)}
          className="max-w-sm"
        /> */}

        {/* XML Edit Modal */}
        <XmlEditModal
          open={showXmlEditModal}
          onOpenChange={setShowXmlEditModal}
          cubeDefinition={cubeDefinition}
          initialXml={editableXML}
          setActiveStep={setActiveStep}
          handleLoadCubesFromApplication={() => {
            handleLoadCubesFromApplication();
            setEditableXML(generateXML()); // regenerate XML after update
            setSelectedCubeStructure(null);
          }}
          handleUpdateParentCube={(updatedCube) => {
            setCubeDefinition(updatedCube);
            setEditableXML(generateXML());
          }}
        />

        {/* Delete Cube Modal */}
        <CommonDialog
          open={showDeleteDialog}
          onOpenChange={setShowDeleteDialog}
          title={
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-red-600" />
              <span>Delete Cube</span>
            </div>
          }
          description={
            <>
              This action will permanently delete cube{" "}
              <strong>{cubeDefinition.cubeName}</strong> from MONZA.
              Are you sure?
            </>
          }
          confirmText="Delete"
          cancelText="Cancel"
          onCancel={() => {
            setShowDeleteDialog(false)
            setFreezeSteps(false)
          }}
          onConfirm={handleDeleteCube}
          loading={isDeleting}
          className="max-w-md"
        />

        {/* Save Changes Confirmation Dialog */}
        <CommonDialog
          open={showSaveDialog}
          onOpenChange={(open) => {
            if (!open && !isSaving) {
              setShowSaveDialog(false);
              setPendingStepNavigation(null);
            }
          }}
          title="Save Current Changes?"
          description={
            <span className="text-gray-600">
              You have unsaved changes in the current step. Would you like to save them before continuing?
            </span>
          }
          icon={<Save className="w-5 h-5 text-teal-600" />}
          confirmText="Save & Continue"
          cancelText="Continue Without Saving"
          confirmIcon={<Save className="w-4 h-4 mr-2" />}
          onConfirm={async () => {
            setIsSaving(true);
            try {
              const saved = await saveAndContinue();
              if (saved && pendingStepNavigation) {
                // Reset change flags after saving
                if (activeStep === "dimensions") {
                  setHasChangesInDimensions(false);
                  setInitialDimensionsSnapshot(JSON.stringify(cubeDefinition.dimensions));
                } else if (activeStep === "measures") {
                  setHasChangesInMeasures(false);
                  setInitialMeasuresSnapshot(JSON.stringify(cubeDefinition.measures));
                } else if (activeStep === "calculatedMember") {
                  setHasChangesInCalculatedMember(false);
                  setInitialCalculatedMemberSnapshot(JSON.stringify(cubeDefinition.calculatedMember));
                }
                
                // Mark the current step as completed when navigating away in edit mode
                if (isEditCubes && activeStep !== pendingStepNavigation) {
                  setEditModeCompletedSteps(prev => new Set(prev).add(activeStep));
                }
                setActiveStep(pendingStepNavigation);
                setShowSaveDialog(false);
                setPendingStepNavigation(null);
              }
            } finally {
              setIsSaving(false);
            }
          }}
          onCancel={() => {
            if (pendingStepNavigation) {
              // Reset change flags when continuing without saving
              if (activeStep === "dimensions") {
                setHasChangesInDimensions(false);
              } else if (activeStep === "measures") {
                setHasChangesInMeasures(false);
              } else if (activeStep === "calculatedMember") {
                setHasChangesInCalculatedMember(false);
              }
              
              // Mark the current step as completed when navigating away in edit mode
              if (isEditCubes && activeStep !== pendingStepNavigation) {
                setEditModeCompletedSteps(prev => new Set(prev).add(activeStep));
              }
              setActiveStep(pendingStepNavigation);
            }
            setShowSaveDialog(false);
            setPendingStepNavigation(null);
          }}
          loading={isSaving}
          className="max-w-md"
        />
      </div>
    </>
  );
}
