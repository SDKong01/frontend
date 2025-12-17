import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TableSelector } from "@/components/ui/table-selector";
import { motion } from "framer-motion";
import {
  BarChart3,
  CalculatorIcon,
  CheckCircle,
  Cloud,
  Database,
  Edit,
  FileCode,
  Loader2,
  MoreVertical,
  Plus,
  Trash
} from "lucide-react";


type StepType =  "application" | "dimensions" | "measures" | "calculatedMember" | "preview";

type Props = {
  activeStep: string;
  availableCubeStructures: any[];
  draftCubes: any[];
  tableSel: any;
  connectionConfig: any;
  connectionStatus: string;
  isAutoFetchingXML: boolean;
  selectedCubeStructure: any;
  cubeDefinition: any;
  setShowCreateCubeModal: (v: boolean) => void;
  setSelectedCubeStructure: (v: any) => void;
  setIsEditCubes: (v: boolean) => void;
  setActiveStep: React.Dispatch<React.SetStateAction<StepType>>;
  setCurrentCubeId: (v: string | null) => void;
  setShowDeleteDialog: (v: boolean) => void;
  handleLoadCubesFromApplication: () => void;
  loadCubeStructure: (cube: any) => void;
  handleCubeTableChange: (index: number, tableName: string) => void;
  handleEditXML: (cube: any) => void;
  handleLoadDraftedCube: (cube: any) => void;
  // handleDeleteDraftedCube: (id: string) => void;
  analyzeSelectedTable: (schema: string, table: string) => Promise<void>;
  setFreezeSteps: (v: boolean) => void;
  setEditModeCompletedSteps: React.Dispatch<React.SetStateAction<Set<string>>>;
};

export default function ApplicationConnectedStep({
  activeStep,
  availableCubeStructures,
  draftCubes,
  tableSel,
  connectionConfig,
  connectionStatus,
  isAutoFetchingXML,
  selectedCubeStructure,
  cubeDefinition,
  setShowCreateCubeModal,
  setSelectedCubeStructure,
  setIsEditCubes,
  setActiveStep,
  setCurrentCubeId,
  setShowDeleteDialog,
  handleLoadCubesFromApplication,
  loadCubeStructure,
  handleCubeTableChange,
  handleEditXML,
  handleLoadDraftedCube,
  // handleDeleteDraftedCube,
  analyzeSelectedTable,
  setFreezeSteps,
  setEditModeCompletedSteps,
}: Props) {
  if (activeStep !== "application") return null;


  return (
    <motion.div
      key="application-connect"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <Card className="bg-white shadow-lg border-0 rounded-xl">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-xl">
          <CardTitle className="flex items-center space-x-2 text-xl">
            <Database className="w-6 h-6 text-indigo-600" />
            <span>Application Properties</span>
          </CardTitle>
          <CardDescription className="text-base">
            Connect to application and manage cube definitions
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 p-8">

          {/* ------------- Cube List Section ------------- */}
          {availableCubeStructures.length > 0 && (
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-gray-900 text-lg">Select Cube to Edit</h4>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLoadCubesFromApplication}
                  disabled={isAutoFetchingXML}
                  className="border-green-300 text-green-700 hover:bg-green-100"
                >
                  {isAutoFetchingXML ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Loading...
                    </>
                  ) : (
                    <>
                      <Cloud className="w-4 h-4 mr-2" /> Refresh Cubes
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => setShowCreateCubeModal(true)}
                  className="bg-green-600 hover:bg-green-700 text-white flex items-center space-x-2"
                  size="sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create New Cube</span>
                </Button>
              </div>
            </div>

          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {availableCubeStructures.map((cube, index) => (
              <div key={index} className="flex flex-col items-center">
                <div
                  className={`relative w-full p-5 rounded-2xl border cursor-pointer transition-all duration-200 ${selectedCubeStructure?.name === cube.name
                    ? "border-indigo-500 bg-gradient-to-br from-indigo-50 to-blue-50 shadow-lg ring-2 ring-indigo-200"
                    : "border-gray-200 bg-white hover:border-indigo-300 hover:shadow-md hover:bg-gray-50"
                    }`}
                  onClick={() => {
                    // Only toggle selection, don't enter edit mode yet
                    if (selectedCubeStructure?.name === cube.name) {
                      setSelectedCubeStructure(null);
                    } else {
                      setSelectedCubeStructure(cube);
                    }
                  }}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h5
                        className="font-semibold text-gray-900 text-lg leading-tight truncate"
                        title={cube.name}
                      >
                        {cube.name}
                      </h5>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-blue-500 rounded-full" />
                          <span>{cube.dimensions.length} dimensions</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full" />
                          <span>{cube.measures.length} measures</span>
                        </div>
                      </div>
                    </div>

                    {/* 3-dot menu icon */}
                    <div className="relative flex items-center justify-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Only toggle dropdown - don't set edit mode or load cube structure yet
                          setSelectedCubeStructure(
                            selectedCubeStructure?.name === cube.name ? null : cube
                          );
                         
                        }}
                        className="p-1 rounded-full text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 transition"
                        title="More actions"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Content */}
                  <div
                    className="bg-gray-50 rounded-xl p-4 border border-gray-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Source Table */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-gray-600" />
                        <span className="text-sm font-medium text-gray-700">
                          Source Table
                        </span>
                      </div>
                      <div
                        className={`px-2 py-1 rounded-full text-xs font-medium ${cube.tableName
                          ? "bg-blue-100 text-blue-700"
                          : "bg-orange-100 text-orange-700"
                          }`}
                      >
                        {cube.tableName ? "Mapped" : "Select Table"}
                      </div>
                    </div>

                    {/* Table Selector */}
                    <div className="mb-3">
                      <TableSelector
                        currentTable={cube.tableName}
                        connectionConfig={connectionConfig}
                        connectionStatus={
                          connectionStatus === "connected" ? "connected" : "disconnected"
                        }
                        onTableChange={(tableName) =>
                          handleCubeTableChange(index, tableName, )
                        }
                        variant="compact"
                        className="w-full"
                      />
                    </div>

                    {/* Table Info */}
                    {cube.tableName && (
                      <div className="text-xs text-gray-600 bg-white px-3 py-2 rounded-md border border-gray-200">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono truncate max-w-[160px]"
                            title={cube.tableName}
                          >
                            {cube.tableName}
                          </span>
                          <span className="text-green-600 font-semibold flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            <span>Ready</span>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Dropdown Actions */}
                    {selectedCubeStructure?.name === cube.name && (
                      <div className="absolute right-4 top-12 z-50 bg-white border shadow-lg rounded-lg w-55 overflow-hidden animate-in fade-in slide-in-from-top-2">
                        <button
                          onClick={async () => {
                            // Load cube structure and set edit mode when actually clicking edit
                            loadCubeStructure(cube);
                            const tableForAnalysis =
                              selectedCubeStructure?.tableName || cubeDefinition.tableName;
                            if (tableForAnalysis) {
                              await analyzeSelectedTable(
                                connectionConfig.schema || "default",
                                tableForAnalysis
                              );
                            }
                            setIsEditCubes(true);
                            // Mark all steps above dimensions as completed
                            setActiveStep("dimensions");
                            setEditModeCompletedSteps(new Set(["application"]));
                            setCurrentCubeId(
                              selectedCubeStructure?.id
                                ? String(selectedCubeStructure.id)
                                : null
                            );
                          }}
                          className="flex items-center gap-2 w-full px-4 py-2 text-indigo-600 hover:bg-indigo-50 text-sm font-medium cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                          Edit Dimensions
                        </button>

                        <button
                          onClick={async () => {
                            setActiveStep("measures");
                            // Load cube structure and set edit mode when actually clicking edit
                            loadCubeStructure(cube);
                            const tableForAnalysis =
                              selectedCubeStructure?.tableName || cubeDefinition.tableName;
                            if (tableForAnalysis) {
                              await analyzeSelectedTable(
                                connectionConfig.schema || "default",
                                tableForAnalysis
                              );
                            }
                            setIsEditCubes(true);
                            // Mark all steps above measures as completed
                            setEditModeCompletedSteps(new Set(["application", "dimensions"]));
                          }}
                          className="flex items-center gap-2 w-full px-4 py-2 text-indigo-600 hover:bg-indigo-50 text-sm font-medium cursor-pointer"
                        >
                          <BarChart3 className="w-4 h-4" />
                          Edit Measures
                        </button>

                        <button
                          onClick={() => {
                            setActiveStep("calculatedMember");
                            // Load cube structure and set edit mode when actually clicking edit
                            loadCubeStructure(cube);
                            setIsEditCubes(true);
                            // Mark all steps above calculatedMember as completed
                            setEditModeCompletedSteps(new Set(["application", "dimensions", "measures"]));
                          }}
                          className="flex items-center gap-2 w-full px-4 py-2 text-indigo-600 hover:bg-indigo-50 text-sm font-medium cursor-pointer"
                        >
                          <CalculatorIcon className="w-4 h-4" />
                          Edit Calculated Members
                        </button>

                        <button
                          onClick={() => {
                            setEditModeCompletedSteps(new Set());
                            setFreezeSteps(true);
                            setIsEditCubes(true);
                            loadCubeStructure(cube);
                            setActiveStep("application");
                            handleEditXML(selectedCubeStructure?.id)
                          }}
                            
                          className="flex items-center gap-2 w-full px-4 py-2 text-indigo-600 hover:bg-indigo-50 text-sm font-medium cursor-pointer"
                        >
                          <FileCode className="w-4 h-4" />
                          Edit XML
                        </button>

                        <button
                          onClick={() => {
                            setShowDeleteDialog(true);
                            setFreezeSteps(true);
                            loadCubeStructure(cube);
                            setCurrentCubeId(
                              selectedCubeStructure?.id
                                ? String(selectedCubeStructure.id)
                                : null
                            );
                          }}
                          className="flex items-center gap-2 w-full px-4 py-2 text-red-600 hover:bg-red-50 text-sm font-medium cursor-pointer"
                        >
                          <Trash className="w-4 h-4" />
                          Delete Cube
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* ------------- Draft Cubes Section ------------- */}
          {draftCubes.length > 0 && (
            <div className="space-y-4 mt-8">
              <h4 className="font-semibold text-gray-900">Draft Cubes</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {draftCubes.map((cube, index) => (
                  <div
                    key={index}
                    className="p-6 rounded-xl border bg-white hover:shadow-md transition-all duration-200 cursor-pointer"
                    onClick={() => handleLoadDraftedCube(cube)}
                  >
                    <div className="flex items-center justify-between">
                      <h5 className="font-semibold text-gray-900 text-lg mb-2">
                        {cube?.name}
                      </h5>
                      <div className="flex items-center">
                        <Button
                          // onClick={(e) => { e.stopPropagation(); handleDeleteDraftedCube(cube.id); }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowDeleteDialog(true);
                            setFreezeSteps(true);
                            loadCubeStructure(cube);
                            setCurrentCubeId(cube.id ? String(cube.id) : null);
                          }}
                          variant="outline" className="border-red-600 text-red-600 hover:bg-red-50">
                          <Trash className="w-2 h-2 items-center" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      <span className="font-medium">Schema:</span> {cube.schemaName}
                    </p>
                    <p className="text-sm text-gray-600 mb-3">
                      <span className="font-medium">Table:</span> {cube.tableName || "Not Selected"}
                    </p>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span>{cube?.dimensions?.length} dimensions</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>{cube?.measures?.length} measures</span>
                      </div>
                      <div className="flex items-center space-x-2">
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Create New Cube option when no cubes available */}
          {availableCubeStructures.length === 0 && !isAutoFetchingXML && !tableSel.xmlFetchError && (
            <div className="text-center py-8">
              <div className="mb-4">
                <Database className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 mb-2">No cubes found in the application</p>
                <p className="text-sm text-gray-500 mb-6">Create your first cube to get started</p>
              </div>
              <Button onClick={() => setShowCreateCubeModal(true)} className="bg-green-600 hover:bg-green-700 text-white flex items-center space-x-2 mx-auto">
                <Plus className="w-4 h-4" />
                <span>Create New Cube</span>
              </Button>
            </div>
          )}

        </CardContent>
      </Card>
    </motion.div>
  );
}
