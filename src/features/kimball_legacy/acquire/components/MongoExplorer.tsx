import React, { useState, useEffect, useMemo, useCallback } from "react";
import { AgGridReact } from "ag-grid-react";
import { _isUsingNewCellSelectionAPI, type ColDef, themeQuartz } from "ag-grid-community";
import { fetchQuery } from "@/services/kimball_legacy/query";

import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
ModuleRegistry.registerModules([ AllCommunityModule ]);

const MongoExplorer = ({ conn_id, setAcquireContracts, connection_name }: { conn_id: string, setAcquireContracts: React.Dispatch<React.SetStateAction<any[]>>, connection_name: string }) => {
    const [previewData, setPreviewData] = useState<any[]>([]);
    // const [columnDefs, setColumnDefs] = useState<ColDef[]>([]);
    const [filesData, setFilesData] = useState<any[]>([]);
    const [summary, setSummary] = useState<string>("");
    const [buckets, setBuckets] = useState<string[]>([]);
    const [selectedBucket, setSelectedBucket] = useState<string>("");
    const [selected_files, setSelected_Files] = useState<any[]>([]);
    const [selected_prefix, setSelected_Prefix] = useState<string>("");
    const [dbs, setDbs] = useState<string[]>([]);
    const [selectedDb, setSelectedDb] = useState<string>("");
    const [collections, setCollections] = useState<string[]>([]);
    const [selectedCollection, setSelectedCollection] = useState<string>("");
    // const [selectedSummary, setSelectedSummary] = useState<string>("");

    const handleCheckboxChange = useCallback((rowIndex: number, checked: boolean) => {
        setFilesData(prevFiles =>
            prevFiles.map((file, index) =>
                index === rowIndex
                    ? { ...file, checkbox: checked }
                    : file
            )
        );
    }, []);


    useEffect(() => {
        const fetchData = async () => {
            try {
                const queryParams = {
                    list_dbs: true,
                }
                const response = await fetchQuery(conn_id, queryParams);
                const dbNames = response.data || [];

                setDbs(dbNames);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [conn_id]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const queryParams = {
                    db: selectedDb,
                    list_collections: true,
                }
                const response = await fetchQuery(conn_id, queryParams);
                console.log("Fetch Query Response:", response);
                const collections = response.data || [];
                setCollections(collections);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };
        if (selectedDb) {
            fetchData();
        }
    }, [selectedDb, conn_id]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const queryParams = {
                    db: selectedDb,
                    collection: selectedCollection,
                }
                const response = await fetchQuery(conn_id, queryParams);
                console.log("Fetch Query Response:", response);
                const preview = response.data || [];
                setPreviewData(preview || []);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };
        if (selectedDb && selectedCollection) {
            fetchData();
        }
    }, [selectedCollection, selectedDb, conn_id]);

    useEffect(() => {
        const fetchData = async (object_name: string) => {
            try {
                const queryParams = {
                    bucket_name: selectedBucket,
                    object_name: object_name
                }
                const response = await fetchQuery(conn_id, queryParams);
                console.log("Fetch Query Response:", response);
                const preview = response.data || [];
                setPreviewData(preview || []);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };
        const checked_files = filesData.filter(file => file.checkbox);
        if (checked_files.length > 0) {
            fetchData(checked_files[0].file_name);
        }
    }, [filesData, selectedBucket, conn_id]);

    const columnDefs = useMemo(() => {
        if (previewData.length === 0) return [];
        return Object.keys(previewData[0]).map((key) => ({
            headerName: key.charAt(0).toUpperCase() + key.slice(1),
            field: key,
            headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold',
        }));
    }, [previewData]);


    const selectedSummary = useMemo(() => {
        if (!selectedDb || !selectedCollection) return "";
        return `DB: ${selectedDb} Collection: ${selectedCollection}`;
    }, [selectedCollection, selectedDb]);

    const handleClickAdd = () => {
        const contracts = {
            type: "acquire:mongodb",
            connection_name: connection_name,
            params: {
                connection_id: conn_id,
                query: {
                    db: selectedDb,
                    collection: selectedCollection,
                }
            },
            query_details: selectedSummary
        };
        setAcquireContracts((prev) => [...prev, contracts]);
    }

    return (
        <div>
            <div className="">
                <div>
                    <h3 className="text-lg font-semibold mb-4">MongoDB Explorer - {connection_name}</h3>
                    <div className="grid grid-cols-8 gap-5 align-middle items-center text-gray-800">
                        <div>DBs: </div>
                        <div className="col-span-7">
                            {dbs.length > 0 && (
                                <select className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
                                    value={selectedDb}
                                    onChange={(e) => setSelectedDb(e.target.value)}
                                >
                                    <option value="">Select DB</option>

                                    {dbs.map((db) => (
                                        <option key={db} value={db}>
                                            {db}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                        <div>Collection: </div>
                        <div className="col-span-7">
                            <select className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
                                value={selectedCollection}
                                onChange={(e) => setSelectedCollection(e.target.value)}
                            >
                                <option value="">Select Collection</option>

                                {collections.length > 0 && collections.map((collection) => (
                                    <option key={collection} value={collection}>
                                        {collection}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>Summary: </div>
                        <div className="col-span-7">
                            <textarea
                                className="w-full border border-gray-300 rounded px-3 py-2 bg-white"
                                rows={3}
                                value={selectedSummary}
                                readOnly
                            />
                        </div>
                    </div>
                    <div className="flex justify-end space-x-2 mt-5">
                        <button className="bg-red-500 text-white px-4 py-2 rounded">Clean</button>
                        <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 cursor-pointer" onClick={handleClickAdd} >Add</button>
                    </div>
                    <div className="h-[500px] mt-5">
                        <AgGridReact
                            theme={themeQuartz}
                            rowData={previewData || []}
                            columnDefs={columnDefs || []}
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
        </div>
    );
}
export default MongoExplorer;