import React, { useState, useEffect, useMemo, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import { AgGridReact } from "ag-grid-react";
import { _isUsingNewCellSelectionAPI, type ColDef, themeQuartz } from "ag-grid-community";
import { fetchQuery } from "@/services/kimball_legacy/query";

const MinioExplorer = ({ conn_id, setAcquireContracts, connection_name }: { conn_id: string, setAcquireContracts: React.Dispatch<React.SetStateAction<any[]>>, connection_name: string }) => {
    const [previewData, setPreviewData] = useState<any[]>([]);
    // const [columnDefs, setColumnDefs] = useState<ColDef[]>([]);
    const [filesData, setFilesData] = useState<any[]>([]);
    const [summary, setSummary] = useState<string>("");
    const [buckets, setBuckets] = useState<string[]>([]);
    const [selectedBucket, setSelectedBucket] = useState<string>("");
    const [selected_files, setSelected_Files] = useState<any[]>([]);
    const [selected_prefix, setSelected_Prefix] = useState<string>("");
    // const [selectedSummary, setSelectedSummary] = useState<string>("");

    const handleCheckboxChange = useCallback((rowIndex: number, checked: boolean) => {
        setSelected_Prefix("");
        setFilesData(prevFiles => 
            prevFiles.map((file, index) => 
                index === rowIndex 
                    ? { ...file, checkbox: checked }
                    : file
            )
        );
    }, []);

    const filesColumnDefs: ColDef[] = [
        {
            headerName: "Select", width: 20, pinned: 'left', headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold',
            field: 'checkbox',
            cellRenderer: (params: any) => (
                <input
                    type="checkbox"
                    checked={params.value || false}
                    onChange={(e) => handleCheckboxChange(params.node.rowIndex, e.target.checked)}
                />
            ),
            editable: false,

        },
        { headerName: "File Name", field: "file_name", flex: 1, headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold' },
        { headerName: "Size (MB)", field: "size_mb", flex: 1, headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold' },
        { headerName: "Last Modified", field: "last_modified", flex: 1, headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold' },
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const queryParams = {
                    list_buckets: true,
                }
                const response = await fetchQuery(conn_id, queryParams);
                const bucketNames = response.data || [];

                setBuckets(bucketNames);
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
                    bucket_name: selectedBucket,
                }
                const response = await fetchQuery(conn_id, queryParams);
                console.log("Fetch Query Response:", response);
                const files = response.data || [];
                setFilesData(files.map((file: any) => ({ ...file, checkbox: false })));
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };
        if (selectedBucket) {
            fetchData();
        }
    }, [selectedBucket, conn_id]);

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

    const onInputFilePrefixChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const prefix = e.target.value;
        console.log("File Prefix Changed:", prefix);
        if (
            prefix &&
            selectedBucket &&
            filesData &&
            prefix.endsWith("*")
        ) {
            const realPrefix = prefix.slice(0, -1); // remove the trailing '*'
            const updatedFiles = filesData.map(file => ({
                ...file,
                checkbox: file.file_name.startsWith(realPrefix)
            }));
            setFilesData(updatedFiles);
            setSelected_Prefix(prefix);
        }
    };

    const selectedSummary = useMemo(() => {
        if (filesData.length === 0) return "";
        const selectedFiles = filesData.filter(file => file.checkbox);
        if (selectedFiles.length === 0) return "";
        if (selected_prefix) return `Files with prefix "${selected_prefix}" selected. Total files selected: ${selectedFiles.length}.`;
        return `Selected files: ${selectedFiles.map(file => file.file_name).join(", ")}`;
    }, [filesData, selected_prefix]);

    const handleClickAdd = () => {
        const selectedFiles = filesData.filter(file => file.checkbox);
        const contracts = {
            id: uuidv4(),
            connection_name: conn_id,
            query_details: selectedSummary
        };
        setAcquireContracts((prev) => [...prev, contracts]);
    }

    return (
        <div>
            <div className=" ">
                <div>
                    <h3 className="text-lg font-semibold mb-4">MinIO Explorer - {connection_name}</h3>
                    <div className="grid grid-cols-8 gap-5 align-middle items-center text-gray-800">
                        <div>Bucket: </div>
                        <div className="col-span-7">
                            {buckets.length > 0 && (
                                <select className="w-full border border-gray-300 rounded px-3 py-2"
                                    value={selectedBucket}
                                    onChange={(e) => setSelectedBucket(e.target.value)}
                                >
                                    <option value="">Select Bucket</option>

                                    {buckets.map((bucket) => (
                                        <option key={bucket} value={bucket}>
                                            {bucket}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                        {/* <div>Folder: </div>
                        <div className="col-span-5">
                            <select className="w-full border border-gray-300 rounded px-3 py-2">
                                <option value="">Select Folder</option>
                            </select>
                        </div> */}
                        <div>Files Prefix: </div>
                        <div className="col-span-7">
                            <input
                                type="text"
                                className="w-full border border-gray-300 rounded px-3 py-2"
                                placeholder="file_data_*"
                                onChange={onInputFilePrefixChange}
                            />
                        </div>
                        <div>Files: </div>
                        <div className="col-span-7">
                            <div className="h-[300px] mt-5">
                                <AgGridReact
                                    theme={themeQuartz}
                                    rowData={filesData || []}
                                    columnDefs={filesColumnDefs}
                                    defaultColDef={{
                                        flex: 1,
                                        minWidth: 100,
                                        editable: true,
                                        resizable: true,
                                    }}
                                />
                            </div>
                        </div>
                        <div>Summary: </div>
                        <div className="col-span-7">
                            <textarea
                                className="w-full border border-gray-300 rounded px-3 py-2"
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
export default MinioExplorer;