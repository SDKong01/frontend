interface iSchema {
    id: string;
    columns: any[];
}

interface iPreview {
    id: string;
    data: any[];
}

interface beautyColumnProps {
    schema: iSchema;
    preview: iPreview;
    last_step: number;
}

interface iTransformDetails {
    id: number;
    type: string;
    params: {
        schema_id: string;
        column_name: string;
        new_column_definition: any;
    };
}

interface responseBeautyColumns {
    newSchema: iSchema;
    newPreview: iPreview;
    transformationSteps: iTransformDetails[];
}

export default function makeBeautyColumns({ schema, preview, last_step }: beautyColumnProps): responseBeautyColumns | null {
    if (!schema || !preview) return null;

    const stepTransformations: { id: number; type: string; params: { schema_id: string; column_name: any; new_column_definition: any; }; }[] = [];

    const beautifyColumnName = (colName: string): string => {
        return colName
            .toLowerCase()
            .replace(/[^a-zA-Z0-9]/g, '_')
            .replace(/_+/g, '_')
            .replace(/^_|_$/g, '')
            .split('_')
            .filter(word => word.length > 0)
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    let stepId = last_step;

    const { columnMapping, enhancedCols } = schema.columns.reduce(
        (acc, col) => {
            const originalName = col.column_name;
            const beautyName = beautifyColumnName(originalName);

            const newTransform = {
                id: stepId++,
                type: 'discovery:update_schema',
                params: {
                    schema_id: schema.id,
                    column_name: originalName,
                    new_column_definition:
                        { ...col, column_name: beautyName }
                }
            }
            stepTransformations.push(newTransform);

            acc.columnMapping[originalName] = beautyName;
            acc.enhancedCols.push({ ...col, column_name: beautyName });

            return acc;
        },
        { columnMapping: {} as Record<string, string>, enhancedCols: [] as any[] }
    );

    const enhancedData = preview.data.map(row => {
        return Object.keys(row).reduce((newRow, key) => {
            const beautyKey = columnMapping[key] || key;
            newRow[beautyKey] = row[key];
            return newRow;
        }, {} as any);
    });

    return {
        newSchema: { id: schema.id, columns: enhancedCols },
        newPreview: { id: preview.id, data: enhancedData },
        transformationSteps: stepTransformations
    };
}