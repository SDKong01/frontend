import { useMemo, useCallback } from "react";
import { useDemoContext } from "@/contexts/demoContext";

// TODO: Remove the useDemoContext and replace it with the actual context when available

interface iTransformProps {
    fileName: string;
}

export function useBeautyRenameColumns() {
    const { 
        step, 
        setStep, 
        pushSchemas, 
        pushPreviewData, 
        schemaTransformations, 
        setSchemaTransformations, 
        previewData, 
        schemas, 
        topSchemas, 
        topPreviewData 
    } = useDemoContext();

    const beautyRenameColumns = useCallback(({ fileName }: iTransformProps) => {
        const selectedFilePreview = topPreviewData()?.find((item) => item.fileName === fileName);
        const selectedFileSchema = topSchemas()?.find((item) => item.fileName === fileName);

        let transformationContent = '';

        // Capitalize the first letter of each word in the column names
        const renamedColumns = selectedFileSchema?.schema.map((col: any) => {
            console.log("col", col);
            const newColName = col.column_name
                .toLowerCase()
                .split(" ")
                .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ");
            transformationContent += `${col.column_name} -> ${newColName}\n | `;
            return {
                ...col,
                column_name: newColName
            };
        });

        const newSchema = {
            fileName: fileName,
            schema: renamedColumns ?? []
        };

        const updatedSchemas = schemas.map((schema) =>
            schema.fileName === fileName ? newSchema : schema
        );

        // Update the name columns of the data preview
        const updatedPreviewData = selectedFilePreview?.rows.map((row: any) => {
            const updatedRow: Record<string, any> = {};
            renamedColumns?.forEach((col: any) => {
                const originalColName = selectedFileSchema?.schema.find(
                    (originalCol: any) => originalCol.column_name.toLowerCase() === col.column_name.toLowerCase()
                )?.column_name;
                updatedRow[col.column_name] = row[originalColName || col.column_name];
            });
            return updatedRow;
        });

        const newPreviewData = {
            fileName: fileName,
            colDefs: renamedColumns?.map((col: any) => ({
                headerName: col.column_name,
                field: col.column_name,
                headerClass: "ag-grid-slate bg-slate-50 text-slate-800 font-semibold",
            })) || [],
            rows: updatedPreviewData || [],
        };

        const updatedPreviews = previewData.map((preview) => {
            return preview.fileName === fileName ? newPreviewData : preview;
        });

        pushSchemas(updatedSchemas);
        pushPreviewData(updatedPreviews);

        setSchemaTransformations((prev) => [
            ...prev,
            {
                index: step,
                fileName: fileName,
                transformation: 'Rename Columns',
                beautyContent: transformationContent,
                parameters: { renamedColumns }
            }
        ]);
    }, [step, pushSchemas, pushPreviewData, setSchemaTransformations, previewData, schemas, topSchemas, topPreviewData]);

    return { beautyRenameColumns };
}