import { useMemo } from 'react';
import { cleanupHierarchicalData, filterByPriority } from '@/utilities/xmlParser';
import {
    PivotDataResult,
    HierarchyNode,
    ColumnHierarchyNode,
    FlattenResult,
    RowPath,
    HierarchyTotal
} from '@/types/monza/customPivotTable';
import { ExpandedFieldInfo, FieldInfo } from '@/types/monza/dynamicXmlaService';
import { DimensionLevelInfo, DynamicColumn, LevelInfo, MeasureInfo, ParsedRowData } from '@/types/monza';

interface UsePivotDataProps {
    data: ParsedRowData[];
    rows: ExpandedFieldInfo[];
    columns: ExpandedFieldInfo[];
    values: ExpandedFieldInfo[];
    dynamicColumns: DynamicColumn[];
    selectedRows: FieldInfo[];
    selectedColumns: FieldInfo[];
    cubeInfo: { name: string; dimensionLevels: DimensionLevelInfo[], measures: MeasureInfo[] };
}

export const usePivotData = ({
    data,
    rows,
    columns,
    values,
    dynamicColumns,
    selectedRows,
    selectedColumns,
    cubeInfo
}: UsePivotDataProps): PivotDataResult => {
    return useMemo(() => {
        if (!data || data.length === 0 || values.length === 0) {
            return {
                hierarchicalData: [],
                uniqueColumns: [],
                hierarchicalColumns: [],
                hierarchicalRows: {},
                grouped: {},
                grandTotals: null,
                columnGrouped: {}
            };
        }

        const rowFields = rows;
        const valueField = values[0];
        const colFields = columns;

        // Process all measures when:
        // 1. No columns but have rows (measures become columns)
        // 2. No rows but have columns (measures become rows - show as Grand Total)
        // 3. No rows and no columns with multiple values (measures become columns with Grand Total row)
        const shouldProcessAllMeasures = values.length > 1 && (
            (colFields.length === 0 && rowFields.length > 0) || // Case 1: Rows only
            (rowFields.length === 0 && colFields.length > 0) || // Case 2: Columns only
            (rowFields.length === 0 && colFields.length === 0)  // Case 3: Values only
        );

        // Create a map to store the correct totals for each hierarchy level
        const hierarchyTotals = new Map<string, HierarchyTotal>();
        const firstSelectedRow = selectedRows && selectedRows.length > 0 ? selectedRows[0] : null;

        // Helper function to decode hex-encoded field names consistently with xmlParser.js
        const decodeFieldName = (fieldName: string) => {
            // The pattern is _x followed by 2 hex digits, then the character, then another _x
            let decoded = fieldName;
            let match;
            const regex = /_x([0-9a-fA-F]{2})_/g;

            while ((match = regex.exec(fieldName)) !== null) {
                const hex = match[1] || '';
                const charCode = parseInt(hex, 16);
                const char = String.fromCharCode(charCode);
                // Replace the _xXX_ pattern with the decoded character
                decoded = decoded.replace(`_x${hex}_`, char);
            }
            return decoded;
        };

        // First pass: collect all the data and identify the correct totals for each level
        const processDataItem = (item: ParsedRowData, currentValueField: ExpandedFieldInfo) => {
            const rowPath: RowPath[] = [];
            let currentItemLevel = -1; // Track the deepest level found for this item

            // Build the hierarchy path for this item
            rowFields.forEach((field, index) => {
                let value = null;
                if (field.type === 'dimension') {
                    // For dimensions, look for fields that match this dimension in the data
                    const dimensionName = field.name;
                    const matchingKeys: string[] = Object.keys(item).filter(key =>
                        key.includes(`[${dimensionName}]`) && key.includes('MEMBER_CAPTION')
                    );
                    if (matchingKeys?.length > 0) {
                        // Use the first matching field (usually the highest level)
                        value = (item[matchingKeys[0] as string] as ParsedRowData)?.value;
                    }
                    else if (index === 0) {
                        const allMembers = cubeInfo.dimensionLevels.map(level => level.allMember);
                        const matchingKeys: string[] = Object.keys(item).filter(key =>
                            allMembers.includes(key) || key.startsWith(`All `) || (item[key] as ParsedRowData)?.key?.startsWith(`[Measures]`)
                        );
                        if (matchingKeys?.length > 0) value = 'Grand Total';
                    }
                } else {
                    // For other fields, try to get value using the field's caption/name, then fallback to original name
                    const fieldKey = field.caption || field.name;
                    value = (item[fieldKey] as ParsedRowData)?.value || (item[field.name] as ParsedRowData)?.value;
                }
                if (value === 'N/A' || value === '' || value === null || value === undefined) {
                    return; // Skip this field level
                }
                let originalLevel = null;
                if (firstSelectedRow && firstSelectedRow.name !== field.parentDimension) {
                    const cubeData = cubeInfo.dimensionLevels.find((level: DimensionLevelInfo) => level.name === field.parentDimension);
                    const level = cubeData?.levels.find((level: LevelInfo) => level.name === field.name)?.number;
                    originalLevel = level;
                }

                rowPath.push({ field: field.displayName || field.caption || field.name, value: value as string, level: index, parentDimension: field.parentDimension || '', originalLevel: originalLevel });
                currentItemLevel = index;
            });

            // Process the row even if it doesn't have all levels - this allows parent-level rows to be included
            if (rowFields.length === 0 && rowPath.length === 0) {
                // When no rows are selected, always show "Grand Total" or measure name
                if (colFields.length > 0) {
                    // With columns: Show "Grand Total" for multiple measures, or measure name for single measure
                    const value = values.length > 1 ? 'Grand Total' : (currentValueField?.displayName || currentValueField?.caption || currentValueField?.name || 'Value');
                    rowPath.push({ 
                        field: value, 
                        value: value, 
                        level: 0, 
                        parentDimension: values.length > 1 ? 'Measures' : (currentValueField?.parentDimension || 'Measures'), 
                        originalLevel: 0 
                    });
                } else {
                    // No columns either: Show "Grand Total" for multiple values, or measure name for single value
                    const value = values.length > 1 ? 'Grand Total' : (currentValueField?.displayName || currentValueField?.caption || currentValueField?.name || 'Value');
                    rowPath.push({ field: value, value, level: 0, parentDimension: values.length > 1 ? 'Measures' : (currentValueField?.parentDimension || ''), originalLevel: 0 });
                }
                currentItemLevel = 0;
            }

            // For measures, try to get value using the field's uniqueName or caption/name
            let numValue = 0;
            if (currentValueField?.type === 'measure') {
                // Look for the measure field in the data using uniqueName or caption
                const measureKey = currentValueField?.uniqueName || currentValueField?.caption || currentValueField?.name;
                numValue = item[measureKey] as number || item[currentValueField?.caption] as number || item[currentValueField?.name] as number || 0 as number;
            } else {
                // For non-measures, try to get value using the field's caption/name, then fallback to original name
                const valueFieldKey = currentValueField?.caption || currentValueField?.name;
                numValue = item[valueFieldKey as string] as number || item[currentValueField?.name as string] as number || 0 as number;
            }

            // Build column path for hierarchical columns
            const colPath: RowPath[] = [];
            if (colFields.length > 0) {
                colFields.forEach((field, index) => {
                    let colValue = null;
                    let fieldName = null;
                    if (field.type === 'dimension') {
                        // For dimensions, look for fields that match this dimension in the data
                        const dimensionName = field.name;
                        const matchingKeys = Object.keys(item).filter(key =>
                            key.includes(`[${dimensionName}]`) && key.includes('MEMBER_CAPTION')
                        );

                        if (matchingKeys.length > 0) {
                            colValue = (item[matchingKeys[0] as string] as ParsedRowData)?.value;
                        }
                        const cubeData = cubeInfo.dimensionLevels.find((level: DimensionLevelInfo) => level.name === dimensionName);
                        fieldName = cubeData?.levels.find((level: LevelInfo) => level.number === field.originalLevel)?.name;
                    } else {
                        const fieldKey = field.caption || field.name;
                        colValue = (item[fieldKey] as ParsedRowData)?.value || (item[field.name] as ParsedRowData)?.value;
                    }

                    if (colValue && colValue !== 'N/A' && colValue !== '' && colValue !== null && colValue !== undefined) {
                        colPath.push({ field: fieldName || field.name, value: colValue as string, level: index, parentDimension: field.parentDimension || '', originalLevel: field.originalLevel || index });
                    }
                });
            }

            // Handle column value based on whether we have column dimensions or just measures
            let colValue;
            if (colFields.length > 0) {
                colValue = colPath.length > 0 ? colPath.map(p => p.value).join('|') : 'Total';
            } else {
                // When no column dimensions are selected, use the measure name as the column
                // Support multiple measures
                colValue = currentValueField?.displayName || currentValueField?.caption || currentValueField?.name;
            }

            // Create a key for this specific hierarchy level
            const levelKey = rowPath.map(p => p.value).join('|');
            // Store the value for this specific level
            // When processing multiple measures:
            // - No rows (with or without columns) → "Grand Total" (all measures in one row)
            // - Rows + no columns → append measure name (each measure as separate column)
            const hierarchyKey = (values.length > 1 && rowFields.length === 0) 
            ? `Grand Total` : shouldProcessAllMeasures 
                ? `${levelKey}|${currentValueField?.displayName || currentValueField?.caption || currentValueField?.name}`
                : levelKey;
                
            // For Grand Total row with multiple measures, use a composite key that includes the column (measure name)
            const finalKey = (hierarchyKey === 'Grand Total' && colValue) 
                ? `${hierarchyKey}|${colValue}` 
                : hierarchyKey;

            if (!hierarchyTotals.has(finalKey)) {
                hierarchyTotals.set(finalKey, {
                    path: rowPath,
                    value: numValue,
                    column: colValue as string,
                    columnPath: colPath,
                    level: currentItemLevel // Use the actual deepest level found for this item
                });
            }
        };
        
        // Process each data item with all measures if needed
        data.forEach((item: ParsedRowData) => {
            if (shouldProcessAllMeasures) {
                // Process each measure separately
                values.forEach((measure) => {
                    processDataItem(item, measure);
                });
            } else {
                // Process with the first value field (default behavior)
                processDataItem(item, valueField);
            }
        });

        // Extract column values from the data when columns are selected
        const extractedColumns = new Set<DynamicColumn>();
        // First, check if we have dynamicColumns from the XML parser
        if (dynamicColumns && dynamicColumns.length > 0) {
            dynamicColumns.forEach(col => {
                extractedColumns.add(col);
            });
        } else if (colFields.length === 0 && (rowFields.length > 0 || values.length > 1)) {
            // When no columns are selected but:
            // - rows exist (measures become columns), OR
            // - multiple values with no rows/columns (show measures as columns with Grand Total row)
            values.forEach((measureField) => {
                const measureName = measureField?.displayName || measureField?.caption || measureField?.name || 'Value';
                extractedColumns.add({
                    key: measureName,
                    allMember: false,
                    uniqueKey: measureName,
                    children: [],
                    hasChildren: false
                });
            });
        } else if (colFields.length > 0) {
            // Show all field names that might contain our column dimension
            const allFieldNames = Object.keys(data[0] || {});

            // Look for fields that contain the column dimension values
            colFields.forEach((colField) => {
                if (colField.type === 'dimension') {
                    const dimensionName = colField.name;

                    // Instead of trying to decode complex field names, let's look at the actual data values
                    // We'll look for fields that contain this dimension and extract the values from the data
                    const dimensionFields = allFieldNames.filter(fieldName => {
                        // Check if the field name contains our dimension (after basic decoding)
                        const decodedFieldName = decodeFieldName(fieldName);
                        return decodedFieldName.includes(`[${dimensionName}]`);
                    });

                    // Now extract the actual values from these fields across all data rows
                    dimensionFields.forEach(fieldName => {
                        data.forEach(dataItem => {
                            const value: string = dataItem[fieldName] as string;
                            if (value && value !== 'N/A' && value !== '' && value !== null && value !== undefined) {
                                // Filter out common non-year values
                                if (value !== 'All' &&
                                    value !== '(All)' &&
                                    value !== 'Measures' &&
                                    value !== 'MEMBER_CAPTION' &&
                                    (value as string).length > 0) {

                                    extractedColumns.add({
                                        key: value,
                                        allMember: false,
                                        uniqueKey: value,
                                        children: [],
                                        hasChildren: false
                                    });
                                }
                            }
                        });
                    });
                }
            });
        }

        // Also check if any data items have pipe-separated column values and extract those
        if (data.length > 0 && colFields.length > 0) {
            data.forEach(dataItem => {
                if (dataItem.column && typeof dataItem.column === 'string' && dataItem.column.includes('|')) {
                    // Extract column values from the pipe-separated string
                    const columnValues = dataItem.column.split('|');

                    // For now, we'll use the number of values as a guide for column count
                    // The actual column names should come from the dimension fields above
                    // But if we don't have enough columns, we can create placeholder columns
                    if (extractedColumns.size === 0) {
                        // If no columns were extracted from dimension fields, create placeholder columns
                        columnValues.forEach((_: string, index: number) => {
                            extractedColumns.add({
                                key: `Column_${index + 1}`,
                                uniqueKey: `Column_${index + 1}`,
                                allMember: false,
                                children: [],
                                hasChildren: false
                            });
                        });
                    }
                }
            });
        }

        // Second pass: build the hierarchical structure for rows
        const grouped: Record<string, HierarchyNode> = {};

        // Create a map to store totals for each hierarchy level
        const levelTotals = new Map();
        hierarchyTotals.forEach((levelData) => {
            // Store the total for this specific hierarchy level
            const levelKey = levelData.path.map((p: RowPath) => p.value).join('|');
            levelTotals.set(levelKey, levelData.value);

            let currentLevel = grouped;

            // Navigate to the correct level in the hierarchy
            levelData.path.forEach((pathItem) => {
                if (!currentLevel[pathItem.value]) {
                    const field = rowFields.find((f: FieldInfo) => f.name === pathItem.field);
                    currentLevel[pathItem.value] = {
                        value: pathItem.value,
                        level: pathItem.level,
                        originalLevel: pathItem.originalLevel || 0,
                        field: pathItem.field,
                        parentDimension: field?.parentDimension || field?.name || '',
                        name: pathItem.value,
                        children: {},
                        data: [],
                        totals: {},
                        isExpanded: false, // Track expansion state
                        hasChildren: false // Track if this node has children
                    };
                }

                // Assign the total only if this pathItem is the *last* element of the levelData.path
                // This ensures the total is assigned to the node that corresponds to the actual data point from XML
                if (pathItem.level === levelData.level) {
                    if (colFields.length > 0 && extractedColumns.size > 0) {
                        // When columns are selected, we need to extract the actual values from the data
                        // Look for the measure values in the original data for this row
                        const matchingDataItem = rowFields.length > 0 ? data.find(item => {
                            // Check if this item matches the row path
                            return levelData.path.every((pathItem) => {
                                const fieldKey = pathItem.field;
                                if (pathItem.value === 'Grand Total') {
                                    return true;
                                }
                                return (item[fieldKey as string] as ParsedRowData)?.value === pathItem.value;
                            });
                        }) : data[0];

                        if (matchingDataItem) {
                            // Check if the data item has a column field with pipe-separated values
                            if (matchingDataItem.column && typeof matchingDataItem.column === 'string' && matchingDataItem.column.includes('|')) {
                                // Parse the pipe-separated values from the column field
                                const columnValues: string[] = matchingDataItem.column.split('|');

                                // First, map the parent column values (like 2016, 2017, etc.)
                                Array.from(extractedColumns).forEach((colValue, index) => {
                                    if (columnValues[index] !== undefined) {
                                        const columnValue = parseFloat(columnValues[index]);
                                        if (!isNaN(columnValue)) {
                                            // Use the key property if colValue is an object, otherwise use the value directly
                                            const colKey = colValue?.key || colValue;
                                            // @ts-expect-error - currentLevel is dynamically built, key access is safe
                                            currentLevel[pathItem.value].totals[colKey] = columnValue;

                                        }
                                    }
                                });
                            } else {
                                // Fallback to the old logic for backward compatibility
                                extractedColumns.forEach((colValue) => {
                                    // Since we now store data with simplified column names, look for the column value directly
                                    // First try to find the exact column name (e.g., "2016")
                                    const colKey = colValue.key || colValue;
                                    let column = matchingDataItem[colKey as string];

                                    // If not found directly, fallback to the old decoding logic for backward compatibility
                                    if ((column as ParsedRowData)?.value === undefined || (column as ParsedRowData)?.value === null) {
                                        const measureKey = valueField?.uniqueName || valueField?.caption || valueField?.name;
                                        const columnFieldKey = Object.keys(matchingDataItem).find(key => {
                                            // Decode the field name to check if it contains our column value and measure
                                            const decodedKey = decodeFieldName(key);
                                            return decodedKey.includes(`[${colFields[0]?.name}]`) &&
                                                decodedKey.includes(`[${colKey}]`) &&
                                                decodedKey.includes('[Measures]') &&
                                                decodedKey.includes(measureKey as string);
                                        });
                                        if (columnFieldKey) {
                                            column = { value: matchingDataItem[columnFieldKey] };
                                        }
                                    }

                                    if ((column as ParsedRowData)?.value !== undefined && (column as ParsedRowData)?.value !== null) {
                                        // @ts-expect-error - currentLevel is dynamically built, key access is safe
                                        currentLevel[pathItem.value].totals[colKey as string] = column as ParsedRowData;
                                    }
                                });
                            }
                        }
                    } else {
                        // Original logic for when no columns are selected
                        // @ts-expect-error - currentLevel is dynamically built, key access is safe
                        currentLevel[pathItem.value].totals[levelData.column] = levelData.value;
                    }
                }

                currentLevel[pathItem.value]?.data?.push({
                    path: levelData.path,
                    value: levelData.value,
                    column: levelData.column
                });

                currentLevel = currentLevel[pathItem.value]?.children || {};
            });
        });

        // Mark nodes that have children
        const markNodesWithChildren = (node: HierarchyNode) => {
            if (Object.keys(node.children || {}).length > 0) {
                node.hasChildren = true;
                Object.values(node.children).forEach(markNodesWithChildren);
            } else {
                node.hasChildren = false;
            }
        };

        Object.values(grouped).forEach(markNodesWithChildren);

        // Build hierarchical structure for columns
        const columnGrouped: Record<string, ColumnHierarchyNode> = {};

        if (colFields.length > 0 && extractedColumns.size > 0) {
            // When columns are selected, build column hierarchy from extracted column values
            // Sort the extracted columns to ensure consistent ordering
            const sortedColumns = Array.from(extractedColumns).sort((a, b) => {
                // Try to sort numerically if possible (for years)
                const numA = parseInt(a.key);
                const numB = parseInt(b.key);
                if (!isNaN(numA) && !isNaN(numB)) {
                    return numA - numB;
                }
                if (a.allMember !== b.allMember) {
                    return a.allMember ? 1 : -1;
                }
                // Fallback to string comparison
                return (a.key).localeCompare(b.key);
            });

            // Recursive function to build column hierarchy for all levels
            const buildColumnHierarchy = (colValue: DynamicColumn, level = 0, parentPath: string[] = []) => {
                const colKey: string = colValue.key;
                const currentPath: string[] = [...parentPath, colKey];
                const field = colFields.find((f: FieldInfo) => f.sqlField === colValue.uniqueKey);
                const cubeData = cubeInfo.dimensionLevels.find((level: DimensionLevelInfo) => level.name === field?.dimension);
                const measures = cubeInfo.measures.map(m => m.name);

                const isMeasures = field?.parent === 'Measures';
                const originalLevel = field?.originalLevel === -1 ||
                    (isMeasures && measures.includes(field?.name)) ? field?.mdxPath?.length ? field?.mdxPath?.length - 1 : 0
                    : field?.originalLevel;

                const hierarchyInfo = cubeData?.levels.find((level: LevelInfo) => (level.number) === originalLevel);
                const fieldName = originalLevel === 0 ? cubeData?.allMember : hierarchyInfo?.name;

                const result = {
                    key: colKey,
                    allMember: colValue?.allMember || false,
                    value: colKey,
                    level: level,
                    field: fieldName || 'Column',
                    children: {},
                    data: [],
                    path: currentPath,
                    isLeaf: true,
                    parentDimension: field?.dimension || colFields[0]?.name || '',
                    mdxData: {
                        path: field?.mdxPath || [],
                        level: originalLevel || 0,
                    },
                    isMeasures: isMeasures,
                };

                // Check if this column has children and build them recursively
                if (colValue.children && Object.keys(colValue.children).length > 0) {
                    result.isLeaf = false;
                    Object.keys(colValue.children).forEach(childKey => {
                        // @ts-expect-error - colValue.children is dynamically built, key access is safe
                        result.children[childKey] = buildColumnHierarchy(colValue.children[childKey], level + 1, currentPath);
                    });
                }

                return result;
            };

            // Build the complete hierarchy for each top-level column
            sortedColumns.forEach((colValue, index) => {
                columnGrouped[index] = buildColumnHierarchy(colValue, 0, []);
            });
        } else {
            // Fallback to the original logic for when no columns are selected
            hierarchyTotals.forEach((levelData) => {
                if (levelData.columnPath && levelData.columnPath.length > 0) {
                    let currentLevel = columnGrouped;

                    levelData.columnPath.forEach((pathItem) => {
                        if (!currentLevel[pathItem.value]) {
                            // @ts-expect-error - currentLevel is dynamically built, key access is safe
                            currentLevel[pathItem.value] = {
                                value: pathItem.value,
                                level: pathItem.level,
                                field: pathItem.field,
                                children: {}
                            };
                        }

                        // @ts-expect-error - currentLevel is dynamically built, key access is safe
                        currentLevel[pathItem.value]?.data?.push({
                            path: levelData.columnPath,
                            value: levelData.value,
                            rowKey: levelData.path.map(p => p.value).join('|')
                        });
                        currentLevel = (currentLevel as Record<string, ColumnHierarchyNode>)[pathItem.value].children;
                    });
                }
            });
        }

        // Convert to flat array with hierarchy info for rows
        const flattenHierarchy = (node: Record<string, HierarchyNode>, parentPath: string[] = []): FlattenResult<HierarchyNode> => {
            const result: FlattenResult<HierarchyNode> = [];
            if (!node || typeof node !== 'object') {
                return result;
            }

            // First, identify which nodes are children of others to avoid duplicates
            const childValues = new Set<string>();

            // Find all values that appear as children of other nodes
            Object.values(node).forEach(item => {
                if (item.children && Object.keys(item.children).length > 0) {
                    Object.keys(item.children).forEach(childKey => {
                        childValues.add(childKey);
                    });
                }
            });

            Object.values(node).forEach(item => {
                if (!item || typeof item !== 'object') {
                    return;
                }

                const currentPath = [...parentPath, item.value];
                const flattenedItem = {
                    ...item,
                    path: currentPath,
                    key: currentPath.join('|'),
                    isLeaf: Object.keys(item.children || {}).length === 0,
                    totals: item.totals || {},
                    isExpanded: item.isExpanded || false,
                    hasChildren: item.hasChildren || false
                };

                // Only include items that are:
                // 1. Not children of other items (to avoid duplicates at top level)
                // 2. OR are at a deeper level (children of expanded parents)
                const isTopLevelChild = parentPath.length === 0 && childValues.has(item.value);
                const shouldInclude = !isTopLevelChild;

                if (shouldInclude) {
                    result.push(flattenedItem);
                }

                if (item.children && Object.keys(item.children).length > 0) {
                    result.push(...flattenHierarchy(item.children, currentPath));
                }
            });
            return result;
        };

        // Convert to flat array with hierarchy info for columns
        const flattenColumnHierarchy = (node: Record<string, ColumnHierarchyNode>, parentPath: string[] = []): FlattenResult<ColumnHierarchyNode> => {
            const result: FlattenResult<ColumnHierarchyNode> = [];
            if (!node || typeof node !== 'object') {
                return result;
            }

            Object.values(node).forEach(item => {
                if (!item || typeof item !== 'object') {
                    return;
                }

                const currentPath = [...parentPath, item.value];
                const flattenedItem = {
                    ...item,
                    path: currentPath,
                    key: currentPath.join('|'),
                    isLeaf: Object.keys(item.children || {}).length === 0
                };
                result.push(flattenedItem);

                if (item.children && Object.keys(item.children).length > 0) {
                    result.push(...flattenColumnHierarchy(item.children, currentPath));
                }
            });
            return result;
        };

        const hierarchicalData = flattenHierarchy(grouped).filter(item =>
            item.value !== 'N/A' && item.value !== '' && item.value !== null && item.value !== undefined && item.value !== 'Grand Total'
        );
        const hierarchicalColumns = flattenColumnHierarchy(columnGrouped).filter(item =>
            item.value !== 'N/A' && item.value !== '' && item.value !== null && item.value !== undefined
        );

        // Handle case where no column dimensions are selected (only measures)
        let finalHierarchicalColumns = hierarchicalColumns;
        let uniqueColumns = hierarchicalColumns.length > 0
            ? hierarchicalColumns.map(col => col.key)
            : [];

        if (colFields.length === 0 && values.length > 0) {
            // When no column dimensions are selected, create columns for each measure
            finalHierarchicalColumns = values.map((valueField) => ({
                value: valueField.displayName || valueField.caption || valueField.name,
                level: 0,
                field: valueField.displayName || valueField.caption || valueField.name,
                path: [valueField.displayName || valueField.caption || valueField.name],
                key: valueField.displayName || valueField.caption || valueField.name,
                parentDimension: valueField.parentDimension || '',
                isLeaf: true,
                data: [],
                children: {},
                allMember: false,
                isMeasures: false,
            }));
            uniqueColumns = finalHierarchicalColumns.map(col => col.key);
        } else if (hierarchicalColumns.length === 0) {
            // Fallback to 'Total' when no columns are available
            uniqueColumns = ['Total'];
        }

        // Clean up hierarchical data to remove duplicate items from parent levels
        // when they exist in more detailed child levels
        const cleanedGrouped = cleanupHierarchicalData(grouped);
        const priorityOrder = selectedColumns.map(col => col.name);
        const cleanedColumns = filterByPriority(finalHierarchicalColumns, priorityOrder);
        const { ['Grand Total']: grandTotals = null, ...cleanedGroupedWithoutGrandTotal } = cleanedGrouped;

        return {
            hierarchicalData,
            uniqueColumns,
            hierarchicalColumns: cleanedColumns,
            hierarchicalRows: cleanedGroupedWithoutGrandTotal, // Use cleaned grouped structure
            grouped: cleanedGroupedWithoutGrandTotal, // Use cleaned grouped structure
            grandTotals,
            columnGrouped // Include columnGrouped in the return value
        };
    }, [data, cubeInfo, values]);
};
