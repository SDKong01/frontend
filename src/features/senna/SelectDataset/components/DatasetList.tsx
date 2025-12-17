import { useEffect, useState, useRef } from "react";
import { fetchSubsets } from "@/services/monza";
import { DatasetCard } from "@/components/composed/DatasetCard";
import { fetchDatabaseTables } from "@/services/monza";
import { Button } from "@/components/ui/button";
import { CirclePlus, Filter, SearchIcon } from "lucide-react";
import SelectRawDatasetDialog from "../dialogs/SelectKtable";
import { Input } from "@/components/ui/input";
import { useMLFlowContext } from "@/contexts/mlFlow/store";
import { discoverTargets } from "@/services/monza";
import { Subset } from "@/types/monza/subsets";

export const DatasetList = () => {

    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    const { dispatch, updateMLFlow, setTemporaryNextCallback, nextButtonHandler } = useMLFlowContext();
    const [loading, setLoading] = useState(true);
    const [datasets, setDatasets] = useState<any[]>([]);
    const [isOpenRawDataDialog, setIsOpenRawDataDialog] = useState(false);
    const [rawDatasets, setRawDatasets] = useState<string[]>([]);
    const [showSortBox, setShowSortBox] = useState(false);
    const [orderBy, setOrderBy] = useState("created_at");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
    const sortBoxRef = useRef<HTMLDivElement>(null);
    const [filteredDatasets, setFilteredDatasets] = useState<Subset[]>([]);
    const loadDatasets = async (isMounted: boolean) => {
        try {
            setLoading(true);
            const datasets = await fetchSubsets();
            if (isMounted) {
                setDatasets(datasets.data);
            }
        } catch (err) {
            if (isMounted) {
                console.error('Error fetching datasets:', err);
            }
        } finally {
            if (isMounted) {
                setLoading(false);
            }
        }
    };

    const loadKtables = async (isMounted: boolean) => {
        try {
            const tablesResponse = await fetchDatabaseTables();
            if (isMounted) {
                const tableNames = tablesResponse.tables;
                setRawDatasets(tableNames);
            }
        } catch (err) {
            if (isMounted) {
                console.error('Error fetching database tables:', err);
            }
        }
    }

    useEffect(() => {
        let isMounted = true;

        loadDatasets(isMounted);
        loadKtables(isMounted);

        return () => {
            isMounted = false;
        };
    }, []);

    const handleCloseRawDataDialog = async () => {
        setIsOpenRawDataDialog(false);
    }

    const filterDatasets = () => {
        if (!!searchTerm) {
            return datasets.filter(dataset =>
                dataset?.description?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
                dataset?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase())
            );
        } else {
            return datasets;
        }
    };

    const getSortedFlows = (flows: Subset[], orderBy: string) => {
        const flowsCopy = [...flows];
        return flowsCopy.sort((a, b) => {
            switch (orderBy) {
                case "created_at":
                    return new Date(b.created_at || "").getTime() - new Date(a.created_at || "").getTime();
                case "-created_at":
                    return new Date(a.created_at || "").getTime() - new Date(b.created_at || "").getTime();
                case "name":
                    return (a.name || "").localeCompare(b.name || "");
                default:
                    return new Date(b.created_at || "").getTime() - new Date(a.created_at || "").getTime();
            }
        });
    };

    useEffect(() => {
        const filteredDatasets = filterDatasets();
        const sortedDatasets = getSortedFlows(filteredDatasets, orderBy);
        setFilteredDatasets(sortedDatasets);
    }, [searchTerm, datasets, orderBy]);

    useEffect(() => {
        setRawDatasets(datasets.filter(dataset => dataset?.physical_name?.includes(".")).map(dataset => dataset?.physical_name?.split(".")[2]));
    }, [datasets]);

    const searchHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        console.log("search value", e.target.value);
    };

    const handleDatasetSelect = async (datasetName: string) => {
        setSelectedDataset(datasetName);
    };

    useEffect(() => {
        if (selectedDataset) {
            console.log("Setting temporary next callback for dataset:", selectedDataset);
            setTemporaryNextCallback(async () => {
                console.log("processing dataset selection for:", selectedDataset);
                const selectedDatasetObj = datasets.find(dataset => dataset.name === selectedDataset);
                if (selectedDatasetObj) {
                    try {
                        const colsSchema = await discoverTargets(DEFAULT_SCHEMA, selectedDatasetObj.physical_name);

                        updateMLFlow({
                            dataset_source: {
                                source: "clickhouse",
                                schema_name: DEFAULT_SCHEMA,
                                view_name: selectedDatasetObj.physical_name,
                            },
                            parameters: {
                                target_columns: colsSchema.target_columns,
                                date_column: colsSchema.date_column,
                                dataset_name: selectedDatasetObj.name,
                                dataset_description: selectedDatasetObj.description
                            }
                        });

                        console.log("Dataset processing completed, moving to next step");

                        dispatch({
                            type: "UPSERT_A_STEP", payload: {
                                name: "Dataset",
                                componentKey: "dataset-selection",
                                status: "completed",
                                step: 1,
                                icon: <span className="text-gray-400">1</span>,
                                substeps: [
                                    {
                                        name: "Select Dataset",
                                        componentKey: "dataset-selection",
                                        step: 0,
                                    }
                                ]

                            }
                        });
                        nextButtonHandler();
                    } catch (err) {
                        console.error('Error discovering targets:', err);
                        throw err;
                    }
                }
            });
        } else {
            setTemporaryNextCallback(() => {
                console.log('No dataset selected - using default next behavior');
            });
        }
    }, [selectedDataset, setTemporaryNextCallback, dispatch, datasets, updateMLFlow]);

    useEffect(() => {
        const handleClickOutside = (event: React.MouseEvent<HTMLDivElement>) => {
            if (sortBoxRef.current && !sortBoxRef.current.contains(event.target as Node)) {
                setShowSortBox(false);
                console.log(orderBy);
            }
        };

        document.addEventListener("mousedown", handleClickOutside as unknown as EventListener);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside as unknown as EventListener);
        };
    }, [sortBoxRef]);

    return (
        <div>
            <SelectRawDatasetDialog isOpen={isOpenRawDataDialog} onClose={handleCloseRawDataDialog} rawDatasets={rawDatasets} />
            {loading ? (
                <div>Loading datasets...</div>
            ) : (
                <div>
                    <div className='grid grid-cols-8 gap-5'>
                        <div className='ml-2 col-span-7 rounded-full relative'>
                            <SearchIcon className="absolute left-2 top-2 text-muted-foreground" />
                            <Input type="search" placeholder="Search" className="pl-8 font-nunito rounded-full border-none focus:outline-none ring-0 focus-visible:right-0 focus:box-shadow-none" onChange={searchHandler} />
                        </div>
                        <div className="" ref={sortBoxRef}>
                            {!showSortBox ? (<Button
                                className='font-nunito bg-slate-200 text-slate-500 hover:bg-slate-400 hover:text-slate-800'
                                onClick={() => setShowSortBox(true)}
                            >
                                Sort
                                <Filter className="h-4 w-4  ml-2" />
                            </Button>) : (
                                <div className="bg-slate-200 rounded shadow font-nunito w-44 absolute">
                                    <div
                                        onClick={() => { setOrderBy("-created_at") }}
                                        className="px-4 py-1 text-slate-700 hover:bg-slate-300 cursor-pointer rounded transition-colors"
                                    >
                                        Oldest to newest
                                    </div>
                                    <div
                                        onClick={() => { setOrderBy("created_date") }}
                                        className="px-4 py-1 text-slate-700 hover:bg-slate-300 cursor-pointer rounded transition-colors"
                                    >
                                        Newest to oldest
                                    </div>
                                    <div
                                        onClick={() => { setOrderBy("dataset_name") }}
                                        className="px-4 py-1 text-slate-700 hover:bg-slate-300  cursor-pointer rounded transition-colors"
                                    >
                                        Dataset name A-Z
                                    </div>
                                </div>)}
                        </div>
                    </div>
                    <div className="flex flex-col py-5">
                        <div className="flex justify-start">
                            <Button
                                className={`font-nunito font-semibold flex items-center gap-2 py-2.5 px-4 border-none text-white bg-green-800 border hover:text-green-700 hover:bg-green-200  text-[16px] h-12 rounded-lg`}
                                onClick={() => { setIsOpenRawDataDialog(true) }}
                            >
                                Create Dataset
                                <CirclePlus className={'text-white'} />
                            </Button>
                        </div>
                        <div className="flex items-center justify-center font-nunito font-bold text-slate-400 text-xl w-full">
                            {searchTerm ? `Found ${filteredDatasets.length} dataset${filteredDatasets.length !== 1 ? 's' : ''}` : "Or select dataset"}
                        </div>
                    </div>
                    {filteredDatasets.length > 0 && (
                        filteredDatasets.map((dataset) => (
                            <DatasetCard
                                key={dataset.name}
                                name={dataset.name}
                                description={dataset.description || ""}
                                owner={""}
                                tags={dataset.tags || []}
                                isSelected={selectedDataset === dataset.name}
                                onEdit={() => console.log(`Edit dataset ${dataset.name}`)}
                                onDelete={() => console.log(`Delete dataset ${dataset.name}`)}
                                onSelect={() => handleDatasetSelect(dataset.name)}
                            />
                        ))
                    )}
                </div>
            )}
        </div>
    );
};