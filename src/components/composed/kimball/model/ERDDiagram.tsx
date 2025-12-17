"use client";

import React, { useCallback, useMemo } from "react";
import ReactFlow, { Node, Edge, Controls, Background, useNodesState, useEdgesState, addEdge, Connection, MarkerType, BackgroundVariant, Panel, Handle, Position } from "reactflow";
import "reactflow/dist/style.css";

interface TableColumn {
  name: string;
  type: string;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
}

interface TableNodeData {
  label: string;
  type: "FACT" | "DIMENSION";
  columns: TableColumn[];
}

// Custom Table Node Component (DBeaver-style with column-level handles)
function TableNode({ data }: { readonly data: TableNodeData }) {
  const isFact = data.type === "FACT";

  return (
    <div className="bg-white border border-gray-400 w-[320px]" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
      {/* Table Header */}
      <div className={`px-4 py-2 border-b ${isFact ? "bg-orange-100 border-orange-400" : "bg-blue-100 border-blue-400"}`}>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-sm text-gray-900">{data.label}</span>
          <span className={`px-2 py-0.5 text-[10px] font-bold border ${isFact ? "bg-orange-200 text-orange-900 border-orange-400" : "bg-blue-200 text-blue-900 border-blue-400"}`}>
            {isFact ? "FACT" : "DIM"}
          </span>
        </div>
      </div>

      {/* Columns List - Clean design without scrollbars */}
      <div className="bg-white">
        {data.columns && data.columns.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {data.columns.map(col => {
              const bgClass = col.isPrimaryKey ? "bg-yellow-50/50" : col.isForeignKey ? "bg-blue-50/50" : "";

              return (
                <div key={`${data.label}-col-${col.name}`} className={`px-3 py-1.5 flex items-center gap-2 hover:bg-gray-50 transition-colors relative ${bgClass}`} style={{ minHeight: "28px" }}>
                  {/* Column-level handles - ALL columns need handles for relationships to work */}
                  {/* Source handle (right side) */}
                  <Handle
                    type="source"
                    position={Position.Right}
                    id={`${data.label}-${col.name}-source`}
                    className="!absolute !top-1/2 !-translate-y-1/2"
                    style={{
                      background: col.isPrimaryKey ? "#eab308" : col.isForeignKey ? "#3b82f6" : "#94a3b8",
                      border: col.isPrimaryKey ? "2px solid #ca8a04" : col.isForeignKey ? "2px solid #1d4ed8" : "2px solid #64748b",
                      width: 8,
                      height: 8,
                      right: -4,
                    }}
                  />
                  {/* Target handle (left side) */}
                  <Handle
                    type="target"
                    position={Position.Left}
                    id={`${data.label}-${col.name}-target`}
                    className="!absolute !top-1/2 !-translate-y-1/2"
                    style={{
                      background: col.isPrimaryKey ? "#eab308" : col.isForeignKey ? "#3b82f6" : "#94a3b8",
                      border: col.isPrimaryKey ? "2px solid #ca8a04" : col.isForeignKey ? "2px solid #1d4ed8" : "2px solid #64748b",
                      width: 8,
                      height: 8,
                      left: -4,
                    }}
                  />

                  {/* Key indicator */}
                  <div className="w-4 shrink-0 flex items-center justify-center">
                    {col.isPrimaryKey && (
                      <div className="w-3 h-3 bg-yellow-500 border border-yellow-700 flex items-center justify-center" title="Primary Key">
                        <span className="text-[7px] font-bold text-yellow-900 leading-none">K</span>
                      </div>
                    )}
                    {col.isForeignKey && (
                      <div className="w-3 h-3 bg-blue-500 border border-blue-700 flex items-center justify-center" title="Foreign Key">
                        <span className="text-[7px] font-bold text-white leading-none">F</span>
                      </div>
                    )}
                  </div>

                  {/* Column name */}
                  <span className="font-mono text-xs text-gray-900 font-medium flex-1 truncate">{col.name}</span>

                  {/* Data type */}
                  <span className="font-mono text-[10px] text-gray-500 shrink-0 w-20 text-right">{col.type}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="px-3 py-4 text-xs text-gray-400 text-center">No columns</div>
        )}
      </div>
    </div>
  );
}

interface ERDTable {
  name: string;
  type?: "FACT" | "DIMENSION";
  columns?: TableColumn[];
}

interface ERDRelationship {
  from_table?: string;
  to_table?: string;
  from_column?: string;
  to_column?: string;
  from?: string;
  to?: string;
  key?: string;
}

interface ERDDiagramProps {
  readonly tables: ERDTable[];
  readonly relationships: ERDRelationship[];
  readonly onTableClick?: (tableName: string) => void;
}

// Memoize nodeTypes outside component to prevent ReactFlow warnings
const nodeTypes = {
  tableNode: TableNode,
};

export function ERDDiagram({ tables, relationships, onTableClick }: ERDDiagramProps) {

  // Convert tables to ReactFlow nodes
  const initialNodes: Node[] = useMemo(() => {
    if (!tables || !Array.isArray(tables)) {
      console.error("[ERD DIAGRAM] ❌ tables is not an array!", tables);
      return [];
    }

    return tables.map((table, idx) => ({
      id: table.name,
      type: "tableNode",
      position: { x: 300 * (idx % 3), y: 250 * Math.floor(idx / 3) },
      data: {
        label: table.name,
        type: table.type || "DIMENSION",
        columns: table.columns || [],
      },
    }));
  }, [tables]);

  // Convert relationships to ReactFlow edges (DBeaver-style column-to-column)
  const initialEdges: Edge[] = useMemo(() => {
  
    const validEdges: Edge[] = [];

    for (let idx = 0; idx < relationships.length; idx++) {
      const rel = relationships[idx];

      // Support both formats: {from, to, key} and {from_table, to_table, from_column, to_column}
      const fromTable = rel.from_table || rel.from || "";
      const toTable = rel.to_table || rel.to || "";
      const fromColumn = rel.from_column || rel.key || "";
      const toColumn = rel.to_column || rel.key || "";

      // Skip if essential data is missing
      if (!fromTable || !toTable || !fromColumn || !toColumn) {
        continue;
      }

      // Validate that source and target nodes exist
      const sourceNode = tables.find(t => t.name === fromTable);
      const targetNode = tables.find(t => t.name === toTable);

      if (!sourceNode || !targetNode) {
        console.warn(`[ERD] Skipping edge ${idx}: Missing table (from: ${fromTable}, to: ${toTable})`);
        console.warn(
          `[ERD] Available tables:`,
          tables.map(t => t.name)
        );
        continue;
      }

      // Validate that handles exist (columns must be present in tables)
      const sourceColumn = sourceNode.columns?.find((c: TableColumn) => c.name === fromColumn);
      const targetColumn = targetNode.columns?.find((c: TableColumn) => c.name === toColumn);

      if (!sourceColumn || !targetColumn) {
        console.warn(`[ERD] Skipping edge ${idx}: Missing column handle (from: ${fromTable}.${fromColumn}, to: ${toTable}.${toColumn})`);
        continue;
      }

      validEdges.push({
        id: `edge-${idx}`,
        source: fromTable,
        target: toTable,
        sourceHandle: `${fromTable}-${fromColumn}-source`,
        targetHandle: `${toTable}-${toColumn}-target`,
        label: fromColumn,
        type: "step", // DBeaver uses step/orthogonal edges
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
  }, [relationships, tables]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges(eds =>
        addEdge(
          {
            ...params,
            type: "step",
            animated: false,
            style: { stroke: "#1e40af", strokeWidth: 2 },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: "#1e40af",
            },
          },
          eds
        )
      ),
    [setEdges]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (onTableClick) {
        onTableClick(node.id);
      }
    },
    [onTableClick]
  );

  return (
    <div className="h-[750px] border-2 border-gray-300 bg-white overflow-hidden" style={{ boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-left"
        defaultEdgeOptions={{
          type: "step",
          style: { strokeWidth: 2 },
        }}
        connectionLineStyle={{ strokeWidth: 2 }}
      >
        <Controls className="bg-white border-2 border-gray-300 shadow-lg" />
        <Background variant={BackgroundVariant.Lines} gap={20} size={1} color="#e5e7eb" />

        {/* Legend Panel - DBeaver style */}
        <Panel position="top-right" className="bg-white p-3 border-2 border-gray-300 shadow-lg max-w-xs">
          <div className="text-xs font-bold text-gray-900 mb-2 uppercase">Database Diagram</div>
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-6 h-4 bg-orange-50 border border-orange-400 flex items-center justify-center">
                <span className="text-orange-900 font-bold text-xs">F</span>
              </div>
              <span className="text-gray-700">Fact Table</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-4 bg-blue-50 border border-blue-400 flex items-center justify-center">
                <span className="text-blue-900 font-bold text-xs">D</span>
              </div>
              <span className="text-gray-700">Dimension</span>
            </div>
            <div className="flex items-center gap-2 pt-1 border-t border-gray-200">
              <span className="text-yellow-600 font-bold w-6 text-center">K</span>
              <span className="text-gray-700">Primary Key</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-600 font-bold w-6 text-center">F</span>
              <span className="text-gray-700">Foreign Key</span>
            </div>
            <div className="flex items-center gap-2 pt-1 border-t border-gray-200">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 border-2 border-blue-800 bg-white"></div>
                <div className="w-4 h-0.5 bg-blue-800"></div>
                <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-blue-800"></div>
              </div>
              <span className="text-gray-700">Relationship (1:N)</span>
            </div>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
}
