/**
 * OLAP Cube XML Generator
 *
 * Generates XMLA-compatible cube definitions for BI tools
 * (Power BI, Tableau, SSAS, etc.)
 *
 * Based on:
 * - ERD data (tables, relationships)
 * - Hierarchy definitions
 * - Recommendations (fact vs dimension classification)
 */

export interface CubeDefinition {
  name: string;
  description: string;
  dimensions: DimensionDefinition[];
  measureGroups: MeasureGroupDefinition[];
}

export interface DimensionDefinition {
  name: string;
  table: string;
  attributes: AttributeDefinition[];
  hierarchies: HierarchyDefinition[];
}

export interface AttributeDefinition {
  name: string;
  keyColumn: string;
  nameColumn?: string;
  dataType: string;
}

export interface HierarchyDefinition {
  name: string;
  levels: LevelDefinition[];
}

export interface LevelDefinition {
  name: string;
  column: string;
  nameColumn?: string;
}

export interface MeasureGroupDefinition {
  name: string;
  factTable: string;
  measures: MeasureDefinition[];
  dimensionLinks: DimensionLinkDefinition[];
}

export interface MeasureDefinition {
  name: string;
  column: string;
  aggregateFunction: "SUM" | "COUNT" | "AVG" | "MIN" | "MAX";
  dataType: string;
}

export interface DimensionLinkDefinition {
  dimension: string;
  foreignKey: string;
}

export const cubeGenerator = {
  /**
   * Generate complete OLAP cube XML from pipeline data
   */
  generateCubeXML(pipelineId: string, cubeName: string): string {
    // Load ERD data
    const erdKey = `kimball_wizard_v4_erd_${pipelineId}`;
    const erdData = localStorage.getItem(erdKey);
    const erd = erdData ? JSON.parse(erdData) : { tables: [], relationships: [] };

    // Load hierarchies
    const hierarchiesKey = `kimball_wizard_v4_hierarchies_${pipelineId}`;
    const hierarchiesData = localStorage.getItem(hierarchiesKey);
    let hierarchies = [];
    
    if (hierarchiesData) {
      const parsed = JSON.parse(hierarchiesData);
      // Handle different data structures
      if (Array.isArray(parsed)) {
        hierarchies = parsed;
      } else if (parsed.hierarchies && Array.isArray(parsed.hierarchies)) {
        hierarchies = parsed.hierarchies;
      }
    }
    

    // Load recommendations
    const recKey = `kimball_wizard_v4_recommendations_${pipelineId}`;
    const recData = localStorage.getItem(recKey);
    let recommendations = [];
    
    if (recData) {
      const parsed = JSON.parse(recData);
      if (Array.isArray(parsed)) {
        recommendations = parsed;
      } else if (parsed.recommendations && Array.isArray(parsed.recommendations)) {
        recommendations = parsed.recommendations;
    }
    }
    
    // Separate fact and dimension tables from RECOMMENDATIONS (gold schema)
    // Recommendations contain the actual dimensional model with final_name set
    let factTables = [];
    let dimensionTables = [];

    if (Array.isArray(recommendations)) {
      // recommendations is flat array
      factTables = recommendations.filter((r: any) => r.table_type?.toLowerCase() === "fact" || r.type?.toLowerCase() === "fact" || r.recommended_name?.includes("_fact"));
      dimensionTables = recommendations.filter((r: any) => r.table_type?.toLowerCase() === "dimension" || r.type?.toLowerCase() === "dimension" || r.recommended_name?.includes("_dim"));
    } else if (recommendations.dimension_tables || recommendations.fact_tables) {
      // recommendations has dimension_tables and fact_tables structure
      factTables = recommendations.fact_tables || [];
      dimensionTables = recommendations.dimension_tables || [];
    }

    if (factTables.length === 0 && dimensionTables.length === 0) {
      factTables = erd.tables.filter((t: any) => t.type === "FACT");
      dimensionTables = erd.tables.filter((t: any) => t.type === "DIMENSION");
    }

    // Get K-Table from Stage4 execution (denormalized One Big Table)
    const stage4Key = `kimball_wizard_v4_execution_stage4_${pipelineId}`;
    const stage4Data = localStorage.getItem(stage4Key);
    let kTableName = "";

    if (stage4Data) {
      const stage4 = JSON.parse(stage4Data);
      if (stage4.table_details && stage4.table_details.length > 0) {
        kTableName = stage4.table_details[0].table_name; // e.g., daily_sales_k
      }
    }

    // If no K-table, use first fact table with _k suffix
    if (!kTableName && factTables.length > 0) {
      const factName = factTables[0].final_name || factTables[0].recommended_name || "fact_table";
      kTableName = factName.replace("_fact", "_k");
    }


    // Build XMLA (SSAS) format XML
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<Cube xmlns="http://schemas.microsoft.com/analysisservices/2003/engine" 
      xmlns:xsd="http://www.w3.org/2001/XMLSchema" 
      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
      xmlns:ddl2="http://schemas.microsoft.com/analysisservices/2003/engine/2" 
      xmlns:ddl2_2="http://schemas.microsoft.com/analysisservices/2003/engine/2/2">
  <ID>${cubeName}</ID>
  <Name>${cubeName}</Name>
  <Description>OLAP Cube generated from KIMBALL Pipeline ${pipelineId}</Description>
  <CreatedTimestamp>${new Date().toISOString()}</CreatedTimestamp>
  <LastSchemaUpdate>${new Date().toISOString()}</LastSchemaUpdate>
  
  <!-- DIMENSIONS -->
  <Dimensions>
`;

    // Generate XMLA dimensions (dimensional model tables)
    dimensionTables.forEach((table: any) => {
      xml += this.generateXMLADimensionXML(table, hierarchies);
    });

    xml += `  </Dimensions>
  
  <!-- MEASURE GROUPS (FACT TABLES) -->
  <MeasureGroups>
`;

    // Generate XMLA measure groups
    factTables.forEach((table: any) => {
      xml += this.generateXMLAMeasureGroupXML(table, erd.relationships, dimensionTables);
    });

    xml += `  </MeasureGroups>
</Cube>`;

    return xml;
  },

  /**
   * Generate Mondrian Schema XML (simpler format using K-Table)
   */
  generateMondrianSchemaXML(pipelineId: string, cubeName: string): string {
    // Load hierarchies
    const hierarchiesKey = `kimball_wizard_v4_hierarchies_${pipelineId}`;
    const hierarchiesData = localStorage.getItem(hierarchiesKey);
    let hierarchies = [];

    if (hierarchiesData) {
      const parsed = JSON.parse(hierarchiesData);
      if (Array.isArray(parsed)) {
        hierarchies = parsed;
      } else if (parsed.hierarchies && Array.isArray(parsed.hierarchies)) {
        hierarchies = parsed.hierarchies;
      }
    }

    // Load recommendations
    const recKey = `kimball_wizard_v4_recommendations_${pipelineId}`;
    const recData = localStorage.getItem(recKey);
    let recommendations = [];

    if (recData) {
      const parsed = JSON.parse(recData);
      recommendations = Array.isArray(parsed) ? parsed : parsed.recommendations || [];
    }

    const factTables = recommendations.filter((r: any) => r.table_type?.toLowerCase() === "fact");
    const dimensionTables = recommendations.filter((r: any) => r.table_type?.toLowerCase() === "dimension");

    // Get K-Table from Stage4 execution
    const stage4Key = `kimball_wizard_v4_execution_stage4_${pipelineId}`;
    const stage4Data = localStorage.getItem(stage4Key);
    let kTableName = "";

    if (stage4Data) {
      const stage4 = JSON.parse(stage4Data);
      if (stage4.table_details && stage4.table_details.length > 0) {
        kTableName = stage4.table_details[0].table_name;
      }
    }

    if (!kTableName && factTables.length > 0) {
      const factName = factTables[0].final_name || factTables[0].recommended_name || "fact_table";
      kTableName = factName.replace("_fact", "_k");
    }

    // Build Mondrian Schema XML
    let xml = `<Cube name="${cubeName}">

  <Table name="${kTableName}" />

`;

    // Generate Mondrian dimensions
    dimensionTables.forEach((table: any) => {
      xml += this.generateMondrianDimensionXML(table, hierarchies);
    });

    // Generate Mondrian measures
    if (factTables.length > 0) {
      xml += this.generateMondrianMeasuresXML(factTables[0]);
    }

    xml += `\n</Cube>`;

    return xml;
  },

  /**
   * Generate Mondrian dimension XML with hierarchies
   */
  generateMondrianDimensionXML(table: any, hierarchies: any[]): string {
    // table from recommendations has: recommended_name, final_name, source_table, columns
    const goldTableName = table.final_name || table.recommended_name || table.name;
    const sourceTable = table.source_table || goldTableName;

    // Match hierarchy by source_table (e.g., calendar_stage2, vehicles_stage2)
    const hierarchiesArray = Array.isArray(hierarchies) ? hierarchies : [];
    const tableHierarchies = hierarchiesArray.filter(
      (h: any) => h.table_name === sourceTable || h.table_name === sourceTable.replace("_stage2", "").replace("_stage1", "") || h.source_table === sourceTable
    );

    if (tableHierarchies.length === 0) {
      console.warn(`[CUBE GENERATOR] ⚠️ No hierarchies found for ${goldTableName}, skipping dimension`);
      return "";
    }

    // Use first hierarchy for this dimension
    const hierarchy = tableHierarchies[0];
    const dimensionName = this.formatName(goldTableName.replace("_dim", ""));

    let xml = `  <Dimension name="${dimensionName}">
    <Hierarchy hasAll="true" allMemberName="All ${dimensionName}s">
`;

    // Add levels from hierarchy
    if (hierarchy.levels && Array.isArray(hierarchy.levels)) {
      hierarchy.levels.forEach((level: any) => {
        const levelName = level.name || this.formatName(level.column);
        const columnName = level.column;
        const uniqueMembers = level.level === 1 ? "true" : "false"; // Root level has unique members

        xml += `      <Level name="${levelName}" column="${columnName}" uniqueMembers="${uniqueMembers}" />\n`;
      });
    }

    xml += `    </Hierarchy>
  </Dimension>

`;

    return xml;
  },

  /**
   * Generate Mondrian measures XML from fact table
   */
  generateMondrianMeasuresXML(factTable: any): string {
    const columns = factTable.columns || [];
    const factColumns = factTable.fact_columns || [];

    let xml = "";

    // Find numeric columns for measures
    const numericColumns = columns.filter((c: any) => {
      const colName = c.column_name || c.name;
      const dataType = c.data_type || c.type || "";

      return dataType.includes("Decimal") || dataType.includes("Float") || dataType.includes("Int") || dataType.includes("UInt") || factColumns.includes(colName);
    });

    numericColumns.forEach((col: any) => {
      const colName = col.column_name || col.name;
      const measureName = this.formatName(colName);

      xml += `  <Measure name="${measureName}" column="${colName}" aggregator="sum" formatString="#,###.00" />\n`;

      // Also add average measure for amounts
      if (colName.toLowerCase().includes("amount") || colName.toLowerCase().includes("sales")) {
        xml += `  <Measure name="Average ${measureName}" column="${colName}" aggregator="avg" formatString="#,###.00" />\n`;
      }
    });

    // Add row count measure
    if (columns.length > 0) {
      const firstCol = columns[0].column_name || columns[0].name;
      xml += `  <Measure name="Row Count" column="${firstCol}" aggregator="count" formatString="#,###" />\n`;
    }

    return xml;
  },

  /**
   * Generate XMLA Dimension XML (SSAS format)
   */
  generateXMLADimensionXML(table: any, hierarchies: any[]): string {
    // table from recommendations has: recommended_name, final_name, source_table, columns
    const goldTableName = table.final_name || table.recommended_name || table.name;
    const sourceTable = table.source_table || goldTableName;
    
    // Ensure hierarchies is an array
    const hierarchiesArray = Array.isArray(hierarchies) ? hierarchies : [];
    // Match hierarchy by source_table (e.g., calendar_stage2)
    const tableHierarchies = hierarchiesArray.filter((h: any) => h.table_name === sourceTable || h.table_name === sourceTable.replace("_stage2", "") || h.source_table === sourceTable);
    
    // Get columns from recommendation
    const columns = table.columns || [];

    if (!columns || columns.length === 0) {
      console.warn(`[CUBE GENERATOR] ⚠️ No columns found for ${goldTableName}, skipping`);
      return "";
    }

    let xml = `
    <Dimension>
      <ID>${goldTableName}</ID>
      <Name>${this.formatName(goldTableName)}</Name>
      <Source xsi:type="DataSourceViewBinding">
        <DataSourceViewID>DSV_Kimball</DataSourceViewID>
        <TableID>gold.${goldTableName}</TableID>
      </Source>
      
      <Attributes>
`;

    // Add key attribute (first column or column with _key suffix)
    const keyColumn = columns.find((c: any) => c.is_primary_key || c.isPrimaryKey || c.column_name?.includes("_key") || c.column_name?.includes("_id")) || columns[0];

    if (keyColumn) {
      const colName = keyColumn.column_name || keyColumn.name;
      xml += `
        <Attribute>
          <ID>${colName}</ID>
          <Name>${this.formatName(colName)}</Name>
          <Type>Key</Type>
          <KeyColumns>
            <KeyColumn>
              <Source xsi:type="ColumnBinding">
                <TableID>gold.${goldTableName}</TableID>
                <ColumnID>${colName}</ColumnID>
              </Source>
            </KeyColumn>
          </KeyColumns>
        </Attribute>
`;
    }

    // Add other attributes
    columns
      .filter((c: any) => c !== keyColumn)
      .forEach((col: any) => {
        const colName = col.column_name || col.name;
        if (!colName) return; // Skip if no name

      xml += `
        <Attribute>
          <ID>${colName}</ID>
          <Name>${this.formatName(colName)}</Name>
          <KeyColumns>
            <KeyColumn>
              <Source xsi:type="ColumnBinding">
                <TableID>gold.${goldTableName}</TableID>
                <ColumnID>${colName}</ColumnID>
              </Source>
            </KeyColumn>
          </KeyColumns>
        </Attribute>
`;
    });

    xml += `
      </Attributes>
      
      <Hierarchies>
`;

    // Add hierarchies
    tableHierarchies.forEach((hierarchy: any) => {
      if (hierarchy.levels && hierarchy.levels.length > 0) {
        xml += `
        <Hierarchy>
          <ID>${hierarchy.table_name}_hierarchy</ID>
          <Name>${this.formatName(hierarchy.table_name)} Hierarchy</Name>
          <Levels>
`;

        hierarchy.levels.forEach((level: any, idx: number) => {
          xml += `
            <Level>
              <ID>Level_${idx + 1}</ID>
              <Name>${level.name || this.formatName(level.column)}</Name>
              <SourceAttributeID>${level.column}</SourceAttributeID>
            </Level>
`;
        });

        xml += `
          </Levels>
        </Hierarchy>
`;
      }
    });

    xml += `
      </Hierarchies>
    </Dimension>
`;

    return xml;
  },

  /**
   * Generate XMLA measure group XML (SSAS format - fact table)
   */
  generateXMLAMeasureGroupXML(table: any, relationships: any[], dimensions: any[]): string {
    // table from recommendations has: recommended_name, final_name, source_table, columns, fact_columns
    const goldTableName = table.final_name || table.recommended_name || table.name;
    const columns = table.columns || [];
    const factColumns = table.fact_columns || [];

    if (!columns || columns.length === 0) {
      console.warn(`[CUBE GENERATOR] ⚠️ No columns found for fact table ${goldTableName}, skipping`);
      return "";
    }

    let xml = `
    <MeasureGroup>
      <ID>${goldTableName}_mg</ID>
      <Name>${this.formatName(goldTableName)}</Name>
      <Source xsi:type="DataSourceViewBinding">
        <DataSourceViewID>DSV_Kimball</DataSourceViewID>
        <TableID>gold.${goldTableName}</TableID>
      </Source>
      
      <Measures>
        <!-- Default COUNT measure -->
        <Measure>
          <ID>Count</ID>
          <Name>Count</Name>
          <AggregateFunction>Count</AggregateFunction>
        </Measure>
`;

    // Add measures for fact columns (numeric columns)
    const numericColumns = columns.filter((c: any) => {
      const colName = c.column_name || c.name;
      const dataType = c.data_type || c.type || "";

      // Check if it's a numeric type or in fact_columns array
      return dataType.includes("Decimal") || dataType.includes("Float") || dataType.includes("Int") || dataType.includes("UInt") || factColumns.includes(colName);
    });

    numericColumns.forEach((col: any) => {
      const colName = col.column_name || col.name;
      const aggFunc = "Sum"; // All numeric measures use SUM aggregation
        
        xml += `
        <Measure>
          <ID>${colName}</ID>
          <Name>${this.formatName(colName)}</Name>
          <AggregateFunction>${aggFunc}</AggregateFunction>
          <Source xsi:type="ColumnBinding">
            <TableID>gold.${goldTableName}</TableID>
            <ColumnID>${colName}</ColumnID>
          </Source>
        </Measure>
`;
      });

    xml += `
      </Measures>
      
      <Dimensions>
`;

    // Add dimension links based on relationships
    // Match by source_table (stage2 name) from fact table
    // const sourceTable = table.source_table || goldTableName;
    // const tableRelationships = relationships.filter((r: any) => r.from === sourceTable || r.from_table === sourceTable || r.table1 === sourceTable);

    // Link to each dimension table
    dimensions.forEach((dim: any) => {
      const dimGoldName = dim.final_name || dim.recommended_name || dim.name;

      // Find foreign key column in fact table that links to this dimension
      const fkColumn = columns.find((c: any) => {
        const colName = (c.column_name || c.name || "").toLowerCase();
        const dimSource = (dim.source_table || "").toLowerCase();
        return colName.includes(dimSource.replace("_stage2", "")) || colName.includes(dimGoldName.replace("_dim", ""));
      });

      if (fkColumn) {
        const colName = fkColumn.column_name || fkColumn.name;
      xml += `
        <Dimension xsi:type="RegularMeasureGroupDimension">
          <CubeDimensionID>${dimGoldName}</CubeDimensionID>
          <Attributes>
            <Attribute>
              <AttributeID>${colName}</AttributeID>
              <KeyColumns>
                <KeyColumn>
                  <Source xsi:type="ColumnBinding">
                    <TableID>gold.${goldTableName}</TableID>
                    <ColumnID>${colName}</ColumnID>
                  </Source>
                </KeyColumn>
              </KeyColumns>
            </Attribute>
          </Attributes>
        </Dimension>
`;
      }
    });

    xml += `
      </Dimensions>
    </MeasureGroup>
`;

    return xml;
  },

  /**
   * Format name for display (remove underscores, capitalize)
   */
  formatName(name: string): string {
    return name
      .replace(/_/g, " ")
      .split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  },

  /**
   * Generate MDX sample queries for the cube
   */
  generateSampleMDX(cubeName: string, pipelineId: string): string {
    // Load recommendations to get actual table names
    const recKey = `kimball_wizard_v4_recommendations_${pipelineId}`;
    const recData = localStorage.getItem(recKey);
    let recommendations = [];

    if (recData) {
      const parsed = JSON.parse(recData);
      recommendations = Array.isArray(parsed) ? parsed : parsed.recommendations || [];
    }

    const factTables = recommendations.filter((r: any) => r.table_type?.toLowerCase() === "fact");
    const dimensionTables = recommendations.filter((r: any) => r.table_type?.toLowerCase() === "dimension");

    // Get measure name from first fact table
    let measureName = "Sales Amount";
    if (factTables.length > 0 && factTables[0].fact_columns?.length > 0) {
      measureName = this.formatName(factTables[0].fact_columns[0]);
    }

    // Get dimension names
    const timeDim = dimensionTables.find((d: any) => (d.source_table || "").includes("calendar") || (d.final_name || "").includes("calendar"));
    const geoDim = dimensionTables.find((d: any) => (d.source_table || "").includes("region") || (d.source_table || "").includes("dealer") || (d.final_name || "").includes("geo"));
    const prodDim = dimensionTables.find((d: any) => (d.source_table || "").includes("vehicle") || (d.source_table || "").includes("product"));

    return `-- Sample MDX Queries for ${cubeName}

-- Query 1: ${measureName} by ${geoDim ? this.formatName((geoDim.final_name || "").replace("_dim", "")) : "Geography"} and Year
SELECT
  [Measures].[${measureName}] ON COLUMNS,
  [${geoDim ? this.formatName((geoDim.final_name || "").replace("_dim", "")) : "Geography"}].MEMBERS ON ROWS
FROM [${cubeName}]

-- Query 2: ${measureName} Trend Over Time
SELECT
  [Measures].[${measureName}] ON COLUMNS,
  [${timeDim ? this.formatName((timeDim.final_name || "").replace("_dim", "")) : "Date"}].MEMBERS ON ROWS
FROM [${cubeName}]

-- Query 3: Top 10 ${prodDim ? this.formatName((prodDim.final_name || "").replace("_dim", "")) : "Items"} by ${measureName}
SELECT
  [Measures].[${measureName}] ON COLUMNS,
  TOPCOUNT([${prodDim ? this.formatName((prodDim.final_name || "").replace("_dim", "")) : "Product"}].MEMBERS, 10, [Measures].[${measureName}]) ON ROWS
FROM [${cubeName}]

-- Query 4: Row Count
SELECT
  [Measures].[Row Count] ON COLUMNS
FROM [${cubeName}]
`;
  },

/**
   * Generate DAX measures (for Power BI)
 */
  generateDAXMeasures(pipelineId: string): string {
    // Load recommendations to get fact tables
    const recKey = `kimball_wizard_v4_recommendations_${pipelineId}`;
    const recData = localStorage.getItem(recKey);
    let recommendations = [];

    if (recData) {
      const parsed = JSON.parse(recData);
      recommendations = Array.isArray(parsed) ? parsed : parsed.recommendations || [];
    }

    const factTables = recommendations.filter((r: any) => r.table_type?.toLowerCase() === "fact");
    
    let dax = `-- DAX Measures Generated from KIMBALL Pipeline ${pipelineId}\n\n`;

    factTables.forEach((table: any) => {
      const tableName = table.final_name || table.recommended_name;
      dax += `-- Measures for ${tableName}\n`;
      
      // Get numeric columns
      const columns = table.columns || [];
      const factColumns = table.fact_columns || [];

      const numericColumns = columns.filter((c: any) => {
        const colName = c.column_name || c.name;
        const dataType = c.data_type || c.type || "";

        return dataType.includes("Decimal") || dataType.includes("Float") || dataType.includes("Int") || dataType.includes("UInt") || factColumns.includes(colName);
      });

      numericColumns.forEach((col: any) => {
        const colName = col.column_name || col.name;
        const measureName = this.formatName(colName);

        dax += `
Total ${measureName} = 
    SUM('${tableName}'[${colName}])

Average ${measureName} = 
    AVERAGE('${tableName}'[${colName}])

`;
      });

      dax += `
-- Row Count
Row Count = 
    COUNTROWS('${tableName}')

`;
    });

    return dax;
  },
};
