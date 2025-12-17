import { useState, useMemo, useEffect, JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal } from "react";
import { AgGridReact } from "ag-grid-react";
import { type ColDef } from "ag-grid-community";
import { usePipelineContext } from "@/contexts/dataPipeline";
import TransformDialog from "../dialogs/transformDialog";
import makeBeautyColumns from "../hooks/makeBeautyColumns";
import { updatePipelineService } from "@/services/kimball_legacy/pipeline";
import NewColumnDialog from "../dialogs/createColumnDialog";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

import { CirclePlus, BetweenHorizonalEnd, PenToolIcon, Sparkles, Boxes, SquareFunction } from "lucide-react";

interface TabData {
    name: string;
    value: number;
}

interface iTransformProps {
    schema_id: string;
}

interface iSchema {
    id: string;
    columns: any[];
}

interface iPreview {
    id: string;
    data: any[];
}

export const Transform: React.FC<iTransformProps> = (
    { schema_id }
) => {
    const { state, updatePipeline } = usePipelineContext();
    const { pipeline } = state;
    const maxStepId = useMemo(() => {
        return pipeline.steps.reduce<number>((max, step) => Math.max(max, (step as { id?: number }).id ?? 0), 0);
    }, [pipeline.steps]);

    const [currentSchema, setCurrentSchema] = useState<Record<string, any>>({});
    const [currentPreview, setCurrentPreview] = useState<Record<string, any>>({});
    const [currentTopSchema, setCurrentTopSchema] = useState<iSchema>();
    const [currentTopPreview, setCurrentTopPreview] = useState<iPreview>();

    const transformations = useMemo(() => {
        const transf = pipeline?.steps?.map((step: Record<string, any>) => {
            if (typeof step.type === "string" && step.type.startsWith("discovery:") && step.params?.schema_id === schema_id) {
                return {
                    beauty_type: (step.type as string).replace("discovery:", "").replaceAll("_", " ").replace(/^./, (c: string) => c.toUpperCase()),
                    type: step.type,
                    content: step.beauty_changes || [],
                    id: step.id,
                    params: step.params || {}
                };
            }
            return undefined;
        });
        return (transf?.filter((t) => t !== undefined).map((t: Record<string, any>) => ({
            beauty_type: t?.beauty_type || "",
            type: t?.type || "",
            beauty_changes: t?.content || [],
            id: t?.id || "",
            params: t?.params || {}
        })) as any[]) || [];
    }, [pipeline, schema_id]);


    const parse_columns = (item: Record<string, any>): ColDef[] => {
        return Object.keys(item).map((key) => ({
            headerName: key,
            field: key,
            headerClass: "ag-grid-slate bg-slate-50 text-slate-800 font-semibold",
        }));
    };

    useEffect(() => {
        const artifactSchema = pipeline.current_schemas?.find((schema: { id: string; }) => schema.id === schema_id);
        const artifactPreview = pipeline.current_previews?.find((preview: { id: string; }) => preview.id === schema_id);
        if (artifactSchema) {
            setCurrentTopSchema(artifactSchema);
            setCurrentSchema({ schema_id: artifactSchema.id, schema: artifactSchema.columns });
        }

        if (artifactPreview) {
            setCurrentTopPreview(artifactPreview);
            setCurrentPreview({ schema_id: artifactPreview.id, colDefs: parse_columns(artifactPreview.data[0]), rows: artifactPreview.data });
        }

    }, [pipeline, schema_id]);

    const dataTypesMap = {
        "datetime": "Date",
        "float": "Decimal",
        "integer": "Integer",
        "text": "String"
    };

    const [tabValue, setTabValue] = useState<number>(0);
    const [showDialog, setShowDialog] = useState(false);
    const [isOpenNewColumnDialog, setIsOpenNewColumnDialog] = useState(false);
    const [selectedColumn, setSelectedColumn] = useState<IData | null>(null);

    const tabsData: TabData[] = [
        {
            "name": "schema",
            "value": 0
        },
        {
            "name": "preview",
            "value": 1
        }
    ];

    interface IData {
        column_name: string;
        data_type: string;
        nulls_percent: number;
        if_nulls: string;
        is_measure: boolean;
        unique_values?: string[];
    }

    const transformButton = (data: any) => {
        return (<button
            className="flex items-center font-bold align-middle bg-blue-500 text-white rounded hover px-3 mt-1"
            onClick={() => {
                setSelectedColumn(data.data);
                setShowDialog(true);
            }}>
            <p>Manage column</p>
        </button>);
    }

    const handleRemoveColumn = (column_name: string) => {
        const maxStepId = pipeline.steps.reduce<number>((max, step) => Math.max(max, (step as { id?: number }).id ?? 0), 0);
        const newId = maxStepId + 1;
        const stepTransformation = {
            id: newId,
            type: "discovery:remove_column",
            params: {
                schema_id: currentTopSchema?.id,
                column_name: column_name,
            }
        };
        updatePipelineService(pipeline.id, {
            steps: [stepTransformation,]
        }).then((updatedPipeline) => {
            updatePipeline(updatedPipeline);
            return;
        });
        return;
    }

    const removeButton = (data: any) => {
        return (<button
            className="flex items-center font-bold align-middle bg-rose-600 text-white rounded hover px-3 mt-1"
            onClick={() => {
                handleRemoveColumn(data.data.column_name);
            }}>
            <p>Remove</p>
        </button>);
    }


    const colDefs: ColDef[] = [
        {
            headerName: 'Column Name',
            field: 'column_name',
            headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold',
            editable: false,
        },
        {
            headerName: 'Data Type',
            field: 'data_type',
            headerClass: 'bg-green-50 text-blue-900 font-semibold ag-grid-slate',
            cellEditor: 'agSelectCellEditor',
            valueFormatter: (params) => {
                const value = params.value as keyof typeof dataTypesMap;
                return dataTypesMap[value] || params.value;
            },
            editable: false,

        },
        {
            headerName: 'Nulls Percentage',
            field: 'nulls_percent',
            headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold',
        },
        {
            headerName: 'Null Options',
            field: 'if_nulls',
            headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold',
            editable: false,
        },
        {
            headerName: 'Measure',
            field: 'is_measure',
            headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold',
            editable: false,
        },
        {
            headerName: 'Primary Key',
            field: 'is_pk',
            headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold',
            editable: false,
        },        
        {
            colId: 'transform',
            headerName: '',
            cellRenderer: transformButton,
        },
        {
            colId: 'remove',
            headerName: '',
            cellRenderer: removeButton
        }
    ];

    const handleClickBeauty = () => {
        if (!currentTopSchema || !currentTopPreview) return;
        const maxStepId = pipeline.steps.reduce<number>((max, step) => Math.max(max, (step as { id?: number }).id ?? 0), 0);
        const result = makeBeautyColumns({ schema: currentTopSchema, preview: currentTopPreview, last_step: maxStepId + 1 });
        if (!result) return;

        updatePipelineService(pipeline.id, {
            steps: result.transformationSteps
        }).then((updatedPipeline) => {
            updatePipeline(updatedPipeline);
            return;
        });
    }

    const handleRemoveTransform = (transformObj: Record<string, any>) => {
        const _schema_id = transformObj.type === "discovery:add_auxiliar_table" ? transformObj.params.table_name : currentTopSchema?.id;
        const stepTransformation = {
            id: pipeline.steps.length + 1,
            type: "discovery:undo_change",
            params: {
                schema_id: _schema_id,
                step_to_undo: transformObj
            }
        }

        updatePipelineService(pipeline.id, {
            steps: [stepTransformation,]
        }).then((updatedPipeline) => {
            updatePipeline(updatedPipeline);
            return;
        });
        return;
    }

    const handleCloseTransformDialog = (stepTransformation: Record<string, any> | null) => {
        setShowDialog(false);
        if (stepTransformation === null || !stepTransformation) return;
        updatePipelineService(pipeline.id, {
            steps: [stepTransformation,]
        }).then((updatedPipeline) => {
            updatePipeline(updatedPipeline);
            return;
        });
        return;
    }

    const handleCloseNewColumnDialog = (new_column_name: string, fixed_value: string) => {
        setIsOpenNewColumnDialog(false);
        if (!new_column_name || !fixed_value) return;
        const maxStepId = pipeline.steps.reduce<number>((max, step) => Math.max(max, (step as { id?: number }).id ?? 0), 0);
        const newId = maxStepId + 1;
        const stepTransformation = {
            id: newId,
            type: "discovery:add_new_column",
            params: {
                schema_id: currentTopSchema?.id,
                fixed_value: fixed_value,
                new_column_definition: {
                    column_name: new_column_name,
                    data_type: "string",
                    nulls_percent: 0,
                    if_nulls: "Ignore",
                    is_measure: false,
                    can_be_measure: false,
                    extra_format: "",
                    is_pk: false
                }
            }
        }
        updatePipelineService(pipeline.id, {
            steps: [stepTransformation,]
        }).then((updatedPipeline) => {
            updatePipeline(updatedPipeline);
            return;
        });
    }

    return (
        <div className="">
            {showDialog && (
                <TransformDialog
                    isOpen={showDialog}
                    onClose={handleCloseTransformDialog}
                    maxStepId={maxStepId}
                    columnMetadata={selectedColumn}
                    tableData={currentPreview?.rows || []}
                    tableSchema={currentSchema?.schema || []}
                    currentTopSchema={currentTopSchema}
                    selectedColumn={selectedColumn}
                    currentPreviewRows={currentPreview?.rows || []}
                />
            )}
            {isOpenNewColumnDialog && (
                <NewColumnDialog
                    isOpen={isOpenNewColumnDialog}
                    onClose={(new_column_name, fixed_value) => {
                        handleCloseNewColumnDialog(new_column_name, fixed_value);
                    }}
                />
            )
            }
            <div className="grid grid-cols-7 gap-4">
                <div className="col-span-5">
                    <h3 className="text-lg font-semibold mb-4">{schema_id}</h3>
                    <div className="w-full h-fit border-b border-gray-200">
                        <div className="flex justify-start lg:justify-center md:justify-center sm:justify-start gap-4 lg:pr-52 sm:pr-0">
                            {tabsData.map((tab) => (
                                <button
                                    key={tab.name}
                                    className={`px-4 py-2 transition-all duration-300 ${tab.value === tabValue
                                        ? "bg-black font-bold text-white rounded-t px-3 py-1.5 text-sm"
                                        : "text-slate-400 text-sm font-semibold px-3 py-2 rounded-t capitalize"
                                        }`}
                                    onClick={() => setTabValue(tab.value)}
                                >
                                    {tab.name.charAt(0).toUpperCase() + tab.name.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className={`${tabValue === 0 ? "block" : "hidden"}`}>
                        <div className="grid grid-cols-6 gap-2 mt-5">
                            <div
                                className="flex flex-col items-center bg-white rounded-md p-3 shadow-md hover:bg-slate-100 cursor-pointer text-blue-500 transition-transform duration-200 hover:-translate-y-1"
                                onClick={() => setIsOpenNewColumnDialog(true)}
                            >
                                <CirclePlus className=" " /> <span className="">Add new column</span>
                            </div>
                            <div
                                className="flex flex-col items-center align-middle justify-center bg-white rounded-md p-3 shadow-md hover:bg-slate-100 cursor-pointer text-blue-500 transition-transform duration-200 hover:-translate-y-1"
                                onClick={handleClickBeauty}
                            >
                                <Sparkles className="" /> <span className="justify-center">Column enhancement</span>
                            </div>
                            <div className="flex flex-col items-center bg-white rounded-md p-3 shadow-md cursor-pointer text-gray-400 group relative">
                                <span className="font-nunito absolute left-1/2 bottom-full transform -translate-x-1/2 mb-2 w-max px-2 py-1 bg-yellow-50 text-gray-600 text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap font-semibold z-10">
                                    Coming soon...
                                </span>
                                <PenToolIcon className="" />
                                <span className="">Replace values</span>
                            </div>
                            <div className="flex flex-col items-center bg-white rounded-md p-3 shadow-md cursor-pointer text-gray-400 group relative">
                                <span className="font-nunito absolute left-1/2 bottom-full transform -translate-x-1/2 mb-2 w-max px-2 py-1 bg-yellow-50 text-gray-600 text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap font-semibold z-10">
                                    Coming soon...
                                </span>
                                <Boxes className="" />
                                <span className="">Group data</span>
                            </div>
                            <div className="flex flex-col items-center bg-white rounded-md p-3 shadow-md cursor-pointer text-gray-400 group relative" >
                                <span className="font-nunito absolute left-1/2 bottom-full transform -translate-x-1/2 mb-2 w-max px-2 py-1 bg-yellow-50 text-gray-600 text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap font-semibold z-10">
                                    Coming soon...
                                </span>
                                <BetweenHorizonalEnd className="" />
                                <span className="">Split data</span>
                            </div>
                            <div className="flex flex-col items-center bg-white rounded-md p-3 shadow-md cursor-pointer text-gray-400 group relative">
                                <span className="font-nunito absolute left-1/2 bottom-full transform -translate-x-1/2 mb-2 w-max px-2 py-1 bg-yellow-50 text-gray-600 text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap font-semibold z-10">
                                    Coming soon...
                                </span>
                                <SquareFunction className="" />
                                <span className="">Apply function</span>
                            </div>
                        </div>
                        <div className="ag-theme-quartz h-[500px] mt-5">
                            <AgGridReact
                                theme="legacy"
                                rowData={currentSchema?.schema || []}
                                columnDefs={colDefs}
                                rowHeight={50}
                                defaultColDef={{
                                    flex: 1,
                                    minWidth: 150,
                                    editable: true,
                                    resizable: true,
                                }}
                            />
                        </div>
                    </div>
                    <div className={`${tabValue === 1 ? "block" : "hidden"}`}>
                        <div className="ag-theme-quartz h-[500px] mt-5">
                            <AgGridReact
                                theme="legacy"
                                rowData={currentPreview?.rows || []}
                                columnDefs={currentPreview?.colDefs || []}

                                defaultColDef={{
                                    flex: 1,
                                    minWidth: 150,
                                    editable: true,
                                    resizable: true,
                                }}
                            />
                        </div>
                    </div>

                </div>
                <div className="col-span-2">
                    <h3 className="font-semibold">Transformations</h3>
                    <ul className="p-5 py-2 w-full">
                        {transformations.length > 0 ? (
                            transformations.map((transformation: Record<string, any>, index: Key | null | undefined) => (
                                <li key={index} className="text-slate-600 bg-white rounded-lg p-3 shadow-md mb-2">
                                    <div className="grid grid-cols-5 gap-2 items-center">
                                        <div className="font-bold col-span-4">{transformation.beauty_type}</div>
                                        <div>
                                            <button
                                                className={`p-3 rounded-md text-sm text-white bg-rose-700 hover:underline ${index === transformations.length - 1 ? "" : "cursor-not-allowed opacity-50"}`}
                                                onClick={() => handleRemoveTransform(transformation)}
                                                disabled={index !== transformations.length - 1}
                                            >
                                                Revert</button>
                                        </div>
                                    </div>


                                    {transformation.beauty_changes.map((t: string | number | bigint | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | null | undefined, idx: Key | null | undefined) => (
                                        <div key={idx} className="text-sm text-slate-500">- {t}</div>
                                    ))}

                                </li>
                            ))
                        ) : (
                            <li className="text-slate-400">No transformations yet.</li>
                        )}
                    </ul>
                </div>
            </div>

        </div>
    );
};
