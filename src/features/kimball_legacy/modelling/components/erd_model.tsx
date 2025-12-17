import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
    Edge,
    applyEdgeChanges,
    useEdgesState,
    addEdge,
    type OnEdgesChange,
    type OnConnect
} from "@xyflow/react";

import { usePipelineContext } from "@/contexts/dataPipeline";
import LoadingCircle from "@/components/ui/LoadingCircle";
import { updatePipelineService } from "@/services/kimball_legacy/pipeline";
import ERDDiagram from "@/components/composed/kimball_legacy/erdDiagram";
import '@xyflow/react/dist/style.css'
import useERDDiagram from "../hooks/useERDDiagram";
import { ColumnTest, TypeOfTest, DataModel, ModelColumn } from "@/types/dataModel";
import { fetchDataModels } from "@/services/kimball_legacy/dataModels";

export function ERModel() {
    const { state, updatePipeline } = usePipelineContext();
    const { pipeline } = state;
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [existingDimDataModels, setExistingDimDataModels] = useState<DataModel[]>([]);

    const allDataModels = useMemo(() => {
        const pipelineModels = pipeline?.data_models || []
        return [...pipelineModels, ...existingDimDataModels];
    }, [pipeline?.data_models, existingDimDataModels]);

    const { nodes, edges } = useERDDiagram(pipeline?.data_models || [], existingDimDataModels);
    const [currentEdges, setEdges] = useEdgesState(edges);

    const debounceTimer = useRef<NodeJS.Timeout | undefined>(undefined);
    const isUpdatingFromAPI = useRef<boolean>(false);
    const isFirstLoad = useRef<boolean>(true);

    useEffect(() => {
        const loadDimModels = async () => {
            try {
                const models = await fetchDataModels();
                // const dimModels = models.filter(model => model.model_type === "dim");
                setExistingDimDataModels(models);
            } catch (error) {
                console.error("❌ Error fetching data models:", error);
            }
        };

        loadDimModels();
    }, [fetchDataModels]);

    const onEdgesChange: OnEdgesChange = useCallback(
        (changes) => {
            setEdges((eds) => applyEdgeChanges(changes, eds));
        },
        [setEdges]
    );

    const onConnect: OnConnect = useCallback(
        (connection) => setEdges((eds) => addEdge(connection, eds)),
        [setEdges]
    );

    const removeRelationshipTests = useCallback((tests: ColumnTest[]): ColumnTest[] => {
        return tests.filter(test => test.test_type !== "relationship" as TypeOfTest);
    }, []);

    const findEdgesForModel = useCallback((model: DataModel, edges: Edge[]): Edge[] => {
        return edges.filter(edge =>
            edge.source === model.name || edge.target === model.name
        );
    }, []);

    const findNode = useCallback((name: string): DataModel => {
        const foundNode = allDataModels.find(node => node.name === name);
        if (!foundNode) {
            throw new Error(`DataModel name "${name}" not found.`);
        }
        return foundNode;
    }, [allDataModels]);

    const cleanPrefix = (str: string, prefix: string): string => {
        return str
        if (str.startsWith(prefix)) {
            return str.slice(prefix.length);
        }
        return str;
    }

    const createRelationshipTestFromEdge = useCallback((
        edge: Edge,
        currentModel: DataModel
    ): ColumnTest => {
        const isSource = edge.source === currentModel.name;
        const targetModelName = isSource ? edge.target : edge.source;
        const targetColumn = isSource ? edge.targetHandle : edge.sourceHandle;

        const targetNode = findNode(targetModelName);
        return {
            test_type: "relationship" as TypeOfTest,
            params: {
                to: cleanPrefix(targetNode.name, "dim_"),
                field: targetColumn
            }
        };
        
    }, [findNode]);

    const isValidRelationship = useCallback((
        edge: Edge,
        currentModel: DataModel,
        allModels: DataModel[],
        column: ModelColumn
    ): boolean => {
        const sourceModel = findNode(edge.source);
        const targetModel = findNode(edge.target);

        if (column.name !== edge.sourceHandle && column.name !== edge.targetHandle) {
            return false;
        }

        if (!sourceModel || !targetModel) return false;

        const currentIsFact = currentModel.model_type === "fact";
        const sourceIsDim = sourceModel.model_type === "dim";
        const targetIsDim = targetModel.model_type === "dim";

        return (sourceIsDim && targetIsDim) || currentIsFact;
    }, [findNode]);

    const hasExistingRelationship = useCallback((
        existingTests: ColumnTest[],
        newTest: ColumnTest
    ): boolean => {
        return existingTests.some(test => 
            test.test_type === "relationship" &&
            test.params?.to === newTest.params?.to &&
            test.params?.field === newTest.params?.field
        );
    }, []);

    const processColumnRelationships = useCallback((
        column: ModelColumn,
        model: DataModel,
        edges: Edge[],
        allModels: DataModel[],
        processedEdges: Set<string>
    ) => {
        const nonRelationshipTests = removeRelationshipTests(column.tests);
        const modelEdges = findEdgesForModel(model, edges);

        const newRelationshipTests: ColumnTest[] = [];

        for (const edge of modelEdges) {
            if (processedEdges.has(edge.id)) {
                continue;
            }

            if (isValidRelationship(edge, model, allModels, column)) {
                const relationshipTest = createRelationshipTestFromEdge(edge, model);
                
                if (!hasExistingRelationship([...nonRelationshipTests, ...newRelationshipTests], relationshipTest)) {
                    newRelationshipTests.push(relationshipTest);
                }

                processedEdges.add(edge.id);
            }
        }

        return {
            ...column,
            tests: [...nonRelationshipTests, ...newRelationshipTests]
        };
    }, [removeRelationshipTests, findEdgesForModel, isValidRelationship, createRelationshipTestFromEdge, hasExistingRelationship]);

    const removeAllRelationshipsFromModel = useCallback((model: DataModel): DataModel => {
        const updatedColumns = model.columns.map((column) => {
            const hasRelationshipTests = column.tests.some(test => test.test_type === "relationship");
            if (!hasRelationshipTests) return column;

            return {
                ...column,
                tests: removeRelationshipTests(column.tests)
            };
        });

        return { ...model, columns: updatedColumns };
    }, [removeRelationshipTests]);

    const updateModelRelationships = useCallback((
        model: DataModel,
        edges: Edge[],
        allModels: DataModel[],
        processedEdges: Set<string>
    ): DataModel => {
        const updatedColumns = model.columns.map((column) =>
            processColumnRelationships(column, model, edges, allModels, processedEdges)
        );

        return { ...model, columns: updatedColumns };
    }, [processColumnRelationships]);

    const processModelsWithEdges = useCallback((
        models: DataModel[],
        edges: Edge[]
    ): DataModel[] => {
        if (edges.length === 0) {
            return models.map(removeAllRelationshipsFromModel);
        }

        const processedEdges = new Set<string>();

        return models.map(model =>
            updateModelRelationships(model, edges, models, processedEdges)
        );
    }, [removeAllRelationshipsFromModel, updateModelRelationships]);

    const updateAndFetchData = useCallback(async () => {
        if (!pipeline?.id) return;

        isUpdatingFromAPI.current = true;
        setIsLoading(true);

        try {
            const fetchedPipeline = await updatePipelineService(pipeline.id, {
                data_models: pipeline.data_models,
            });
            updatePipeline(fetchedPipeline);
        } catch (error) {
            console.error('❌ Error updating pipeline:', error);
        } finally {
            setIsLoading(false);
            setTimeout(() => {
                isUpdatingFromAPI.current = false;
            }, 100);
        }
    }, [pipeline?.id, pipeline?.data_models, updatePipeline]);

    useEffect(() => {
        const currentModels = pipeline?.data_models || [];
        const updatedModels = processModelsWithEdges(currentModels, currentEdges);
        const hasChanges = JSON.stringify(updatedModels) !== JSON.stringify(currentModels);

        if (hasChanges) {
            const updatedPipeline = {
                ...pipeline,
                data_models: updatedModels
            };
            updatePipeline(updatedPipeline);
        }
    }, [currentEdges, pipeline, updatePipeline, processModelsWithEdges]);

    useEffect(() => {
        if (isFirstLoad.current) {
            isFirstLoad.current = false;
            return;
        }

        if (isUpdatingFromAPI.current) {
            return;
        }

        if (debounceTimer.current) {
            clearTimeout(debounceTimer.current);
        }

        if (!pipeline?.id) return;

        debounceTimer.current = setTimeout(() => {
            updateAndFetchData();
        }, 10);

        return () => {
            if (debounceTimer.current) {
                clearTimeout(debounceTimer.current);
            }
        };
    }, [pipeline?.data_models, pipeline?.id, updateAndFetchData]);

    return (
        <>
            {isLoading ? (
                <div className="flex flex-col mt-10 justify-center items-center h-full">
                    <LoadingCircle color="#4ade80" />
                    <p className="mt-2 font-semibold text-4xl font-nunito">Creating model. Please wait...</p>
                </div>
            ) : (
                <div className="h-[800px] w-[100%] p-0">
                    {(nodes?.length ?? 0) > 0 && (
                        <ERDDiagram
                            nodes={nodes ?? []}
                            edges={currentEdges ?? []}
                            onEdgesChange={onEdgesChange}
                            onConnect={onConnect}
                        />
                    )}
                </div>
            )}

        </>
    );
}
