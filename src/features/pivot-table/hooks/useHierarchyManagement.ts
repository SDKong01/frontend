import { useState, useEffect } from 'react';
import { ExpandedFieldInfo, FieldInfo, XMLFieldInfo } from '@/types/monza/dynamicXmlaService';
import { CubeMetadata } from '@/types/monza/dynamicXmlaService';
import { dynamicXmlaService } from '@/services/monza';

interface UseHierarchyManagementProps {
    selectedRows: FieldInfo[];
    selectedColumns: FieldInfo[];
    selectedValues: FieldInfo[];
    fields: XMLFieldInfo[];
    cubeInfo: { name: string; dimensionLevels: Array<{ name: string; levels: Array<{ name: string; number: number }> }> };
}

export const useHierarchyManagement = ({
    selectedRows,
    selectedColumns,
    selectedValues,
    fields,
    cubeInfo
}: UseHierarchyManagementProps) => {
    const [rows, setRows] = useState<ExpandedFieldInfo[]>([]);
    const [columns, setColumns] = useState<ExpandedFieldInfo[]>([]);
    const [values, setValues] = useState<ExpandedFieldInfo[]>([]);
    const [expandableMembers, setExpandableMembers] = useState(new Map());
    const [loadingHierarchy, setLoadingHierarchy] = useState(false);

    // Fetch cube metadata and analyze hierarchy levels
    const fetchAndAnalyzeHierarchy = async () => {
        try {
            setLoadingHierarchy(true);
            const metadata = await dynamicXmlaService.fetchCubeMetadata();

            // Analyze which dimensions have hierarchy levels
            const expandableMap = new Map();

            if (metadata && Array.isArray(metadata)) {
                const cubes = dynamicXmlaService.parseCubeMetadata(metadata);
                if(cubes.length > 0) {
                    const targetCube: CubeMetadata | undefined = cubes.find((cube) => cube.name === (cubeInfo.name || 'Vehicle Sales'));
                    if (targetCube && targetCube.dimensions) {
                        targetCube.dimensions.forEach(dimension => {
                            if (dimension.hierarchies && Array.isArray(dimension.hierarchies)) {
                                dimension.hierarchies.forEach(hierarchy => {
                                    if (hierarchy.levels && Array.isArray(hierarchy.levels) && hierarchy.levels.length > 1) {
                                        // This dimension has multiple levels, so members can be expanded
                                        const key = `${dimension.name}.${hierarchy.name}`;
                                        expandableMap.set(key, {
                                            dimension: dimension.name,
                                            hierarchy: hierarchy.name,
                                            allMemberName: hierarchy.allMember,
                                            levels: hierarchy.levels,
                                            hasChildren: true
                                        });
                                    }
                                });
                            }
                        });
                    }
                }
            }

            setExpandableMembers(expandableMap);
        } catch (error) {
            console.error('Error fetching hierarchy metadata:', error);
        } finally {
            setLoadingHierarchy(false);
        }
    };

    // Get the top-level hierarchy name for a dimension
    const getTopLevelName = (dimensionName: string) => {
        if (!expandableMembers.size) {
            // If hierarchy info is not available yet, try to construct a reasonable top-level name
            const fallbackName = `All ${dimensionName}`;
            return fallbackName;
        }
        // Find the hierarchy info for this dimension
        // Try exact match first
        for (const [key, value] of expandableMembers.entries()) {
            if (key.startsWith(`${dimensionName}.`)) {
                // Return the first level name as the top level
                if (value.levels && value.levels.length > 0) {
                    const topLevelName = value.allMemberName || value.levels[0].name;
                    return topLevelName;
                }
            }
        }

        // Try case-insensitive match if exact match failed
        for (const [key, value] of expandableMembers.entries()) {
            const keyDimension = key.split('.')[0];
            if (keyDimension.toLowerCase() === dimensionName.toLowerCase()) {
                if (value.levels && value.levels.length > 0) {
                    const topLevelName = value.levels[0].name;
                    return topLevelName;
                }
            }
        }

        // Fallback: try to construct a reasonable top-level name
        const fallbackName = `All ${dimensionName}`;
        return fallbackName;
    };

    // Auto-set selected fields when they are provided
    useEffect(() => {
        if (selectedRows.length > 0) {
            // Auto-expand dimensions to include all their hierarchy levels
            const expandedRows: ExpandedFieldInfo[] = [];
            for (const field of selectedRows) {
                if (field.type === 'dimension') {
                    // For dimensions, we need to find all levels in the fields array
                    const dimensionName = field.name;
                    const dimensionLevels = fields.filter(f =>
                        (f.type === 'string' || f.type === 'xsd:string') &&
                        f.sqlField &&
                        f.sqlField.includes(`[${dimensionName}]`)
                    );

                    // Only add the levels, not the dimension itself to avoid duplicates
                    dimensionLevels.forEach(level => {
                        expandedRows.push({
                            ...level,
                            caption: level.name,
                            cardinality: 0,
                            hasIssue: false,
                            uniqueName: level.name,
                            type: 'dimension',
                            displayName: level.name,
                            parentDimension: dimensionName,
                            parent: dimensionName
                        });
                    });
                } else {
                    // For non-dimensions, add as is
                    expandedRows.push({
                        ...field,
                        displayName: field.caption || field.name,
                        parent: field.dimension || ''
                    });
                }
            }

            setRows(expandedRows);
        }else{
            setRows([]);
        }

        if (selectedColumns.length > 0) {
            // Auto-expand dimensions to include all their hierarchy levels for columns
            const expandedColumns = [];
            for (const field of selectedColumns) {
                if (field.type === 'dimension') {
                    // For dimensions, we need to find all levels in the fields array
                    const dimensionName = field.name;
                    const dimensionLevels = fields.filter(f =>
                        (f.type === 'string' || f.type === 'xsd:string') &&
                        f.dimension === dimensionName
                    );
                    // Only add the levels, not the dimension itself to avoid duplicates
                    dimensionLevels.forEach(level => {
                        expandedColumns.push({
                            ...level,
                            displayName: level.name,
                            cardinality: 0,
                            hasIssue: false,
                            uniqueName: level.name,
                            type: 'dimension',
                            parentDimension: dimensionName,
                            parent: dimensionName
                        });
                    });
                } else {
                    // For non-dimensions, add as is
                    expandedColumns.push({
                        ...field,
                        displayName: field.caption || field.name,
                        parent: field.dimension || ''
                    });
                }
            }

            setColumns(expandedColumns);
        }else{
            setColumns([]);
        }
        if (selectedValues.length > 0) {
            const valuesWithDisplayNames = selectedValues.map(field => ({
                ...field,
                displayName: field.caption || field.name, // Use simplified caption
                parent: field.dimension || ''
            }));
            setValues(valuesWithDisplayNames);
        }else{
            setValues([]);
        }

    }, [selectedRows, selectedColumns, selectedValues, fields]);

    // Fetch hierarchy metadata when component mounts or cube name changes
    useEffect(() => {
        if (cubeInfo.name && selectedRows.length > 0) {
            fetchAndAnalyzeHierarchy();
        }

    }, [cubeInfo, selectedRows.length]);

    return {
        rows,
        columns,
        values,
        expandableMembers,
        loadingHierarchy,
        getTopLevelName
    };
};
