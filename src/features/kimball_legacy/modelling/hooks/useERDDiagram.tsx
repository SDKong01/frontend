import { useMemo } from "react";
import { nodeProps } from "@/components/composed/kimball_legacy/erdDiagram";
import { Edge } from "@xyflow/react";
import { DataModel } from "@/types/dataModel";

export default function useERDDiagram(dataModels: DataModel[], existingDimDataModels: DataModel[]): { nodes: nodeProps[]; edges: Edge[] } {
    console.log("useERDDiagram - dataModels:", dataModels);
    const erdData = useMemo(() => {
        const nodes: nodeProps[] = [];
        const edges: Edge[] = [];

        // Generate nodes from data models
        dataModels.forEach((dbtModel, index) => {
            const baseX = index * 300;
            let baseY = 100; // default position

            // Set Y position based on model type
            switch (dbtModel.model_type) {
                case "fact":
                    baseY = -200;
                    break;
                case "dim":
                    baseY = 200;
                    break;
                case "subset":
                    baseY = 0;
                    break;
                case "ktable":
                    baseY = 100;
                    break;
                default:
                    baseY = 100;
            }

            const newNode: nodeProps = {
                id: dbtModel.name,
                position: { x: baseX, y: baseY },
                type: "databaseSchema",
                data: {
                    // data: {
                        type: dbtModel.model_type,
                        label: dbtModel.beauty_name || dbtModel.name,
                        schema: dbtModel.columns.map(col => ({
                            title: col.name,
                            type: col.data_type,
                        })),
                    // }
                },
            };

            nodes.push(newNode);
        });

        existingDimDataModels.forEach((dbtModel, index) => {
            const baseX = index + 1 * 1000;
            let baseY = 100; // default position

            // Set Y position based on model type
            switch (dbtModel.model_type) {
                case "dim":
                    baseY = 200;
                    break;
                default:
                    baseY = 100;
            }

            const newNode: nodeProps = {
                id: dbtModel.name,
                position: { x: baseX, y: baseY },
                type: "databaseSchema",
                data: {
                    // data: {
                        type: dbtModel.model_type,
                        label: dbtModel.beauty_name || dbtModel.name,
                        schema: dbtModel.columns.map(col => ({
                            title: col.name,
                            type: col.data_type,
                        })),
                    // }
                },
            };

            nodes.push(newNode);
        });

        // Generate edges from relationships in column tests
        dataModels.forEach((sourceDbtModel, sourceIdx) => {
            const sourceNodeId = sourceDbtModel.name;

            sourceDbtModel.columns.forEach(column => {
                column.tests.forEach(test => {
                    if (test.test_type === "relationship") {
                        const targetModelName = test.params.to as string;
                        const targetField = test.params.field as string;

                        // Find the target model
                        const targetModel = dataModels.find(model => model.name === targetModelName);

                        if (targetModel) {
                            const targetNodeId = targetModel.name;
                            const edgeId = `rel_${sourceNodeId}_${targetNodeId}_${column.name}`;

                            // Check if edge already exists
                            const edgeExists = edges.some(edge => edge.id === edgeId);

                            if (!edgeExists) {
                                const newEdge: Edge = {
                                    id: edgeId,
                                    source: sourceNodeId,
                                    target: targetNodeId,
                                    sourceHandle: column.name,
                                    targetHandle: targetField,
                                };

                                edges.push(newEdge);
                            }
                        }
                    }
                });
            });
        });
        console.log("edges:", edges);
        return { nodes, edges };
    }, [dataModels, existingDimDataModels]);

    return erdData;
}