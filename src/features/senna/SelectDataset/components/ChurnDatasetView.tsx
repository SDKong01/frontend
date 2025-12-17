"use client";
import { useState, useEffect, useMemo } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatasetCard } from "@/components/composed/DatasetCard";
import { patchMLFlow, getMLFlowById } from "@/services/senna/mlFlow";
import { useMLFlowContext } from "@/contexts/mlFlow/store";
import { AgGridReact } from "ag-grid-react";

export const ChurnDatasetView = () => {
    const { state, updateMLFlow, nextButtonHandler, setTemporaryNextCallback, applyMockDelay } = useMLFlowContext();
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [isDataVisible, setIsDataVisible] = useState(true);
    const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
    const [allColumns, setAllColumns] = useState<string[]>([]);
    const [cohortVariable, setCohortVariable] = useState<string>("");
    // Note: ref handling with dynamic imports may need adjustment

    useEffect(() => {
        const loadData = async () => {
            try {
                // First, call PATCH API to update the flow with dataset selection
                const patchData = {
                    computed: {
                        select_dataset: {
                            columns: [
                                "user_id",
                                "membership_expire_month",
                                "days_active_28d",
                                "total_secs_28d",
                                "avg_daily_plays_28d",
                                "days_since_last_play",
                                "tenure_days",
                                "days_since_last_renewal",
                                "num_plans_6m",
                                "plan_list_price",
                                "actual_amount_paid",
                                "payment_plan_days",
                                "registration_age_days",
                                "payment_method_id",
                                "is_auto_renew",
                                "is_cancel",
                                "registered_via",
                                "city",
                                "bd_bucket",
                                "is_churn"
                            ],
                            cohort_variable: "membership_expire_month",
                            target_variable: "is_churn"
                        }
                    }
                };

                await patchMLFlow(state.mlFlow.id, patchData);

                // Then fetch the updated MLFlow data
                const flowData = await getMLFlowById(state.mlFlow.id);
                
                // Extract columns from API response
                const selectDataset = (flowData.computed as any)?.select_dataset;
                if (selectDataset?.columns) {
                    const columns = selectDataset.columns as string[];
                    setAllColumns(columns);
                    
                    // Get cohort variable from parameters or computed
                    const cohort = (flowData.parameters as any)?.cohort_variable || selectDataset?.cohort_variable || "";
                    
                    setCohortVariable(cohort);
                    
                    // Set default selected columns (first 4 or cohort_variable if exists)
                    if (cohort) {
                        setSelectedColumns([cohort, ...columns.filter((col: string) => col !== cohort).slice(1, 3)]);
                    } else {
                        setSelectedColumns(columns.slice(0, 4));
                    }
                }
                
                // Load the static JSON data
                const jsonResponse = await fetch('/features_monthly_dev.json');
                const jsonData = await jsonResponse.json();
                setData(jsonData);
                await applyMockDelay();
                setLoading(false);
            } catch (error) {
                console.error('Error loading data:', error);
                await applyMockDelay();
                setLoading(false);
            }
        };

        loadData();
    }, [state.mlFlow.id, applyMockDelay]);

    // Set up Next button handler to move to Diagnose Data step
    useEffect(() => {
        setTemporaryNextCallback(async () => {
            try {
                // Call PATCH API for diagnose step
                const patchData = {
                    computed: {
                        diagnose: {}
                    }
                };

                await patchMLFlow(state.mlFlow.id, patchData);

                // Fetch updated flow data
                const flowData = await getMLFlowById(state.mlFlow.id);
                updateMLFlow(flowData);
                nextButtonHandler();
            } catch (error) {
                console.error('Error in diagnose step:', error);
            }
        });
    }, [state.mlFlow.id]); // Remove setTemporaryNext and updateMLFlow from dependencies

    const toggleDataVisibility = () => {
        setIsDataVisible(!isDataVisible);
    };

    // Create column definitions for ag-Grid
    const columnDefs = useMemo(() => {
        return selectedColumns.map((col) => ({
            field: col,
            headerName: col.replaceAll('_', ' '),
            sortable: true,
            filter: true,
            resizable: true,
            minWidth: 150,
            headerClass: 'bg-[#F0FDF4] text-gray-600 font-semibold uppercase tracking-wider',
            cellRenderer: (params: any) => {
                const value = params.value;
                if (value === null || value === undefined) return "null";
                if (typeof value === 'string' && value.includes('-')) {
                    return value;
                }
                if (typeof value === 'number') {
                    return value.toFixed(2);
                }
                return String(value);
            },
        }));
    }, [selectedColumns]);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading dataset...</span>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* Dataset Info Card */}
            <DatasetCard
                key="KKBox Synthetic Dataset"
                name="KKBox Synthetic Dataset"
                description="Synthetic dataset for churn analysis created from KKBox dataset"
                owner="Sarah Jones"
                tags={[]}
                isSelected={true}
                onEdit={() => console.log(`Edit dataset KKBox Synthetic Dataset`)}
                onDelete={() => console.log(`Delete dataset KKBox Synthetic Dataset`)}
                onSelect={() => console.log(`Select dataset KKBox Synthetic Dataset`)}
            >
                {/* Cohort Variable Selection */}
                {allColumns.length > 0 && (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6 flex items-center mt-4">
                        <label className="text-sm font-semibold text-gray-700 block w-[25%]">Select The Cohort Definition Variable</label>
                        <Select value={cohortVariable} onValueChange={setCohortVariable}>
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {allColumns.map((col) => (
                                    <SelectItem key={col} value={col}>
                                        {col}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded text-sm text-green-700 rounded-[16px] text-center text-[12px] p-[5px] mb-[10px]">
                    Successfully converted variable to datetime. EDA dataframe prepared with {data.length.toLocaleString()} rows.
                </div>

                {/* Column Selection Dropdown */}
                {/* <div className="mb-4">
                    <Select
                        value={selectedColumns.join(',')}
                        onValueChange={(value) => {
                            const cols = value.split(',');
                            setSelectedColumns(cols);
                        }}
                    >
                        <SelectTrigger className="w-64">
                            <SelectValue placeholder="Select columns to display" />
                        </SelectTrigger>
                        <SelectContent>
                            {allColumns.map((col) => (
                                <SelectItem key={col} value={col}>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={selectedColumns.includes(col)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedColumns([...selectedColumns, col]);
                                                } else {
                                                    setSelectedColumns(selectedColumns.filter(c => c !== col));
                                                }
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                        <span>{col}</span>
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div> */}

                {/* Data Table */}
                {isDataVisible && (
                    <div className="mb-6">
                        <div className="ag-theme-quartz" style={{ height: 600 }}>
                            <AgGridReact
                                theme="legacy"
                                rowData={data}
                                columnDefs={columnDefs as any}
                                pagination={true}
                                paginationPageSize={rowsPerPage}
                                paginationPageSizeSelector={[5, 10, 25, 50]}
                                animateRows={true}
                                defaultColDef={{
                                    flex: 1,
                                    minWidth: 150,
                                }}
                                onPaginationChanged={(params) => {
                                    // Update rowsPerPage when user changes it in ag-Grid
                                    if (params.newPageSize && typeof params.newPageSize === 'number') {
                                        setRowsPerPage(params.newPageSize);
                                    }
                                }}
                                headerHeight={48}
                                rowHeight={48}
                                suppressRowClickSelection={true}
                                domLayout="normal"
                            />
                        </div>
                    </div>
                )}

                {/* Hide Data Button */}
                <div className="flex justify-end">
                    <Button
                        onClick={toggleDataVisibility}
                        className="bg-[#4ADE80] hover:bg-green-600 text-white"
                    >
                        {isDataVisible ? (
                            <>
                                Hide Data
                                <ChevronUp className="w-4 h-4 ml-2" />
                            </>
                        ) : (
                            <>
                                Show Data
                                <ChevronDown className="w-4 h-4 ml-2" />
                            </>
                        )}
                    </Button>
                </div>
            </DatasetCard>

        </div>
    );
};
