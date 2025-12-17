import { useMemo } from "react";

const useSubset = (data: Record<string, any>) => {

    const isNumber = (value: string): boolean => {
        return !isNaN(Number(value));
    }

    const isDate = (value: string): boolean => {
        return !isNaN(Date.parse(value));
    }

    const targetColumns = useMemo(() => {
        const columns: string[] = [];
        if (!data.data || data.data.length === 0) {
            return columns;
        }
        data.columns.forEach((column: string) => {
            const sampleValue = data.data[0][column];
            if (isNumber(sampleValue)) {
                columns.push(column);
            }
        });
        return columns;
    }, [data]);

    const dateColumn = useMemo(() => {
        let detectedDateColumn = "";
        if (!data.data || data.data.length === 0) {
            return detectedDateColumn;
        }
        data.columns.forEach((column: string) => {
            const sampleValue = data.data[0][column];
            if (isDate(sampleValue)) {
                detectedDateColumn = column;
            }
        });
        return detectedDateColumn;
    }, [data]);

    return { targetColumns, dateColumn };
};

export default useSubset;