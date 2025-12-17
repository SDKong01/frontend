import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LoadingCircle from "@/components/ui/LoadingCircle";
import { useDataQuery } from "@/contexts/queryDataSenna";
import dynamic from "next/dynamic";
import { getDatasetStats } from "@/services/monza/query";
import { QueryParams } from "@/types/monza/query";
import type { ColDef, ValueFormatterParams } from "ag-grid-community";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

// Registrar módulos de AG Grid
ModuleRegistry.registerModules([AllCommunityModule]);

const AgGridReact = dynamic(() => import("ag-grid-react").then((mod) => mod.AgGridReact), { ssr: false });

interface StatsData {
    target: string;
    min: number;
    max: number;
    mean: number;
    stddev: number;
    unique: number;
    missing: number;
}

const StatsColumnDef: ColDef[] = [
    { field: "target", headerName: "Target", sortable: true, filter: true },
    {
        field: "min",
        headerName: "Min",
        sortable: true,
        filter: false,
        valueFormatter: (params: ValueFormatterParams) => params.value?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    {
        field: "max",
        headerName: "Max",
        sortable: true,
        filter: false,
        valueFormatter: (params: ValueFormatterParams) => params.value?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    {
        field: "mean",
        headerName: "Mean",
        sortable: true,
        filter: false,
        valueFormatter: (params: ValueFormatterParams) => params.value?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    {
        field: "stddev",
        headerName: "Std Dev",
        sortable: true,
        filter: false,
        valueFormatter: (params: ValueFormatterParams) => params.value?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    { field: "unique", headerName: "Unique Values", sortable: true, filter: false },
    { field: "missing", headerName: "Missing Values", sortable: true, filter: false },
];

interface TableProviderProps {
    setLoadingData?: (loading: boolean) => void;
    queryParams: QueryParams;
}

const TableProvider = ({
    setLoadingData,
    queryParams,
}: TableProviderProps) => {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    const { dataQueryState } = useDataQuery();
    const { columnsDef } = dataQueryState;

    const [datasetData] = useState<any[]>([]);
    const [datasetStatsData, setDatasetStatsData] = useState<StatsData[]>([]);
    const [tableLoading, setTableLoading] = useState(false);

    const [activeTab, setActiveTab] = useState("0");

    const fetchDatasetStats = async (params: QueryParams) => {
        try {
            const res = await getDatasetStats(DEFAULT_SCHEMA, params);
            // dataDispatch(updateDatasetStats(res.result));
            console.log("Fetched dataset stats:", res);
            setDatasetStatsData(res as any);
            setTableLoading(false);
        } catch (error) {
            console.error("Error fetching dataset stats:", error);
        }
    };

    useEffect(() => {
        if (!queryParams.group_by || queryParams.pivot?.length === 0) {
            return;
        }
        setLoadingData?.(true);
        setTableLoading(true);

        fetchDatasetStats(queryParams);

        setLoadingData?.(false);
        

        return () => {};
    }, [queryParams]);

    return (
        <>
            <Tabs defaultValue={activeTab} key={activeTab}>
                <TabsList className="border-b-[1px] border-solid border-slate-200 bg-transparent w-3 justify-start h-auto">
                    <TabsTrigger
                        className={`${activeTab === "0" ? "text-red-5" : "text-white"} data-[state=active]:text-green-700 data-[state=active]:font-bold data-[state=active]:bg-green-100  font-nunito bg-transparent text-slate-400 px-3 py-2 text-sm`}
                        value="0"
                        onClick={() => setActiveTab("0")}
                    >
                        Summary
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="0">
                    <div className="col-span-2 h-max">
                        {tableLoading ? (
                            <div className="wrapper">
                                <LoadingCircle color="#4ade80" />
                                <p className="text-center mt-1 text-color-primary font-semibold font-nunito">Loading Data</p>
                            </div>
                        ) : (
                            datasetStatsData && datasetStatsData.length > 0 &&
                            <div
                                className="ag-theme-quartz" // applying the grid theme
                                style={{ height: 800 }}
                            >
                                <AgGridReact
                                    rowData={datasetStatsData}
                                    columnDefs={StatsColumnDef}
                                    defaultColDef={{
                                        flex: 1,
                                        resizable: true,
                                        sortable: true,
                                        filter: true,
                                    }}
                                    animateRows={true}
                                    rowHeight={48}
                                    headerHeight={48}
                                />
                            </div>
                        )
                        }
                    </div>
                </TabsContent>
                <TabsContent value="1">
                    <div className="col-span-2 h-max">
                        {
                            datasetData && datasetData.length > 0 &&
                            <div
                                className="ag-theme-quartz" // applying the grid theme
                                style={{ height: 800 }}
                            >
                                <AgGridReact
                                    rowData={datasetData}
                                    columnDefs={columnsDef as unknown as ColDef[]}
                                    defaultColDef={{
                                        flex: 1,
                                        resizable: true,
                                        sortable: true,
                                        filter: true,
                                    }}
                                    animateRows={true}
                                    rowHeight={48}
                                    headerHeight={48}
                                />
                            </div>
                        }
                    </div>
                </TabsContent>

            </Tabs>


        </>
    );
}

export default TableProvider;
