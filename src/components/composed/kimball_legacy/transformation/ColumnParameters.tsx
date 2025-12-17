import React from "react";

interface ColumnParametersProps {
    colMetadataCopy: {
        column_name: string;
        data_type: string;
        nulls_percent: number;
        if_nulls: string;
        can_be_measure: boolean;
        extra_format: string;
        is_measure: boolean;
    };
    handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    data_typesMap: Array<{ value: string; label: string }>;
}

const ColumnParameters: React.FC<ColumnParametersProps> = ({
    colMetadataCopy,
    handleChange,
    data_typesMap,
}) => {
    return (
        <>
            <div className="text-xl font-bold">Column Parameters</div>
            <div className="grid grid-cols-3 gap-4 mt-10">
                <div>Column Name</div>
                <div className="col-span-2">
                    <input
                        type="text"
                        name="column_name"
                        value={colMetadataCopy.column_name}
                        onChange={handleChange}
                        className="border border-gray-300 rounded-md p-2 w-full"
                    />
                </div>
                <div>Data Type</div>
                <div className="col-span-2">
                    <select
                        name="data_type"
                        value={colMetadataCopy.data_type}
                        onChange={handleChange}
                        className="border border-gray-300 rounded-md p-2 w-full"
                    >
                        {data_typesMap.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={`${colMetadataCopy.data_type === "datetime" ? "block" : "hidden"}`}>
                    Date Format
                </div>
                <div className={`${colMetadataCopy.data_type === "datetime" ? "block" : "hidden"} col-span-2`}>
                    <input
                        type="text"
                        placeholder="%Y-%m-%d"
                        name="extra_format"
                        value={colMetadataCopy.extra_format}
                        onChange={handleChange}
                        className="border border-gray-300 rounded-md p-2 w-full"
                    />
                </div>
                <div>In case of null</div>
                <div className="col-span-2">
                    <select
                        name="if_nulls"
                        value={colMetadataCopy.if_nulls}
                        onChange={handleChange}
                        className="border border-gray-300 rounded-md p-2 w-full"
                    >
                        <option value="Interpolate">Interpolate</option>
                        <option value="Fill">Fill</option>
                        <option value="Ignore">Ignore</option>
                    </select>
                </div>
                <div>is Measure?</div>
                <div className="col-span-2">
                    <select
                        name="is_measure"
                        value={colMetadataCopy.is_measure ? "true" : "false"}
                        onChange={handleChange}
                        className="border border-gray-300 rounded-md p-2 w-full"
                    >
                        <option value="true">Yes</option>
                        <option value="false">No</option>
                    </select>
                </div>
            </div>
        </>
    );
};

export default ColumnParameters;