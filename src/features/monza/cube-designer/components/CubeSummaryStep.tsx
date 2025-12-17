import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { useCubeXml } from "@/hooks/monza/useCubeXml";
// import { editCube, getCubeByName } from "@/services/monza/cubeServices";
import { CreateCubeDefinition, CubeDefinition, SaveCubeResponse } from "@/types/monza/monza";
import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import CommonDialog from "./CommonDialog";
import { XmlEditModal } from "./XmlEditModal";
import { saveOrUpdateCube } from "@/services/monza/cubeServices";


type StepType = "application" | "dimensions" | "measures" | "calculatedMember" | "preview";
interface CubeSummaryStepProps {
  cubeDefinition: CubeDefinition;
  setCubeDefinition: React.Dispatch<React.SetStateAction<CubeDefinition>>;
  isEditCubes: boolean;
  handleLoadCubesFromApplication: () => void;
  activeStep: string;
  setActiveStep: React.Dispatch<React.SetStateAction<StepType>>;
  analyzeSelectedTable: (schema?: string, table?: string) => Promise<void>;
  xml: string;
}

export const CubeSummaryStep: React.FC<CubeSummaryStepProps> = ({
  cubeDefinition,
  setCubeDefinition,
  setActiveStep,
  handleLoadCubesFromApplication,
  analyzeSelectedTable,
  xml
}) => {

  const [editableXML, setEditableXML] = useState<string>("");
  const [showXmlEditModal, setShowXmlEditModal] = useState(false);
  const [showEditCubeNameModal, setShowEditCubeNameModal] = useState(false);
  const [newCubeName, setNewCubeName] = useState(cubeDefinition.cubeName || "");
  const [showCubeExistsDialog, setShowCubeExistsDialog] = useState(false);


  // generate cube XML from definition
  const { generateXML } = useCubeXml({ cubeDefinition });

  // keep XML in sync
  useEffect(() => {
    setEditableXML(generateXML());
  }, [cubeDefinition]);

 const handleUpdateCubeName = async () => {
  try {
    const cleanedNewName = newCubeName.replace(/\s+/g, " ").trim();
    const oldCubeName = cubeDefinition?.cubeName?.trim();

    // 🧩 Basic validation
    if (!cleanedNewName) {
      toast({
        title: "Validation Error",
        description: "Cube name cannot be empty.",
        variant: "destructive",
      });
      return;
    }

    // 🚫 Prevent updating to same name
    if (cleanedNewName === oldCubeName) {
      toast({
        title: "No Changes Detected",
        description: "The cube name is already the same.",
      });
      return;
    }

    // 🔍 Check if cube already exists (optional)
    // const checkResponse = await getCubeByName(cleanedNewName);
    const checkResponse = { success: false };
    if (checkResponse.success) {
      setShowCubeExistsDialog(true);
      return;
    }

    // ✅ Prepare payload for API call
    const cubePayload :CreateCubeDefinition = {
      id: cubeDefinition.id,
      name: cleanedNewName,
      xml: xml || "",
      active: true,
    };
   
    // 🧱 Call saveOrUpdateCube API
    const response: SaveCubeResponse = await saveOrUpdateCube(cubePayload);

    if (!response?.success) {
      throw new Error("Failed to update cube name.");
    }

    // ✅ Update local cube object
    const updatedCube = { ...cubeDefinition, cubeName: cleanedNewName };

    // Update parent + close modal
    setCubeDefinition(updatedCube);
    setShowEditCubeNameModal(false);
    handleLoadCubesFromApplication();

    // 🎉 Show success toast
    toast({
      title: "Cube Name Updated",
      description: `Cube name changed from "${oldCubeName}" to "${cleanedNewName}".`,
    });

    // Move back to main step
    setActiveStep("application");
  } catch (error: any) {
    console.error("❌ Cube name update failed:", error);
    toast({
      title: "Error",
      description:
        error?.message || "Something went wrong while updating the cube name.",
      variant: "destructive",
    });
  }
};

  return (
    <motion.div
      key="preview"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <Card className="bg-white shadow-lg border-0 rounded-xl">
        <CardContent className="p-8 space-y-8">
          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            <Button onClick={() => setShowEditCubeNameModal(true)} className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-6 py-2 rounded-md">
              Edit Name
            </Button>
            <Button
              onClick={async () => {
                await analyzeSelectedTable(cubeDefinition?.schemaName || "default", cubeDefinition?.tableName);
                setActiveStep("dimensions")
              }}
              className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-6 py-2 rounded-md">
              Edit Dimensions
            </Button>
            <Button
              onClick={async () => {
                await analyzeSelectedTable(cubeDefinition?.schemaName || "default", cubeDefinition?.tableName);
                setActiveStep("measures")
              }}
              className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-6 py-2 rounded-md">
              Edit Measures
            </Button>
            <Button
              onClick={async () => {
                await analyzeSelectedTable(cubeDefinition?.schemaName || "default", cubeDefinition?.tableName);
                setActiveStep("calculatedMember")
              }}
              className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-6 py-2 rounded-md">
              Edit Calculated Members
            </Button>
            <Button onClick={() => setShowXmlEditModal(true)} className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-6 py-2 rounded-md">
              Edit XML
            </Button>
          </div>

          {/* Cube Summary */}
          <div className="space-y-6 text-gray-800">
            {/* Header Info */}
            <div className="border-b pb-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                📊 Cube Summary
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm text-gray-700">
                {cubeDefinition.schemaName && (
                  <p>
                    <span className="font-medium text-gray-900">Schema:</span>{" "}
                    {cubeDefinition.schemaName}
                  </p>
                )}
                {cubeDefinition.cubeName && (
                  <p>
                    <span className="font-medium text-gray-900">Name:</span>{" "}
                    {cubeDefinition.cubeName}
                  </p>
                )}
                {cubeDefinition.tableName && (
                  <p>
                    <span className="font-medium text-gray-900">Table:</span>{" "}
                    {cubeDefinition.tableName}
                  </p>
                )}
              </div>
            </div>

            {/* Dimensions */}
            {cubeDefinition.dimensions?.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  🧭 Dimensions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {cubeDefinition.dimensions.map((dimension: any, i: number) => (
                    <div
                      key={i}
                      className="border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all bg-gray-50"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <p className="font-medium text-teal-800 truncate">
                          {i + 1}. {dimension.name}
                        </p>
                        <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">
                          {dimension.levels?.length || 0} Levels
                        </span>
                      </div>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {dimension.levels?.map((level: any, index: number) => (
                          <li
                            key={index}
                            className="flex items-center gap-2 border-l-2 border-teal-500 pl-2"
                          >
                            <span className="text-teal-600 text-xs font-medium">
                              Gen {index + 1}:
                            </span>{" "}
                            {level.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Measures */}
            {cubeDefinition.measures?.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  ⚙️ Measures
                </h3>
                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 shadow-sm">
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {cubeDefinition.measures.map((measure: any, index: number) => (
                      <li
                        key={index}
                        className="group bg-white rounded-lg px-4 py-3 shadow-sm hover:shadow-md transition-all flex flex-col gap-1"
                        title={`${measure.name} – Aggregator ${measure.aggregator?.toUpperCase()} – Format ${measure.formatString}`}
                      >
                        {/* Measure Name */}
                        <div
                          className="font-medium text-gray-800 truncate"
                        >
                          {measure.name}
                        </div>
                        {/* Aggregator + Format */}
                        <div className="text-xs text-gray-500 flex justify-between items-center">
                          <span className="whitespace-nowrap">
                            {measure.aggregator?.toUpperCase()}
                          </span>
                          <span className="whitespace-nowrap text-right">
                            Format: {measure.formatString || "-"}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            
            {/* Calculated Member */}
            {cubeDefinition.calculatedMember?.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  ⚙️ Calculated Member
                </h3>
                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 shadow-sm">
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {cubeDefinition.calculatedMember.map((calculatedMember: any, index: number) => (
                      <li
                        key={index}
                        className="group bg-white rounded-lg px-4 py-3 shadow-sm hover:shadow-md transition-all flex flex-col gap-1"
                        title={`${calculatedMember.name}`}
                      >
                        {/* calculatedMember Name */}
                        <div
                          className="font-medium text-teal-800 truncate"
                        >
                          {calculatedMember.name}
                        </div>
                        {/* calculatedMember formula*/}
                        <div
                          className="text-sm text-gray-600 space-y-1"
                        >
                          <span className="text-teal-600 font-medium">Formula:</span>
                           {" "}{calculatedMember.formula}
                        </div>
                        <div className="text-xs text-gray-500 flex justify-between items-center pt-2">
                        <span className="whitespace-nowrap">
                          Format: {calculatedMember.formatString || "-"}
                        </span>
                        <span className="whitespace-nowrap">
                          Solve Order: {calculatedMember.solveOrder || "0"}
                        </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Cube Name Modal */}
      <CommonDialog
        open={showEditCubeNameModal}
        onOpenChange={setShowEditCubeNameModal}
        title="Edit Cube Name"
        description="Update the name of your cube."
        confirmText="Save"
        cancelText="Cancel"
        onConfirm={handleUpdateCubeName}
        onCancel={() => setShowEditCubeNameModal(false)}
        className="max-w-md"
        disabled={!newCubeName.trim()}
      >
        <div className="space-y-4">
          <div>
            <Label htmlFor="cube-name">Cube Name *</Label>
            <Input
              className=""
              id="cube-name"
              value={newCubeName}
              onChange={(e) => setNewCubeName(e.target.value)}
              placeholder="Enter cube name"
            />
          </div>
        </div>
      </CommonDialog>

      {/* Cube Exists Dialog */}
      <CommonDialog
        open={showCubeExistsDialog}
        onOpenChange={setShowCubeExistsDialog}
        title={<span className="text-red-600">Cube Already Exists</span>}
        description={
          <>
            A cube named <strong>{newCubeName}</strong> already exists. <br />
            Please enter a different name.
          </>
        }
        cancelText="OK"
        onCancel={() => setShowCubeExistsDialog(false)}
        className="max-w-sm"
      />

      {/* XML Edit Modal */}
      <XmlEditModal
        open={showXmlEditModal}
        onOpenChange={setShowXmlEditModal}
        cubeDefinition={cubeDefinition}
        initialXml={editableXML}
        setActiveStep={setActiveStep}
        handleLoadCubesFromApplication={() => {
          handleLoadCubesFromApplication();
          setEditableXML(generateXML());
        }}
        handleUpdateParentCube={(updatedCube) => {
          setCubeDefinition(updatedCube);
          setEditableXML(generateXML());
        }}
      />

    </motion.div>
  );
};
