import React, { useEffect, useMemo } from "react";

interface iFilterDetails {
    filterType?: string;
    value?: string;
    
}

interface FilterValuesProps {
    filterDetails?: iFilterDetails;
    setFilterDetails?: React.Dispatch<React.SetStateAction<iFilterDetails>>;
    columnType?: string;
}

const FilterColumns: React.FC<FilterValuesProps> = ({
    filterDetails,
    setFilterDetails,
    columnType,
}) => {
    const handleInputChange = (fieldName: string, value: string | boolean) => {
        if (!setFilterDetails) return;

        const newFilterDetails: iFilterDetails = {
            ...filterDetails,
            [fieldName]: value,
        };

        setFilterDetails(newFilterDetails);
    };


    return (
        <>
            <div className="text-xl font-bold">Apply a filter</div>
            <div className="grid grid-cols-7 gap-4 mt-5 items-center">
                <div className="col-span-3">
                    <select
                        name="filterType"
                        value={filterDetails?.filterType || ""}
                        onChange={(e) => handleInputChange("filterType", e.target.value)}
                        className="border border-gray-300 rounded-md p-2 w-full"
                    >
                        <option value="" disabled>Select filter type</option>
                        <option value="equals">Equals</option>
                        <option value="not_equals">Not Equals</option>
                        <option value="contains">Contains</option>
                        <option value="not_contains">Not Contains</option>
                        {columnType !== "string" && columnType !== "text" && (
                            <>
                                <option value="greater_than">Greater Than</option>
                                <option value="less_than">Less Than</option>
                            </>
                        )}
                        <option value="starts_with">Starts With</option>
                        <option value="ends_with">Ends With</option>
                    </select>
                </div>
                <div className="col-span-4">
                    <input
                        type="text"
                        name="value"
                        placeholder="Enter value"
                        className="border border-gray-300 rounded-md p-2 w-full"
                        value={filterDetails?.value || ""}
                        onChange={(e) => handleInputChange("value", e.target.value)}
                    />
                </div>
            </div>

        </>
    );
};

export default FilterColumns;