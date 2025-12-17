import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AlertDescription } from "@/components/ui/alert";
import CommonDialog from "./CommonDialog";
import { FileCode, Loader2, AlertCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { XMLParser } from "@/utilities/xml-parser";
import {
  CreateCubeDefinition,
  CubeDefinition,
  SaveCubeResponse,
} from "@/types/monza/monza";
import { useCubeXml } from "@/hooks/monza/useCubeXml";
import { saveOrUpdateCube } from "@/services/monza/cubeServices";

type StepType = "application" | "dimensions" | "measures" | "calculatedMember" | "preview";

export const XmlEditModal: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cubeDefinition: CubeDefinition;
  initialXml: string;
  setActiveStep: React.Dispatch<React.SetStateAction<StepType>>;
  handleLoadCubesFromApplication: () => void;
  handleUpdateParentCube?: (cube: CubeDefinition) => void;
}> = ({
  open,
  onOpenChange,
  cubeDefinition,
  initialXml,
  setActiveStep,
  handleLoadCubesFromApplication,
  handleUpdateParentCube,
}) => {
  const [editingXmlContent, setEditingXmlContent] = useState(initialXml);
  const [isUpdatingXml, setIsUpdatingXml] = useState(false);
  const [xmlUpdateError, setXmlUpdateError] = useState("");
  const { cubeName, tableName, dimensions = [], measures = [], calculatedMember=[] } = cubeDefinition;
  const { validateXML } = useCubeXml({ cubeDefinition });

  // Reset content when modal opens
  useEffect(() => {
    if (open) {
      setEditingXmlContent(initialXml);
      setXmlUpdateError("");
    }
  }, [open, initialXml]);

  const handleUpdateXml = async () => {
    // 🔸 Trim & Validate XML presence
    if (!editingXmlContent.trim()) {
      setXmlUpdateError("XML content is required.");
      return;
    }

    setIsUpdatingXml(true);
    setXmlUpdateError("");

    // 🔸 Structural XML validation
    const isValid = validateXML(editingXmlContent);
    if (!isValid) {
      setXmlUpdateError("Invalid XML: please correct the structure.");
      setIsUpdatingXml(false);
      return;
    }

    try {
      const { data } = await XMLParser.parseSchemaXMLToJson(editingXmlContent);
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("Invalid XML structure — no cube data found.");
      }

      const cube = data[0];

      // 🔸 Check structure of cube
      if (
        cube?.dimensions?.length === 0 ||
        cube?.measures?.length === 0 ||
        cube.dimensions.some(
          (dim: any) =>
            !dim.hierarchies ||
            dim.hierarchies.length === 0 ||
            !dim.hierarchies[0].levels ||
            dim.hierarchies[0].levels.length === 0
        )
      ) {
        setXmlUpdateError(
          "Invalid XML structure: Cube must contain at least one dimension and one measure."
        );
        setIsUpdatingXml(false);
        return;
      }

      // --- Build updated CubeDefinition
      const updatedCubeDefinition: CubeDefinition = {
        cubeName: cube.name,
        tableName: cube.tableName,
        dimensions: cube.dimensions.map((dim: any) => ({
          name: dim.name,
          allMemberName: dim.hierarchies?.[0]?.allMemberName || "All Items",
          levels:
            dim.hierarchies?.[0]?.levels?.map((lvl: any) => ({
              name: lvl.name,
              column: lvl.column,
              uniqueMembers: lvl.uniqueMembers ?? false,
            })) || [],
        })),
        measures: cube.measures.map((m: any) => ({
          name: m.name,
          column: m.column,
          aggregator: m.aggregator || "sum",
          formatString: m.formatString || "",
        })),
        calculatedMember:
          cube.calculatedMember?.map((cm: any) => ({
            name: cm.name,
            formula: cm.formula,
            formatString: cm.formatString || "",
            solveOrder: cm.solveOrder || "1",
          })) || [],
        schemaName: cubeDefinition.schemaName,
      };

      // --- Build API payload
      const cubePayload: CreateCubeDefinition = {
        id: cubeDefinition.id, // update existing cube
        name: updatedCubeDefinition.cubeName,
        xml: editingXmlContent,
        active: true,
      };

      // --- Call API
      const response: SaveCubeResponse = await saveOrUpdateCube(cubePayload);
      if (!response?.success) {
        throw new Error("Failed to update cube XML.");
      }

      // ✅ Success toast (now visible after modal close)
      toast({
        title: "XML Updated",
        description: `Cube "${updatedCubeDefinition.cubeName}" has been updated successfully.`,
      });

      // ✅ Properly close modal before reload
      onOpenChange(false);
      setTimeout(() => {
        setActiveStep("application");
        handleUpdateParentCube?.(updatedCubeDefinition);
        handleLoadCubesFromApplication();
      }, 300);
    } catch (error) {
      console.error("❌ XML update request failed:", error);
      setXmlUpdateError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while updating XML."
      );
    } finally {
      setIsUpdatingXml(false);
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        <div className="flex items-center space-x-2">
          <FileCode className="w-5 h-5 text-green-600" />
          <span>Edit XML - {cubeName}</span>
        </div>
      }
      description="Edit the XML definition for this deployed cube. Changes will be updated on the server."
      className="bg-white w-[1300px] max-h-[95vh] overflow-hidden flex flex-col"
      footer={
        <div className="flex flex-col w-full space-y-2">
          {/* Inline Error (shown at bottom of modal) */}
          {xmlUpdateError && (
            <div className="flex items-centertext-sm text-red-600 mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
              <AlertCircle className="h-4 w-4 mr-2" />
              <AlertDescription>{xmlUpdateError}</AlertDescription>
            </div>
          )}

          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500 space-x-2 flex flex-wrap items-center">
              <span>Cube: <strong>{cubeName}</strong></span>
              <span>•</span>
              <span>Table: <strong>{tableName || "N/A"}</strong></span>
              <span>•</span>
              <span><strong>{dimensions?.length}</strong> dimensions</span>
              <span>•</span>
              <span><strong>{measures?.length}</strong> measures</span>
              <span>•</span>
              <span><strong>{calculatedMember?.length}</strong> calculated members</span>
            </div>

            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => {
                  onOpenChange(false);
                  setXmlUpdateError("");
                }}
                disabled={isUpdatingXml}
              >
                Cancel
              </Button>

              <Button
                onClick={handleUpdateXml}
                disabled={
                  isUpdatingXml || !editingXmlContent.trim() || !!xmlUpdateError
                }
                className="bg-green-600 hover:bg-green-700"
              >
                {isUpdatingXml ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <FileCode className="w-4 h-4 mr-2" />
                    Update XML
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      }
    >
      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        <Textarea
          id="xml-editor"
          value={editingXmlContent}
          onChange={(e) => {
            setEditingXmlContent(e.target.value);
            setXmlUpdateError(""); // Clear error when user types
          }}
          placeholder="Enter the XML cube definition..."
          className="mt-2 flex-1 font-mono text-sm resize-none"
          style={{
            minHeight: "calc(95vh - 280px)",
            height: "calc(95vh - 280px)",
          }}
        />
      </div>
    </CommonDialog>
  );
};
