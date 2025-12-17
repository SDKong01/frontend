import { useEffect, useState, useMemo } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import ColumnParameters from "@/components/composed/kimball_legacy/transformation/ColumnParameters";
import MapValues from "@/components/composed/kimball_legacy/transformation/MapValues";
import CleanValues from "@/components/composed/kimball_legacy/transformation/CleanValues";
import FilterColumns from "@/components/composed/kimball_legacy/transformation/FilterColumns";


const mapCleanDetailsId = {
    regexPattern: "regex",
    function: "function",
    timezone: "timezone",
    fixedValue: "fixed_value",
    cleanStrings: "clean_strings",
}

const TransformDialog = ({
    isOpen,
    onClose = (stepTransformation) => { },
    columnMetadata,
    maxStepId,
    tableData,
    tableSchema,
    currentTopSchema,
    selectedColumn,
    currentPreviewRows = [],
}


) => {
    const [option, setOption] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [headers, setHeaders] = useState([]);
    const [mapValues, setMapValues] = useState([]);
    const [auxiliarTable, setAuxiliarTable] = useState(null);
    const [cleanDetails, setCleanDetails] = useState({
        regexPattern: "",
        function: "",
        timezone: "",
        fixedValue: "",
        cleanStrings: false,
    });
    const [filterDetails, setFilterDetails] = useState({
        filterType: "",
        value: "",
    });
    const [rows, setRows] = useState([]);

    const [colMetadataCopy, setColMetadataCopy] = useState({
        column_name: columnMetadata.column_name,
        data_type: columnMetadata.data_type,
        nulls_percent: columnMetadata.nulls_percent,
        if_nulls: columnMetadata.if_nulls,
        can_be_measure: columnMetadata.can_be_measure,
        extra_format: columnMetadata.extra_format,
        is_measure: columnMetadata.is_measure,
        is_pk: columnMetadata.is_pk,
    });

    const previewColumnHeaders = useMemo(() => {
        if (!columnMetadata?.column_name) {
            return [];
        }
        return [
            {
                headerName: columnMetadata?.column_name,
                field: columnMetadata?.column_name,
                headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold',
            },
            {
                headerName: `${columnMetadata?.column_name} (cleaned)`,
                field: `${columnMetadata?.column_name}_cleaned`,
                headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold',
            }
        ]
    }, [columnMetadata]);

    const previewRowData = useMemo(() => {

        return currentPreviewRows.map((row) => ({
            [columnMetadata?.column_name]: row[columnMetadata?.column_name],
            [`${columnMetadata?.column_name}_cleaned`]: row[`${columnMetadata?.column_name}_cleaned`] || null,
        }));
    }, [currentPreviewRows, columnMetadata]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        const is_boolean = value === "true" ? true : value === "false" ? false : null;
        const parsedValue = is_boolean !== null ? is_boolean : value;
        setColMetadataCopy((prev) => ({
            ...prev,
            [name]: parsedValue,
        }));
    };

    useEffect(() => {
        if (!columnMetadata || !columnMetadata.unique_values) return;
        setHeaders([columnMetadata.column_name, "extended values"]);
        const parsed_rows = columnMetadata.unique_values.map((value) => (
            {
                [columnMetadata.column_name]: value,
                "extended values": null
            }
        ));
        setMapValues(parsed_rows);
    }, [columnMetadata])

    const colMapDefs = useMemo(() => {
        return headers.map((item) => ({
            headerName: item,
            field: item,
            headerClass: 'ag-grid-slate bg-slate-50 text-slate-800 font-semibold',
        }));
    }, [headers]);

    const data_typesMap = [
        {
            value: "String",
            label: "String",
        },
        {
            value: "Int64",
            label: "Integer (Int64)",
        },
        {
            value: "BigInt",
            label: "Big Integer",
        },
        {
            value: "UInt32",
            label: "Unsigned Integer",
        },
        {
            value: "Float32",
            label: "Float",
        },
        {
            value: "Float64",
            label: "Double",
        },
        {
            value: "Decimal",
            label: "Decimal",
        },
        {
            value: "Date",
            label: "Date",
        },
        {
            value: "DateTime",
            label: "DateTime",
        },
        {
            value: "Bool",
            label: "Boolean",
        },
        {
            value: "UUID",
            label: "UUID",
        },
        {
            value: "JSON",
            label: "JSON",
        },
        {
            value: "Array(String)",
            label: "Array",
        },
        {
            value: "Map(String, String)",
            label: "Map",
        }
    ];



    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleFileUpload = (file) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            const text = e.target?.result;
            const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);

            const headers = lines[0].split(",");
            setHeaders(headers);

            const rows = lines.slice(1).map((line) => line.split(","));
            setRows(rows);

            const objects = rows.map((row) => {
                return headers.reduce((acc, header, index) => {
                    acc[header] = row[index] ?? "";
                    return acc;
                }, {});
            });

            setMapValues(objects);

            setAuxiliarTable({
                table_name: file.name,
                table_data: objects,
                beauty_changes: ["New auxiliar table uploaded",]
            });

        };

        reader.readAsText(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileUpload(file);
        }

        setIsDragging(false);
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileUpload(file);
        }
    };

    const buildStepTransformation = () => {
        const newId = maxStepId + 1;
        let stepTransformation = null;

        if (option === 0) {
            // Column Parameters
            const currentColumnSchema = currentTopSchema?.columns.find((col) => col.column_name === selectedColumn?.column_name);
            const differences = colMetadataCopy && currentColumnSchema
                ? Object.keys(colMetadataCopy).filter(
                    key => colMetadataCopy[key] !== currentColumnSchema[key]
                )
                : [];
            if (colMetadataCopy && currentColumnSchema && differences.length > 0) {
                stepTransformation = {
                    id: newId,
                    type: "discovery:update_schema",
                    params: {
                        schema_id: currentTopSchema?.id,
                        column_name: selectedColumn?.column_name,
                        new_column_definition: colMetadataCopy,
                    }
                };
            }
        } else if (option === 1) {
            // Map Values - si hay auxiliarTable
            if (auxiliarTable !== null && auxiliarTable?.table_data?.length > 0) {
                stepTransformation = {
                    id: newId,
                    type: "discovery:add_auxiliar_table",
                    params: {
                        schema_id: currentTopSchema?.id,
                        table_name: auxiliarTable?.table_name,
                        table_data: auxiliarTable?.table_data
                    }
                };
            }
        } else if (option === 2) {
            for (const [key, value] of Object.entries(cleanDetails)) {
                if (value && value !== "") {
                    const _type = mapCleanDetailsId[key];
                    stepTransformation = {
                        id: newId,
                        type: `discovery:${_type}`,
                        params: {
                            schema_id: currentTopSchema?.id,
                            column_name: selectedColumn?.column_name,
                            cleaning_details: cleanDetails
                        }
                    };
                    break;
                }
            }
        } else if (option === 3) {
            if (filterDetails.filterType && filterDetails.filterType !== "") {
                stepTransformation = {
                    id: newId,
                    type: `discovery:filter_by`,
                    params: {
                        schema_id: currentTopSchema?.id,
                        column_name: selectedColumn?.column_name,
                        filter_details: filterDetails
                    }
                };
            }
        }

        return stepTransformation;
    };

    const handleApplyTransformations = () => {
        const stepTransformation = buildStepTransformation();
        onClose(stepTransformation);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[1025px] bg-white">
                <DialogHeader>
                    <DialogTitle className="text-gray-800 text-xl">Manage Column</DialogTitle>
                    <DialogDescription className="text-gray-600">
                        Manage column metadata, apply transformations, filters, and more.
                    </DialogDescription>
                </DialogHeader>
                <div className="mt-4 grid grid-cols-5 gap-4">
                    <div className="col-span-2 p-5 bg-gray-50 border border-gray-200 rounded-lg py-5 px-5">
                        <div className="hover:bg-gray-200 border-gray-200 rounded-lg bg-gray-100 text-gray-800 mt-2 p-3" onClick={() => setOption(0)}>Column Parameters</div>
                        <div className="hover:bg-gray-200 border-gray-200 rounded-lg bg-gray-100 text-gray-800 mt-2 p-3" onClick={() => setOption(1)}>Map Values</div>
                        <div className="hover:bg-gray-200 border-gray-200 rounded-lg bg-gray-100 text-gray-800 mt-2 p-3" onClick={() => setOption(2)}>Clean Values</div>
                        <div className="hover:bg-gray-200 border-gray-200 rounded-lg bg-gray-100 text-gray-800 mt-2 p-3" onClick={() => setOption(3)}>Filter by</div>
                    </div>
                    <div className="col-span-3 text-gray-800">
                        {option === 0 && (
                            <ColumnParameters
                                colMetadataCopy={colMetadataCopy}
                                handleChange={handleChange}
                                data_typesMap={data_typesMap}
                            />
                        )}
                        {option === 1 && (
                            <MapValues
                                mapValues={mapValues}
                                colMapDefs={colMapDefs}
                                isDragging={isDragging}
                                handleDragOver={handleDragOver}
                                handleDragLeave={handleDragLeave}
                                handleDrop={handleDrop}
                                handleFileChange={handleFileChange}
                            />
                        )}
                        {option === 2 && (
                            <CleanValues
                                mapValues={previewRowData}
                                colMapDefs={previewColumnHeaders}
                                cleanDetails={cleanDetails}
                                setCleanDetails={setCleanDetails}
                                columnType={columnMetadata.data_type}
                                columnName={columnMetadata.column_name}
                            />
                        )}
                        {option === 3 && (
                            <FilterColumns
                                filterDetails={filterDetails}
                                setFilterDetails={setFilterDetails}
                                columnType={columnMetadata.data_type}
                            />
                        )

                        }
                    </div>
                    <button
                        className="bg-blue-500 text-white rounded-md p-2 hover:bg-blue-600 col-span-5 mt-4"
                        onClick={handleApplyTransformations}
                    >
                        Apply
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default TransformDialog;