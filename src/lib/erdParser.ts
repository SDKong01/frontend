/**
 * ERD Parser - Backend JSON → React Flow Format
 *
 * Converts backend ERD analysis response into React Flow nodes and edges
 * Handles multiple backend response formats and provides consistent output
 */

import { Node, Edge, MarkerType } from "reactflow";

/**
 * Backend ERD Response Formats
 */
export interface BackendERDResponse {
  status: string;
  message?: string;
  schema_name?: string;

  // Format 1: Full table objects
  tables?: Array<{
    table_name?: string;
    name?: string;
    table_type?: string;
    type?: string;
    columns?: Array<{
      column_name?: string;
      name?: string;
      data_type?: string;
      type?: string;
      is_primary_key?: boolean;
      is_foreign_key?: boolean;
      isPrimaryKey?: boolean;
      isForeignKey?: boolean;
    }>;
  }>;

  // Format 2: Table names only
  tables_analyzed?: string[];

  // Relationships
  relationships?: Array<{
    from_table?: string;
    from?: string;
    to_table?: string;
    to?: string;
    from_column?: string;
    to_column?: string;
    key?: string;
    relationship_type?: string;
    confidence?: number;
  }>;

  // Metadata
  metadata?: {
    tables?: any[];
    relationships?: any[];
  };
}

/**
 * Normalized Table Format (for React Flow)
 */
export interface NormalizedTable {
  name: string;
  type: "FACT" | "DIMENSION";
  columns: Array<{
    name: string;
    type: string;
    isPrimaryKey: boolean;
    isForeignKey: boolean;
  }>;
}

/**
 * Normalized Relationship Format
 */
export interface NormalizedRelationship {
  from_table: string;
  to_table: string;
  from_column: string;
  to_column: string;
  type?: string;
  confidence?: number;
}

/**
 * Parse backend ERD response and normalize it
 */
export function parseBackendERD(backendResponse: BackendERDResponse): {
  tables: NormalizedTable[];
  relationships: NormalizedRelationship[];
} {

  // ========================================
  // STEP 1: Parse Tables
  // ========================================
  let normalizedTables: NormalizedTable[] = [];

  // Option 1: Full table objects in 'tables' field
  if (backendResponse.tables && Array.isArray(backendResponse.tables)) {

    normalizedTables = backendResponse.tables.map(table => ({
      name: table.table_name || table.name || "unknown",
      type: table.table_type?.toUpperCase() === "FACT" || table.type?.toUpperCase() === "FACT" ? "FACT" : "DIMENSION",
      columns: (table.columns || []).map(col => ({
        name: col.column_name || col.name || "unknown",
        type: col.data_type || col.type || "String",
        isPrimaryKey: col.is_primary_key || col.isPrimaryKey || col.name?.includes("_key") || col.column_name?.includes("_id") || false,
        isForeignKey: col.is_foreign_key || col.isForeignKey || (col.name?.includes("_key") && !col.name?.endsWith("_sk")) || false,
      })),
    }));
  }

  // Option 2: Table names in 'tables_analyzed' field
  else if (backendResponse.tables_analyzed && Array.isArray(backendResponse.tables_analyzed)) {

    normalizedTables = backendResponse.tables_analyzed.map(tableName => ({
      name: tableName,
      type: tableName.includes("fact") || tableName.includes("_fact") ? "FACT" : "DIMENSION",
      columns: [], // No column info available
    }));
  }

  // Option 3: Check metadata.tables
  else if (backendResponse.metadata?.tables && Array.isArray(backendResponse.metadata.tables)) {

    normalizedTables = backendResponse.metadata.tables.map(table => ({
      name: table.table_name || table.name || "unknown",
      type: table.table_type?.toUpperCase() === "FACT" ? "FACT" : "DIMENSION",
      columns: (table.columns || []).map((col: any) => ({
        name: col.column_name || col.name || "unknown",
        type: col.data_type || col.type || "String",
        isPrimaryKey: col.is_primary_key || col.isPrimaryKey || false,
        isForeignKey: col.is_foreign_key || col.isForeignKey || false,
      })),
    }));
  }

  if (normalizedTables.length > 0) {
  }

  // ========================================
  // STEP 2: Parse Relationships
  // ========================================
  let normalizedRelationships: NormalizedRelationship[] = [];

  if (backendResponse.relationships && Array.isArray(backendResponse.relationships)) {

    normalizedRelationships = backendResponse.relationships
      .filter(rel => {
        const fromTable = rel.from_table || rel.from;
        const toTable = rel.to_table || rel.to;
        const fromCol = rel.from_column || rel.key;
        const toCol = rel.to_column || rel.key;

        return fromTable && toTable && fromCol && toCol;
      })
      .map(rel => ({
        from_table: rel.from_table || rel.from || "",
        to_table: rel.to_table || rel.to || "",
        from_column: rel.from_column || rel.key || "",
        to_column: rel.to_column || rel.key || "",
        type: rel.relationship_type,
        confidence: rel.confidence,
      }));
  } else if (backendResponse.metadata?.relationships) {
    normalizedRelationships = backendResponse.metadata.relationships;
  }

  if (normalizedRelationships.length > 0) {
  }


  return {
    tables: normalizedTables,
    relationships: normalizedRelationships,
  };
}

/**
 * Convert normalized tables to React Flow nodes
 */
export function tablesToReactFlowNodes(tables: NormalizedTable[]): Node[] {

  return tables.map((table, idx) => ({
    id: table.name,
    type: "tableNode",
    position: {
      x: 350 * (idx % 3), // 3 columns
      y: 300 * Math.floor(idx / 3), // Rows
    },
    data: {
      label: table.name,
      type: table.type,
      columns: table.columns,
    },
  }));
}

/**
 * Convert normalized relationships to React Flow edges
 */
export function relationshipsToReactFlowEdges(relationships: NormalizedRelationship[], tables: NormalizedTable[]): Edge[] {

  const validEdges: Edge[] = [];

  for (let idx = 0; idx < relationships.length; idx++) {
    const rel = relationships[idx];
    const fromTable = rel.from_table;
    const toTable = rel.to_table;
    const fromColumn = rel.from_column;
    const toColumn = rel.to_column;

    // Validate tables exist
    const sourceTable = tables.find(t => t.name === fromTable);
    const targetTable = tables.find(t => t.name === toTable);

    if (!sourceTable || !targetTable) {
      console.warn(`[ERD PARSER] Skipping relationship ${idx}: Table not found (${fromTable} → ${toTable})`);
      continue;
    }

    // Validate columns exist (if table has columns)
    if (sourceTable.columns.length > 0) {
      const sourceCol = sourceTable.columns.find(c => c.name === fromColumn);
      if (!sourceCol) {
        console.warn(`[ERD PARSER] Skipping relationship ${idx}: Source column not found (${fromTable}.${fromColumn})`);
        continue;
      }
    }

    if (targetTable.columns.length > 0) {
      const targetCol = targetTable.columns.find(c => c.name === toColumn);
      if (!targetCol) {
        console.warn(`[ERD PARSER] Skipping relationship ${idx}: Target column not found (${toTable}.${toColumn})`);
        continue;
      }
    }

    // Create edge
    validEdges.push({
      id: `edge-${idx}`,
      source: fromTable,
      target: toTable,
      sourceHandle: `${fromTable}-${fromColumn}-source`,
      targetHandle: `${toTable}-${toColumn}-target`,
      label: `${fromColumn} → ${toColumn}`,
      type: "step", // Orthogonal edges (DBeaver style)
      animated: false,
      style: {
        stroke: "#1e40af",
        strokeWidth: 2,
      },
      labelStyle: {
        fill: "#1e40af",
        fontWeight: 600,
        fontSize: 11,
      },
      labelBgStyle: {
        fill: "#ffffff",
        fillOpacity: 0.9,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: "#1e40af",
        width: 16,
        height: 16,
      },
    });

  }

  return validEdges;
}

/**
 * Complete ERD Parser - Backend Response → React Flow Data
 *
 * @param backendResponse - Raw backend ERD response
 * @returns Object with nodes and edges ready for React Flow
 */
export function parseERDForReactFlow(backendResponse: BackendERDResponse): {
  nodes: Node[];
  edges: Edge[];
  tables: NormalizedTable[];
  relationships: NormalizedRelationship[];
} {

  // Step 1: Normalize backend response
  const { tables, relationships } = parseBackendERD(backendResponse);

  // Step 2: Convert to React Flow format
  const nodes = tablesToReactFlowNodes(tables);
  const edges = relationshipsToReactFlowEdges(relationships, tables);

  return {
    nodes,
    edges,
    tables,
    relationships,
  };
}
