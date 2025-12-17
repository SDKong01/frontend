import { useState, useEffect } from "react";
import { useToast } from "@/hooks";
import {  DataQueryProvider } from "@/contexts/queryDataSenna";
import LoadingCircle from "@/components/ui/LoadingCircle";
import QueryColumn from "./QueryColumn";
import TableProvider from "./TableProvider";
import SaveDatasetDialog from "../dialogs/SaveDatasetDialog";
import { QueryParams } from "@/types/monza/query";

import { useMLFlowContext } from '@/contexts/mlFlow/store';
import { fetchTableColumns } from "@/services/monza/databaseTablesServices";
import { createSubset, fetchSubsetData } from "@/services/monza/subsets";
import useSubset from "../hooks/useSubset";
import { v4 as uuidv4 } from 'uuid';



const TransformData = () => {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    const { toast } = useToast();
    const { state, updateMLFlow, setTemporaryNextCallback, nextButtonHandler } = useMLFlowContext();
    const { extraParams } = state;


    const [isOpenSaveDatset, setIsOpenSaveDataset] = useState(false);
    const [formLoading, setFormLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(false);
    const [groupbyOptions, setGroupbyOptions] = useState<string[]>([]);
    const [filterOptions, setFilterOptions] = useState<string[]>([]);
    const [sliceOptions, setSliceOptions] = useState<string[]>([]);
    const [factOptions, setFactOptions] = useState<string[]>([]);
    const [tableData, setTableData] = useState<any>([]);
    const [queryParams, setQueryParams] = useState<QueryParams>({
        schema: DEFAULT_SCHEMA,
        filters: []
    });
    const [rawDatasetName, setRawDatasetName] = useState("");
    const { targetColumns, dateColumn } = useSubset({ data: tableData });
    const date = new Date();

    useEffect(() => {
        setTemporaryNextCallback(() => {
            setIsOpenSaveDataset(true);
        });
    }, [setTemporaryNextCallback]);

    useEffect(() => {
        if (extraParams?.queryParams) {
            setQueryParams(extraParams.queryParams);
        }
    }, [extraParams])

    

    useEffect(() => {
        setFormLoading(true);
        fetchTableColumns(DEFAULT_SCHEMA, extraParams?.rawDatasetId).then((res) => {
            const mainDatasetName = extraParams?.rawDatasetId;
            const tableName = extraParams?.rawDatasetId

            const stringColumns = res.columns
                .filter(col => String(col.data_type ?? '').toLowerCase() === 'string')
                .map(col => col.column_name);

            const numberColumns = res.columns
                .filter(col => {
                    const dt = String(col.data_type ?? '').toLowerCase();
                    return ['integer', 'int', 'float', 'double', 'number'].includes(dt)
                        || dt.startsWith('int')
                        || dt.startsWith('integer')
                        || dt.startsWith('float');
                }).filter(col => !col.column_name.startsWith('calendar_'))
                .map(col => col.column_name);

            setGroupbyOptions(stringColumns);
            setFilterOptions(stringColumns);
            setSliceOptions(stringColumns);
            setFactOptions(numberColumns);
            setQueryParams((prev) => ({
                ...prev,
                table: tableName,
            }));
            setRawDatasetName(mainDatasetName);
            // if (!dataset_previously_created && !dataset_name) {
            //     dispatch(saveStepData({ dataset_name: `${mainDatasetName}_${date.toLocaleString()}` }));
            // }
            setFormLoading(false);
        }
        ).catch((err) => {
            console.log(err);
            toast({
                title: "Error",
                type: "error"
            });
            setFormLoading(false);
        });
    }, []);

    useEffect(() => {
        // TODO: we need to verify if the datasated was previouly created
        // if (dataset_previously_created && dataset_description) {
        //     return
        // }
        let description = `Dataset created from ${rawDatasetName} on ${date.toLocaleString()}`;

        const filters_fields = [...new Set(queryParams.filters.map((filter) => filter.field))];
        if (filters_fields.length > 0) {
            description = description.concat(` filtered by ${filters_fields.join(", ")}`);
        }
        if (queryParams.pivot) {
            const pivot_fields = queryParams.pivot.map((pivot) => pivot.pivot);
            description = description.concat(` and sliced by ${pivot_fields.join(", ")}`);
        }
        updateMLFlow({
            ...state.mlFlow,
            description: description
        });
    }, [queryParams, rawDatasetName])

    const onSaveDataset = async (dname: string, ddescription: string) => {
        let view_name = "";

        if (queryParams.filters.length > 0 || queryParams.pivot) {
            await createSubset(
                dname,
                queryParams as Record<string, any>,
                ddescription,
            ).then(async (res) => {
                view_name = res.physical_name;
                await fetchSubsetData(DEFAULT_SCHEMA, res.physical_name).then((subsetRes) => {
                    setTableData(subsetRes);
                });
            }).then(() => {
                updateMLFlow({
                    id: uuidv4(),
                    dataset_source: {
                        "type": "clickhouse_view",
                        "schema": DEFAULT_SCHEMA,
                        "view_name": view_name
                    },
                    analysis_type: "time_series",
                    analysis_sub_type: targetColumns.length > 1 ? "multi-series" : "single-series",
                    name: `MLFlow for ${dname} ${new Date().toLocaleDateString()}`,
                    description: `MLFlow created for subset ${dname}`,
                    created_at: "",
                    updated_at: "",
                    computed: {},
                    parameters: {
                        date_column: dateColumn,
                        target_column: targetColumns,
                        forecast_window: 6
                    }
                }
                );
                nextButtonHandler();
            }
            );
        }

        setIsOpenSaveDataset(false);
    };


    const onCloseSaveDataset = () => {
        setIsOpenSaveDataset(false);
    };

    return (
        <DataQueryProvider>
            <div>
                <h2 className='w-4/5 text-xl text-slate-900 font-nunito font-semibold max-w-3xl mb-8'>
                    Transform Data
                </h2>
                <h6 className='w-4/5 text-lg text-slate-400 font-nunito font-semibold max-w-3xl mb-8'>
                    Configure AI engine. The engine does not support files with semistructured or non-structured data.
                </h6>
                {formLoading ? (
                    <div className="wrapper">
                        <LoadingCircle color="#4ade80" />
                        <p className="text-center mt-1 text-color-primary font-semibold font-nunito">Loading Data</p>
                    </div>
                ) : (
                    <>
                        <SaveDatasetDialog
                            isOpen={isOpenSaveDatset}
                            onClose={onCloseSaveDataset}
                            onSave={onSaveDataset}
                        />
                        <div>
                            <QueryColumn
                                initialGroupOption={groupbyOptions}
                                initialSliceOptions={sliceOptions}
                                initialFilterOptions={filterOptions}
                                initialColumnFactOptions={factOptions}
                                queryParams={queryParams}
                                setQueryParams={setQueryParams}
                            />
                        </div>
                        {loadingData ? (
                            <div className="wrapper">
                                <LoadingCircle color="#4ade80" />
                                <p className="text-center mt-1 text-color-primary font-semibold font-nunito">Loading Data</p>
                            </div>
                        ) : (
                            <div className="mt-10">
                                <TableProvider
                                    setLoadingData={setLoadingData}
                                    queryParams={queryParams}
                                />
                            </div>)
                        }
                    </>
                )
                }
            </div>
        </DataQueryProvider>
    )
}

export default TransformData;
