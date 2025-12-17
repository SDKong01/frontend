import React from "react";
import Image from "next/image";
import { AgGridReact } from "ag-grid-react";
import { themeQuartz } from "ag-grid-community";

const plusIcon = "/images/plus-circle.svg";

interface MapValuesProps {
    mapValues: Array<Record<string, any>>;
    colMapDefs: Array<{ headerName: string; field: string; headerClass: string }>;
    isDragging: boolean;
    handleDragOver: (e: React.DragEvent) => void;
    handleDragLeave: (e: React.DragEvent) => void;
    handleDrop: (e: React.DragEvent) => void;
    handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const MapValues: React.FC<MapValuesProps> = ({
    mapValues,
    colMapDefs,
    isDragging,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileChange,
}) => {
    return (
        <>
            <div className="text-xl font-bold text-gray-600">Map Values</div>
            <p>Map the original values to their replacements.</p>
            <div className="h-[300px] mt-10">
                <AgGridReact
                    theme={themeQuartz}
                    rowData={mapValues}
                    columnDefs={colMapDefs}
                    defaultColDef={{
                        flex: 1,
                        minWidth: 150,
                        editable: true,
                        resizable: true,
                    }}
                />
            </div>
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                    rounded-lg mt-4 lg:mt-12 md:mt-12 sm:mt-4 p-5 cursor-pointer
                    min-h-44 text-center flex items-center justify-center flex-col
                    ${isDragging
                        ? "border border-blue-500 bg-cyan-50"
                        : "border border-dashed border-slate-400 bg-transparent"
                    }
                `}
            >
                <div className="text-slate-600 text-xl font-bold mb-8">
                    Map from CSV or Excel
                </div>
                <button
                    onClick={() => document.getElementById("fileInput")?.click()}
                    className="flex items-center bg-blue-200 rounded px-5 py-2.5"
                >
                    <Image
                        src={plusIcon}
                        alt=""
                        height={16}
                        width={16}
                        className="text-blue-800 mr-2"
                    />
                    <p className="text-sm text-blue-800 font-bold">
                        Browse Files
                    </p>
                </button>
            </div>
            <input
                type="file"
                id="fileInput"
                hidden
                accept=".csv"
                onChange={handleFileChange}
            />
        </>
    );
};

export default MapValues;