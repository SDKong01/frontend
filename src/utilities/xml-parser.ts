/**
 * Comprehensive XML to JSON Parser for OLAP Cube Definitions
 * Handles Mondrian XML schema parsing with proper error handling
 */

import { ParsedCalculation, ParsedCube, ParsedDimension, ParsedHierarchy, ParsedLevel, ParsedMeasure, ParsedXMLNode } from "@/types/monza/xmlParser";
import { v4 as uuidv4 } from "uuid";

// Import DOMParser for Node.js compatibility
let DOMParserClass: typeof DOMParser;

if (typeof window !== "undefined" && window.DOMParser) {
  // Browser environment
  DOMParserClass = window.DOMParser;
} else {
  // Node.js environment
  try {
    const { DOMParser } = await import("xmldom");
    DOMParserClass = DOMParser;
  } catch (error) {
    console.warn(error, "xmldom not available, falling back to basic string parsing");
  }
}


/**
 * XML Parser class with static methods for parsing Mondrian cube definitions
 */
export class XMLParser {
  /**
   * Parse XML string to structured JSON
   */
  static parseXMLToJSON(xmlString: string): ParsedXMLNode | null {
    try {
      if (!DOMParserClass) {
        console.warn("DOMParser not available, attempting fallback parsing");
        return XMLParser.fallbackXMLParse(xmlString);
      }

      const parser = new DOMParserClass();
      const xmlDoc = parser.parseFromString(xmlString.trim(), "text/xml");

      // Check for parsing errors
      const parseError = xmlDoc.querySelector("parsererror");
      if (parseError) {
        console.error("XML Parse Error:", parseError.textContent);
        return XMLParser.fallbackXMLParse(xmlString);
      }

      const rootElement = xmlDoc.documentElement;
      if (!rootElement) {
        console.error("No root element found in XML");
        return XMLParser.fallbackXMLParse(xmlString);
      }

      return XMLParser.elementToJSON(rootElement);
    } catch (error) {
      console.error("Error parsing XML:", error);
      return XMLParser.fallbackXMLParse(xmlString);
    }
  }

  /**
   * Convert <Schema> XML string into cube JSON array
   */
static parseSchemaXMLToJson(xmlString: string) {
  try {
    // Extract all <Cube> elements
    const cubeRegex = /<Cube[\s\S]*?<\/Cube>/g;
    const matches = xmlString.match(cubeRegex) || [];
    const cubes: any[] = [];

    for (const match of matches) {
      // Cube name
      const cubeName = match.match(/<Cube[^>]*name="([^"]+)"/)?.[1] || "Unnamed Cube";

      // Table name
      const tableName = match.match(/<Table[^>]*name="([^"]+)"/)?.[1];

      // === Measures ===
      const measureRegex = /<Measure([^>]*)\/>/g;
      const measures: any[] = [];
      let measureMatch;
      while ((measureMatch = measureRegex.exec(match)) !== null) {
        const attrs = measureMatch[1];
        measures.push({
          name: attrs.match(/name="([^"]+)"/)?.[1] || "Unnamed Measure",
          column: attrs.match(/column="([^"]+)"/)?.[1] || "",
          aggregator: attrs.match(/aggregator="([^"]+)"/)?.[1] || "sum",
          formatString: attrs.match(/formatString="([^"]+)"/)?.[1],
        });
      }

      // === Calculated Members ===
      const calcMemberRegex = /<CalculatedMember([^>]*)>([\s\S]*?)<\/CalculatedMember>/g;
      const calculatedMembers: any[] = [];
      let calcMatch;
      while ((calcMatch = calcMemberRegex.exec(match)) !== null) {
        const calcAttrs = calcMatch[1];
        const calcContent = calcMatch[2];

        const name = calcAttrs.match(/name="([^"]+)"/)?.[1] || "Unnamed CalculatedMember";
        const dimension = calcAttrs.match(/dimension="([^"]+)"/)?.[1] || "";
        const formula = calcAttrs.match(/formula="([^"]+)"/)?.[1] || "";

        const properties: any[] = [];
        const propRegex = /<CalculatedMemberProperty[^>]*name="([^"]+)"[^>]*value="([^"]+)"[^>]*\/>/g;
        let propMatch;
        while ((propMatch = propRegex.exec(calcContent)) !== null) {
          properties.push({ name: propMatch[1], value: propMatch[2] });
        }

        calculatedMembers.push({ name, dimension, formula, properties });
      }

      // === Dimensions ===
      const dimensions: any[] = [];
      const dimRegex = /<Dimension([^>]*)>([\s\S]*?)<\/Dimension>/g;
      let dimMatch;
      while ((dimMatch = dimRegex.exec(match)) !== null) {
        const dimAttrs = dimMatch[1];
        const dimContent = dimMatch[2];
        const dimName = dimAttrs.match(/name="([^"]+)"/)?.[1] || "Unnamed Dimension";

        const hierarchies: any[] = [];
        const hierRegex = /<Hierarchy([^>]*)>([\s\S]*?)<\/Hierarchy>/g;
        let hierMatch;
        while ((hierMatch = hierRegex.exec(dimContent)) !== null) {
          const hierAttrs = hierMatch[1];
          const hierContent = hierMatch[2];

          const hierName = hierAttrs.match(/name="([^"]+)"/)?.[1] || "Unnamed Hierarchy";
          const hasAll = hierAttrs.includes('hasAll="true"');
          const allMemberName = hierAttrs.match(/allMemberName="([^"]+)"/)?.[1];

          const levels: any[] = [];
          const levelRegex = /<Level([^>]*)\/>/g;
          let levelMatch;
          while ((levelMatch = levelRegex.exec(hierContent)) !== null) {
            const levelAttrs = levelMatch[1];
            levels.push({
              name: levelAttrs.match(/name="([^"]+)"/)?.[1] || "Unnamed Level",
              column: levelAttrs.match(/column="([^"]+)"/)?.[1] || "",
              uniqueMembers: levelAttrs.includes('uniqueMembers="true"'),
            });
          }

          hierarchies.push({ name: hierName, hasAll, allMemberName, levels });
        }

        dimensions.push({ name: dimName, hierarchies });
      }

      // === Final Cube Object ===
      cubes.push({
        id: uuidv4(),
        name: cubeName,
        tableName,
        dimensions,
        measures,
        calculatedMembers,
        xml: match,
        active: true,
      });
    }

    return {
      success: true,
      data: cubes,
      source: "monza_admin_api",
      timestamp: new Date().toISOString(),
      count: cubes.length,
    };
  } catch (error) {
    console.error("❌ Failed to parse schema XML:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown parsing error",
    };
  }
}

  /**
   * Fallback XML parsing for environments without DOMParser
   * Uses regex to parse Mondrian XML structure
   */
  private static fallbackXMLParse(xmlString: string): ParsedXMLNode | null {
    try {
      console.log("📝 Using fallback XML parsing");

      // Extract Schema information
      const schemaMatch = xmlString.match(/<Schema[^>]*name\s*=\s*["']([^"']+)["'][^>]*>/);
      const schemaName = schemaMatch ? schemaMatch[1] : "default";

      // Extract Cube information - handle both Schema-wrapped and direct Cube XML
      let cubeMatch = xmlString.match(/<Cube[^>]*name\s*=\s*["']([^"']+)["'][^>]*>/);

      // If no Cube found, it might be a direct cube XML (without Schema wrapper)
      if (!cubeMatch && !xmlString.includes("<Schema")) {
        console.log("🔄 Trying to parse direct cube XML (without Schema wrapper)");
        // For direct cube XML, we still need the cube name
        cubeMatch = xmlString.match(/<Cube[^>]*name\s*=\s*["']([^"']+)["'][^>]*>/);
      }

      if (!cubeMatch) {
        console.error("❌ No Cube found in XML");
        return null;
      }

      const cubeName = cubeMatch[1];
      console.log(`🎯 Parsing cube: ${cubeName}`);

      // Extract Table information
      // const tableMatch = xmlString.match(/<Table[^>]*name\s*=\s*["']([^"']+)["'][^>]*>/);
      // const tableName = tableMatch ? tableMatch[1] : "";

      // Extract dimensions with hierarchy and level information
      const dimensions: any[] = [];
      const dimensionRegex = /<Dimension[^>]*name\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/Dimension>/g;
      let dimensionMatch;

      while ((dimensionMatch = dimensionRegex.exec(xmlString)) !== null) {
        const dimName = dimensionMatch[1];
        const dimContent = dimensionMatch[2];

        // Extract hierarchy information
        const hierarchies: any[] = [];
        const hierarchyRegex = /<Hierarchy[^>]*>([\s\S]*?)<\/Hierarchy>/g;
        let hierarchyMatch;

        while ((hierarchyMatch = hierarchyRegex.exec(dimContent)) !== null) {
          const hierarchyContent = hierarchyMatch[1];

          // Extract levels from this hierarchy
          const levels: any[] = [];
          const levelRegex = /<Level[^>]*name\s*=\s*["']([^"']+)["'][^>]*column\s*=\s*["']([^"']+)["'][^>]*>/g;
          let levelMatch;

          while ((levelMatch = levelRegex.exec(hierarchyContent)) !== null) {
            levels.push({
              name: levelMatch[1],
              column: levelMatch[2],
              uniqueMembers: hierarchyContent.includes('uniqueMembers="true"'),
            });
          }

          hierarchies.push({
            hasAll: hierarchyContent.includes('hasAll="true"'),
            levels,
          });
        }

        dimensions.push({
          name: dimName,
          hierarchies:
            hierarchies.length > 0
              ? hierarchies
              : [
                  {
                    hasAll: true,
                    levels: [{ name: dimName, column: dimName.toLowerCase().replace(/\s+/g, "_") }],
                  },
                ],
        });
      }

      // Extract measures
      const measures: any[] = [];
      const measureRegex = /<Measure[^>]*name\s*=\s*["']([^"']+)["'][^>]*column\s*=\s*["']([^"']+)["'][^>]*aggregator\s*=\s*["']([^"']+)["'][^>]*(?:formatString\s*=\s*["']([^"']+)["'][^>]*)?/g;
      let measureMatch;

      while ((measureMatch = measureRegex.exec(xmlString)) !== null) {
        measures.push({
          name: measureMatch[1],
          column: measureMatch[2],
          aggregator: measureMatch[3],
          formatString: measureMatch[4] || "#,##0",
        });
      }

      console.log(`✅ Parsed ${dimensions.length} dimensions and ${measures.length} measures`);

      return {
        name: "Schema",
        attributes: { name: schemaName },
        children: [
          {
            name: "Cube",
            attributes: { name: cubeName },
            children: [],
            textContent: null,
          },
        ],
        textContent: null,
        // Include parsed data for easy access
        // parsedCube: {
        //   name: cubeName,
        //   tableName,
        //   schemaName,
        //   dimensions,
        //   measures,
        //   calculations: [],
        // },
      };
    } catch (error) {
      console.error("❌ Fallback XML parsing failed:", error);
      return null;
    }
  }

  /**
   * Convert DOM Element to JSON structure
   */
  private static elementToJSON(element: Element): ParsedXMLNode {
    const node: ParsedXMLNode = {
      name: element.nodeName,
      attributes: {},
      children: [],
      textContent: null,
    };

    // Extract attributes
    for (let i = 0; i < element.attributes.length; i++) {
      const attr = element.attributes[i];
      node.attributes![attr.name] = attr.value;
    }

    // Process child nodes
    for (let i = 0; i < element.childNodes.length; i++) {
      const child = element.childNodes[i];

      if (child.nodeType === 1) {
        // Element node
        node.children!.push(XMLParser.elementToJSON(child as Element));
      } else if (child.nodeType === 3) {
        // Text node
        const text = child.textContent?.trim();
        if (text) {
          node.textContent = (node.textContent || "") + text;
        }
      }
    }

    return node;
  }

  /**
   * Parse Mondrian cube definitions from XML
   */
  static parseMondriaCube(xmlString: string): ParsedCube[] {
    try {
      const jsonRoot = XMLParser.parseXMLToJSON(xmlString);
      if (!jsonRoot) {
        return [];
      }

      const cubes: ParsedCube[] = [];

      // Check if we have parsed cube data from fallback parser
      if ((jsonRoot as any).parsedCube) {
        cubes.push((jsonRoot as any).parsedCube);
        return cubes;
      }

      // Standard DOM parsing approach
      const cubeNodes = XMLParser.findNodesByName(jsonRoot, "Cube");

      for (const cubeNode of cubeNodes) {
        const cube = XMLParser.parseCubeNode(cubeNode);
        if (cube) {
          cubes.push(cube);
        }
      }

      return cubes;
    } catch (error) {
      console.error("Error parsing Mondrian cube:", error);
      return [];
    }
  }

  /**
   * Parse individual cube node
   */
  private static parseCubeNode(node: ParsedXMLNode): ParsedCube | null {
    const name = node.attributes?.name;
    if (!name) {
      return null;
    }

    // Find table name
    const tableNode = XMLParser.findNodeByName(node, "Table");
    const tableName = tableNode?.attributes?.name || tableNode?.attributes?.schema;

    // Parse dimensions
    const dimensionNodes = XMLParser.findNodesByName(node, "Dimension");
    const dimensions = dimensionNodes.map(dimNode => XMLParser.parseDimensionNode(dimNode)).filter((dim): dim is ParsedDimension => dim !== null);

    // Parse measures
    const measureNodes = XMLParser.findNodesByName(node, "Measure");
    const measures = measureNodes.map(measureNode => XMLParser.parseMeasureNode(measureNode)).filter((measure): measure is ParsedMeasure => measure !== null);

    // Parse calculated members
    const calculationNodes = XMLParser.findNodesByName(node, "CalculatedMember");
    const calculations = calculationNodes.map(calcNode => XMLParser.parseCalculationNode(calcNode)).filter((calc): calc is ParsedCalculation => calc !== null);

    return {
      name,
      tableName,
      dimensions,
      measures,
      calculations,
      metadata: {
        originalXML: node,
      },
    };
  }

  /**
   * Parse dimension node
   */
  private static parseDimensionNode(node: ParsedXMLNode): ParsedDimension | null {
    const name = node.attributes?.name;
    if (!name) {
      return null;
    }

    const type = node.attributes?.type || "standard";

    // Parse hierarchies
    const hierarchyNodes = XMLParser.findNodesByName(node, "Hierarchy");
    const hierarchies = hierarchyNodes.map(hierNode => XMLParser.parseHierarchyNode(hierNode)).filter((hier): hier is ParsedHierarchy => hier !== null);

    return {
      name,
      type,
      hierarchies,
    };
  }

  /**
   * Parse hierarchy node
   */
  private static parseHierarchyNode(node: ParsedXMLNode): ParsedHierarchy | null {
    const hasAll = node.attributes?.hasAll === "true";
    const allMemberName = node.attributes?.allMemberName;

    // Parse levels
    const levelNodes = XMLParser.findNodesByName(node, "Level");
    const levels = levelNodes.map(levelNode => XMLParser.parseLevelNode(levelNode)).filter((level): level is ParsedLevel => level !== null);

    return {
      name: node.attributes?.name,
      hasAll,
      allMemberName,
      levels,
    };
  }

  /**
   * Parse level node
   */
  private static parseLevelNode(node: ParsedXMLNode): ParsedLevel | null {
    const name = node.attributes?.name;
    const column = node.attributes?.column;

    if (!name || !column) {
      return null;
    }

    const uniqueMembers = node.attributes?.uniqueMembers === "true";
    const type = node.attributes?.type;

    // Parse properties
    const propertyNodes = XMLParser.findNodesByName(node, "Property");
    const properties = propertyNodes
      .map(propNode => ({
        name: propNode.attributes?.name || "",
        column: propNode.attributes?.column || "",
        type: propNode.attributes?.type,
      }))
      .filter(prop => prop.name && prop.column);

    return {
      name,
      column,
      uniqueMembers,
      type,
      properties,
    };
  }

  /**
   * Parse measure node
   */
  private static parseMeasureNode(node: ParsedXMLNode): ParsedMeasure | null {
    const name = node.attributes?.name;
    const column = node.attributes?.column;
    const aggregator = node.attributes?.aggregator;

    if (!name || !column || !aggregator) {
      return null;
    }

    return {
      name,
      column,
      aggregator,
      formatString: node.attributes?.formatString,
      description: node.attributes?.description,
    };
  }

  /**
   * Parse calculated member node
   */
  private static parseCalculationNode(node: ParsedXMLNode): ParsedCalculation | null {
    const name = node.attributes?.name;
    const dimension = node.attributes?.dimension;

    if (!name) {
      return null;
    }

    // Find formula
    const formulaNode = XMLParser.findNodeByName(node, "Formula");
    const formula = formulaNode?.textContent || "";

    return {
      name,
      formula,
      dimension,
      type: "calculated_member",
    };
  }

  /**
   * Find all nodes with a specific name (recursive search)
   */
  private static findNodesByName(node: ParsedXMLNode, name: string): ParsedXMLNode[] {
    const results: ParsedXMLNode[] = [];

    if (node.name === name) {
      results.push(node);
    }

    if (node.children) {
      for (const child of node.children) {
        results.push(...XMLParser.findNodesByName(child, name));
      }
    }

    return results;
  }

  /**
   * Find first node with a specific name (recursive search)
   */
  private static findNodeByName(node: ParsedXMLNode, name: string): ParsedXMLNode | null {
    if (node.name === name) {
      return node;
    }

    if (node.children) {
      for (const child of node.children) {
        const result = this.findNodeByName(child, name);
        if (result) return result;
      }
    }

    return null;
  }

  /**
   * Generate a summary of the cube for display purposes
   */
  static generateCubeSummary(cube: ParsedCube): any {
    const summary = {
      name: cube.name,
      tableName: cube.tableName,
      schemaName: cube.schemaName,
      dimensionCount: cube.dimensions.length,
      measureCount: cube.measures.length,
      calculationCount: cube.calculations?.length || 0,
      hierarchyCount: cube.dimensions.reduce((sum, dim) => sum + dim.hierarchies.length, 0),
      levelCount: cube.dimensions.reduce((sum, dim) => sum + dim.hierarchies.reduce((hSum, hier) => hSum + hier.levels.length, 0), 0),
    };

    return summary;
  }
}

export default XMLParser;
