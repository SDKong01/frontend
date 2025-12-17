import React, { useMemo, useEffect } from "react"
import { AgGridReact } from "ag-grid-react"
import { themeQuartz } from "ag-grid-community";

interface iCleanValues {
    regexPattern?: string;
    function?: string;
    timezone?: string;
    fixedValue?: string;
    cleanStrings?: boolean;
}

interface CleanValuesProps {
    mapValues: Array<Record<string, any>>;
    colMapDefs: Array<{ headerName: string; field: string; headerClass: string }>;
    cleanDetails?: iCleanValues;
    setCleanDetails?: React.Dispatch<React.SetStateAction<iCleanValues>>;
    columnType: string;
    columnName: string;
}

const CleanValues: React.FC<CleanValuesProps> = ({
    mapValues,
    colMapDefs,
    cleanDetails,
    setCleanDetails,
    columnType,
    columnName,
}) => {
    useEffect(() => {
    }, [mapValues, colMapDefs]);

    const isFieldDisabled = (fieldName: string): boolean => {
        const isNumeric = columnType === "float" || columnType === "integer";
        const isDate = columnType === "datetime";
        const isString = columnType === "string" || columnType === "text";

        switch (fieldName) {
            case "regexPattern":
                return !isString;
            case "function":
                return !(isNumeric || isDate);
            case "timezone":
                return !isDate;
            case "fixedValue":
                return false;
            case "cleanStrings":
                return !isString;
            default:
                return true;
        }
    };

    const handleInputChange = (fieldName: string, value: string | boolean) => {
        if (!setCleanDetails) return;

        const newCleanDetails: iCleanValues = {
            [fieldName]: value,
        };

        setCleanDetails(newCleanDetails);
    };

    const cleanString = (str: string): string => {
        if (typeof str !== "string") return str;
        const normalized = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return normalized.replace(/[^\w\s]/g, '');
    };

    const previewCleanedData = useMemo(() => {
        if (!mapValues || mapValues.length === 0 || !columnName) return [];
        
        return mapValues.map((row) => {
            const newRow = { ...row };

            const originalKey = columnName;
            const cleanedKey = `${columnName}_cleaned`;

            let transformedValue = newRow[originalKey];

            if (cleanDetails?.cleanStrings && !isFieldDisabled("cleanStrings")) {
                transformedValue = cleanString(transformedValue);
            }

            if (cleanDetails?.regexPattern && !isFieldDisabled("regexPattern")) {
                try {
                    const regex = new RegExp(cleanDetails.regexPattern, "g");
                    transformedValue = String(transformedValue).replace(regex, "");
                } catch (e) {
                    console.error("Invalid regex pattern:", e);
                }
            } else if (cleanDetails?.function && !isFieldDisabled("function")) {
                try {
                    const func = eval(`(value) => { ${cleanDetails.function} }`);
                    transformedValue = func(transformedValue);
                } catch (e) {
                    console.error("Error evaluating function:", e);
                }
            } else if (cleanDetails?.timezone && !isFieldDisabled("timezone")) {
                try {
                    const date = new Date(transformedValue);
                    const options = { timeZone: cleanDetails.timezone, hour12: false };
                    transformedValue = date.toLocaleString("en-US", options);
                } catch (e) {
                    console.error("Error applying timezone:", e);
                }
            } else if (cleanDetails?.fixedValue && !isFieldDisabled("fixedValue")) {
                transformedValue = cleanDetails.fixedValue;
            }

            newRow[cleanedKey] = transformedValue;
            return newRow;
        });
    }, [mapValues, cleanDetails, columnName]);

    return (
        <>
            <div className="text-xl font-bold">Clean values</div>
            <div className="grid grid-cols-6 gap-4 mt-5 items-center">
                <div className="col-span-2">Apply regex</div>
                <div className="col-span-4">
                    <input
                        type="text"
                        name="regexPattern"
                        placeholder="\s+^[]"
                        className="border border-gray-300 rounded-md p-2 w-full"
                        value={cleanDetails?.regexPattern || ""}
                        onChange={(e) => handleInputChange("regexPattern", e.target.value)}
                        disabled={isFieldDisabled("regexPattern")}
                    />
                </div>
                <div className="col-span-2">Apply function</div>
                <div className="col-span-4">
                    <input
                        type="text"
                        name="function"
                        placeholder="f(x) = {value} ** 6"
                        className="border border-gray-300 rounded-md p-2 w-full"
                        value={cleanDetails?.function || ""}
                        onChange={(e) => handleInputChange("function", e.target.value)}
                        disabled={isFieldDisabled("function")}
                    />
                </div>
                <div className="col-span-2">Change timezone</div>
                <div className="col-span-4">
                    <input
                        type="text"
                        name="timezone"
                        placeholder="Enter timezone"
                        className="border border-gray-300 rounded-md p-2 w-full"
                        value={cleanDetails?.timezone || ""}
                        onChange={(e) => handleInputChange("timezone", e.target.value)}
                        disabled={isFieldDisabled("timezone")}
                    />
                </div>
                <div className="col-span-2">Replace by fixed value</div>
                <div className="col-span-4">
                    <input
                        type="text"
                        name="fixedValue"
                        placeholder="Enter fixed value in the table"
                        className="border border-gray-300 rounded-md p-2 w-full"
                        value={cleanDetails?.fixedValue || ""}
                        onChange={(e) => handleInputChange("fixedValue", e.target.value)}
                        disabled={isFieldDisabled("fixedValue")}
                    />
                </div>
                <div className="col-span-2">Clean strings (remove special chars & unicode)</div>
                <div className="col-span-4">
                    <input
                        type="checkbox"
                        name="cleanStrings"
                        checked={cleanDetails?.cleanStrings || false}
                        onChange={(e) => handleInputChange("cleanStrings", e.target.checked)}
                        disabled={isFieldDisabled("cleanStrings")}
                    />
                </div>
            </div>
            <div className="h-[300px] mt-5">
                <AgGridReact
                    theme={themeQuartz}
                    rowData={previewCleanedData}
                    columnDefs={colMapDefs}
                    defaultColDef={{
                        flex: 1,
                        minWidth: 150,
                        editable: true,
                        resizable: true,
                    }}
                />
            </div>
        </>
    );
};

export default CleanValues;