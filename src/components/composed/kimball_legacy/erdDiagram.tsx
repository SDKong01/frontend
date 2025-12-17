import {
  Background,
  Edge,
  ReactFlow,
  type OnEdgesChange,
  type OnConnect
} from "@xyflow/react";
import DatabaseSchemaDemo, { DatabaseSchemaNodeData } from "@/components/ui/erdNode";


const nodeTypes = {
  databaseSchema: DatabaseSchemaDemo,
};

export interface nodeProps extends DatabaseSchemaNodeData {
  id: string;
  position: { x: number; y: number };
  type: string;
}

const defaultNodes = [
  {
    id: "1",
    position: { x: 0, y: 0 },
    type: "databaseSchema",
    data: {
      label: "Products",
      schema: [
        { title: "id", type: "uuid" },
        { title: "name", type: "varchar" },
        { title: "description", type: "varchar" },
        { title: "warehouse_id", type: "uuid" },
        { title: "supplier_id", type: "uuid" },
        { title: "price", type: "money" },
        { title: "quantity", type: "int4" },
      ],
    },
  }
];

const defaultEdges: Edge[] = [
  {
    id: "products-warehouses",
    source: "1",
    target: "2",
    sourceHandle: "warehouse_id",
    targetHandle: "id",
  }
];

export interface iERDProps {
  nodes?: nodeProps[];
  edges?: Edge[];
  onEdgesChange?: OnEdgesChange;
  onConnect?: OnConnect;
}

export default function ERDDiagram({ nodes = [], edges = [], onEdgesChange, onConnect }: iERDProps) {

  return (
    <div className="h-[800px] w-[100%] bg-white p-4">
      <ReactFlow
        defaultNodes={nodes}
        defaultEdges={edges}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView={true}
      >
        <Background />
      </ReactFlow>
    </div>
  );
}