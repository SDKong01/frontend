import { useCallback } from "react";

export function useCubeXml({ cubeDefinition }: any) {
  const generateXML = useCallback((): string => {
  if (!cubeDefinition) return "";

  let xml = `<Cube name="${cubeDefinition.cubeName}">\n`;

  // --- Table ---
  xml += `  <Table name="${cubeDefinition.tableName}" />\n`;

  // --- Dimensions & Hierarchies ---
  cubeDefinition.dimensions.forEach((dimension: any) => {
    xml += `  <Dimension name="${dimension.name}">\n`;
    xml += `    <Hierarchy hasAll="true" allMemberName="${dimension.allMemberName || "All Items"}">\n`;
    dimension.levels.forEach((level: any) => {
      xml += `      <Level name="${level.name}" column="${level.column}" uniqueMembers="${level.uniqueMembers ? "true" : "false"}" />\n`;
    });
    xml += `    </Hierarchy>\n`;
    xml += `  </Dimension>\n`;
  });

  // --- Measures ---
  cubeDefinition.measures.forEach((measure: any) => {
    xml += `  <Measure name="${measure.name}" column="${measure.column}" aggregator="${measure.aggregator || "sum"}" formatString="${measure.formatString || "#,##0"}" />\n`;
  });

  // --- Calculated Members ---
  cubeDefinition?.calculatedMember?.forEach((cm: any) => {
    if (!cm.name || !cm.formula) return;
    xml += `  <CalculatedMember name="${cm.name}" dimension="Measures" formula="${cm.formula}">\n`;
    xml += `    <CalculatedMemberProperty name="FORMAT_STRING" value="${cm.formatString || "#,##0"}" />\n`;
    xml += `    <CalculatedMemberProperty name="SOLVE_ORDER" value="${cm.solveOrder || 0}" />\n`;
    xml += `  </CalculatedMember>\n`;
  });

  xml += `</Cube>`;

  return xml;
}, [cubeDefinition]);

  const validateXML = useCallback((xml: string): { isValid: boolean; error?: string } => {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xml, "text/xml");
      const parseError = xmlDoc.getElementsByTagName("parsererror");
      if (parseError.length > 0) {
        return { isValid: false, error: parseError[0].textContent || "Invalid XML format" };
      }
      return { isValid: true };
    } catch (error: any) {
      return { isValid: false, error: error?.message || "Unknown XML error" };
    }
  }, []);

const downloadXML = () => {
  try {
    // ✅ Validate cube definition before download
    if (!cubeDefinition?.cubeName) {
      alert("❌ Cannot download: Cube name is required");
      return;
    }

    if (!cubeDefinition.dimensions?.length) {
      alert("❌ Cannot download: At least one dimension is required");
      return;
    }

    if (!cubeDefinition.measures?.length) {
      alert("❌ Cannot download: At least one measure is required");
      return;
    }

    const xml = generateXML();

    if (!xml?.trim()) {
      alert("❌ Cannot download: Generated XML is empty");
      return;
    }

    // ✅ Create blob + URL
    const blob = new Blob([xml], { type: "application/xml" });
    const url = URL.createObjectURL(blob);

    // ✅ Prepare the <a> element
    const a = document.createElement("a");
    a.href = url;
    a.download = `${cubeDefinition.cubeName.replace(/[^a-zA-Z0-9]/g, "_")}-definition.xml`;
    a.style.display = "none";
    document.body.appendChild(a);

    // ✅ Schedule the click safely (prevents "insecure download blocked")
    requestAnimationFrame(() => {
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      console.log("✅ XML download completed successfully");
    });
  } catch (error) {
    console.error("❌ Download failed:", error);
    alert(`Download failed: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
};

  return { generateXML, validateXML, downloadXML };
}


