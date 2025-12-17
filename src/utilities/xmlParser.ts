import { DimensionMap, FieldInfo, XMLFieldInfo } from '@/types/monza/dynamicXmlaService';
import {
    ParsedField,
    HierarchyMetadata,
    LevelMetadata,
    DynamicColumn,
    DimensionAndMember,
    ParsedRowData,
    ParsedDataResult,
    CubeInfo,
    NodeMap
} from '@/types/monza/utils';
import { ColumnHierarchyNode, HierarchyNode } from '@/types/monza';

export const parseAndFormatScientific = (value: string | number, format: boolean = true): string | number => {
    if (typeof value !== 'string' && typeof value !== 'number') return 'Invalid input';

    const number = Number(value);

    if (isNaN(number)) {
        console.error('❌ Failed to parse number:', value);
        return '0.00'; // or return value;
    }
    if (!format) return number;

    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(number);
}

// Build hierarchy using cubeInfo level information
function nestByHierarchyWithCubeInfo(data: Record<string, NodeMap>, cubeInfo: CubeInfo): Record<string, NodeMap> {
    const result: Record<string, NodeMap> = {};
    
    // Validate cubeInfo has dimensionLevels
    if (!cubeInfo || !cubeInfo.dimensionLevels || cubeInfo.dimensionLevels.length === 0) {
        // Fallback to empty result if cubeInfo is invalid
        return result;
    }
    
    // Group nodes by dimension
    const nodesByDimension: Record<string, Array<{ fieldKey: string, node: NodeMap }>> = {};
    
    for (const fieldKey in data) {
        if (fieldKey.includes('[MEMBER_CAPTION]')) continue;
        const node = data[fieldKey];
        const dimension = (node.dimension as string) || '';
        
        if (!dimension) {
            // If no dimension info, add directly to result (might be measures or other fields)
            result[fieldKey] = { ...node };
            continue;
        }
        
        if (!nodesByDimension[dimension]) {
            nodesByDimension[dimension] = [];
        }
        
        nodesByDimension[dimension].push({ fieldKey, node });
    }
    
    // For each dimension, build hierarchy based on level numbers
    for (const dimension in nodesByDimension) {
        const nodes = nodesByDimension[dimension];
        
        // Sort by level number (ascending - parents first)
        nodes.sort((a, b) => {
            const levelA = (a.node.levelNumber as number) ?? 999;
            const levelB = (b.node.levelNumber as number) ?? 999;
            return levelA - levelB;
        });
        
        // Build hierarchy: for each node, find its parent and add as child
        for (const { fieldKey, node } of nodes) {
            const levelNumber = (node.levelNumber as number) ?? 999;
            const parentLevelName = node.parentLevelName as string | null | undefined;
            
            // If this is a top-level node (level 0 or no parent), add to result
            if (levelNumber === 0 || !parentLevelName) {
                if (!result[fieldKey]) {
                    result[fieldKey] = { ...node };
                }
            } else {
                // Find parent node by matching: same dimension, parent's levelName matches child's parentLevelName
                const parentNode = nodes.find(n => {
                    const nLevelName = n.node.levelName as string;
                    const nLevelNumber = (n.node.levelNumber as number) ?? 999;
                    return nLevelName === parentLevelName && 
                           nLevelNumber === levelNumber - 1 &&
                           n.fieldKey !== fieldKey;
                });
                
                if (parentNode) {
                    const parentFieldKey = parentNode.fieldKey;
                    // Ensure parent exists in result
                    if (!result[parentFieldKey]) {
                        result[parentFieldKey] = { ...parentNode.node };
                    }
                    // Add child to parent
                    if (!result[parentFieldKey].children) {
                        result[parentFieldKey].children = {};
                    }
                    result[parentFieldKey].children![fieldKey] = { ...node };
                } else {
                    // Parent not found in this row, add as top-level
                    if (!result[fieldKey]) {
                        result[fieldKey] = { ...node };
                    }
                }
            }
        }
    }
    
    return result;
}

function nestByHierarchy(data: Record<string, NodeMap>): Record<string, NodeMap> {
    const result: Record<string, NodeMap> = {};

    // Helper: split key like "[Date].[2016].[Q2]" into ['Date', '2016', 'Q2']
    function splitHierarchy(key: string): string[] {
        // Matches all bracketed parts
        const matches = [...key.matchAll(/\[([^\]]+)\]/g)];
        return matches.map((m: RegExpMatchArray) => m[1]).filter((item): item is string => item !== undefined);
    }

    // Insert node into the tree, creating parents as needed
    function insertNode(pathParts: string[], nodeData: NodeMap): void {
        let currentLevel: Record<string, NodeMap> = result;

        for (let i = 1; i < pathParts.length; i++) {
            const part = pathParts[i] as string;

            if (!currentLevel[part]) {
                currentLevel[part] = {};
            }

            if (i === pathParts.length - 1) {
                // Last part, assign node data except the children container
                Object.assign(currentLevel[part], nodeData);
            } else {
                // Not last part, make sure children container exists
                if (!currentLevel[part].children) {
                    currentLevel[part].children = {};
                }
                currentLevel = (currentLevel[part].children as Record<string, NodeMap>) || {};
            }
        }
    }

    // Process each key-value pair
    for (const key in data) {
        if (key.includes('[MEMBER_CAPTION]')) continue;
        const pathParts = splitHierarchy(key);
        const filteredArr = pathParts.filter(item => item !== "Measures");

        const nodeData = { ...data[key], key };

        // Optional: for display, set 'name' to last part if not already set
        if (!nodeData.name) {
            nodeData.name = filteredArr[filteredArr.length - 1];
        }

        insertNode(filteredArr, nodeData);
    }

    return result;
}

function mergeChildren(nodeMap: Record<string, NodeMap>, nested: Record<string, NodeMap>): Record<string, NodeMap> {
    for (const node in nested) {
        if (nodeMap[node]) {
            // Add children only if they exist in nested
            if (nested[node].children) {
                nodeMap[node].children = nested[node].children;
            }
        }
    }
    return nodeMap;
}

function extractDynamicColumnsFromData(data: ParsedRowData[], selectedColumns: FieldInfo[]): DynamicColumn[] {
    const combinedKeys = new Set<string>();
    const childKeys = new Set<string>();
    
    // Collect all top-level keys
    data.forEach((entry: ParsedRowData) => {
        Object.keys(entry).forEach((k: string) => {
            const entryValue = entry[k];
            if (entryValue && typeof entryValue === 'object' && 'key' in entryValue && entryValue.key) {
                
                // ✅ Defensive: extractDimensionAndMember can return null
                const parsed = extractDimensionAndMember(entryValue.key as string);
                
                // ✅ Skip if parsing failed (e.g., "[sales].[]" with empty member)
                if (!parsed) {
                    return; // continue to next iteration
                }
                
                const { dimension, member } = parsed;
                
                // ✅ Skip if dimension or member is empty/missing
                if (!dimension || !member) {
                    return; // continue to next iteration
                }
                
                // ✅ Skip if dimension not in selected columns
                if (!selectedColumns.map((c: FieldInfo) => c.name).includes(dimension)) {
                    return; // continue to next iteration
                }
                
                if (k !== "_levels" && !k.startsWith("[")) {
                    combinedKeys.add(k);
                }

            }
        });
    });

    // Build all nodes keyed by their key
    const nodeMap = new Map();

    // Helper to build node and track children keys
    function buildNodeAndTrackChildren(key: string, obj: NodeMap): DynamicColumn {
        const childrenNodes = [];

        if (obj.children) {
            for (const childKey in obj.children) {
                childKeys.add(childKey);
                const childNode = buildNodeAndTrackChildren(childKey, obj.children[childKey]);
                childrenNodes.push(childNode);
            }
        }

        const node = {
            key,
            allMember: obj.allMember || false,
            uniqueKey: obj.key,
            children: childrenNodes,
            hasChildren: childrenNodes.length > 0,
        };

        nodeMap.set(key, node);
        return node;
    }

    // Build nodes for all combined keys
    combinedKeys.forEach(year => {
        // Find first data object with this year
        const dataObject = data.find(d => d[year]);
        if (!dataObject) return;

        const yearObj = dataObject[year];
        if (!yearObj) return;

        buildNodeAndTrackChildren(year, yearObj as NodeMap);
    });

    // Filter nodes that are NOT children anywhere — these are top-level nodes
    const topLevelNodes = [];
    for (const [key, node] of nodeMap.entries()) {
        if (!childKeys.has(key)) {
            topLevelNodes.push(node);
        }
    }

    return topLevelNodes;
}

function buildNestedHierarchy(flatData: ParsedRowData): Record<string, NodeMap> {
    const lookup: Record<string, NodeMap> = {};
    const root: Record<string, NodeMap> = {};
    const childrenMap = new Map(); // Track children added to each parent

    // Step 1: Prepare lookup with all nodes
    for (const [label, node] of Object.entries(flatData)) {
        if (!node || typeof node !== 'object' || label === "_levels") continue;

        lookup[label] = {
            ...node,
            label,
            children: node.children ? { ...node.children } : {}
        };
    }

    // Step 2: Build hierarchy
    for (const [label, node] of Object.entries(lookup)) {
        if (!node.key) {
            root[label] = node;
            continue;
        }

        const pathParts = node.key
            .replace(/^\[|\]$/g, "")
            .split("].["); // [Dealer].[Americas].[North America] -> ["Dealer", "Americas", "North America"]

        if (pathParts.length <= 2) {
            root[label] = node;
            continue;
        }

        const parentKeyPath = pathParts.slice(0, -1); // everything except the last part
        const parentLabel = parentKeyPath[parentKeyPath.length - 1];

        const parent = Object.values(lookup).find((item: NodeMap) => {
            if (!item.key) return false;

            const itemParts = item.key.replace(/^\[|\]$/g, "").split("].[");
            return itemParts[itemParts.length - 1] === parentLabel;
        });

        if (parent) {
            // ✅ If adding first real child, remove old measure-type children
            if (!childrenMap.has(parent.label)) {
                parent.children = {}; // clear out measures
                childrenMap.set(parent.label, true);
            }

            if (!parent.children) {
                parent.children = {};
            }
            parent.children[label] = node;
        } else {
            root[label] = node;
        }
    }

    return root;
}

function cleanHierarchy(node: Record<string, ParsedRowData>, measures: string[]) {
    if (!node) return node;

    for (const key in node) {
        const currentNode = node[key];

        if (currentNode && typeof currentNode === 'object' && 'children' in currentNode && currentNode.children) {
            const childKeys = Object.keys(currentNode.children);

            const hasMeasures = childKeys.some(childKey => measures.includes(childKey));
            const hasOtherChildren = childKeys.some(childKey => !measures.includes(childKey));

            if (hasMeasures && hasOtherChildren) {
                // Remove measures from children
                for (const measure of measures) {
                    if (currentNode.children && currentNode.children[measure as string]) {
                        delete currentNode.children[measure as string];
                    }
                }
            }

            // Recursively clean children
            currentNode.children = cleanHierarchy(currentNode.children as Record<string, ParsedRowData>, measures);
        }
    }

    return node;
}

export const cleanupHierarchicalData = (hierarchicalData: Record<string, HierarchyNode>) => {
    const cleanedData: Record<string, HierarchyNode> = {};

    for (const key in hierarchicalData) {
        const current = hierarchicalData[key];
        const children = current.children || {};

        // Find if any child shares the same parentDimension as the current node
        const hasSameParent = Object.values(children).some(
            (child: HierarchyNode) => child.parentDimension === current.parentDimension
        );

        // If any child shares the same parentDimension, keep only those
        let filteredChildren: Record<string, HierarchyNode> = {};
        if (hasSameParent) {
            filteredChildren = Object.fromEntries(
                Object.entries(children).filter(
                    ([, child]: [string, HierarchyNode]) =>
                        child.parentDimension === current.parentDimension
                )
            );
        } else {
            // If no such children exist, keep them all (or you could choose to skip them)
            const minLevel = children && Object.values(children).length > 0 ? Math.min(...Object.values(children).map((item: HierarchyNode) => item.level)) : 0;
            if (Object.values(children).length > 0) {
                filteredChildren = Object.fromEntries(
                    Object.entries(children).filter(
                        ([, child]: [string, HierarchyNode]) =>
                            child.level === minLevel
                    )
                );
            } else {
                filteredChildren = children;
            }
        }

        cleanedData[key] = {
            ...current,
            children: cleanupHierarchicalData(filteredChildren),
        };
    }

    return cleanedData;
};
export const normalizeChildren = (children: Record<string, ColumnHierarchyNode>): ColumnHierarchyNode[] => {
    if (!children) return [];
    if (Array.isArray(children)) return children;
    // if children is an object (like { "0": {...}, "1": {...} }), convert to array
    if (typeof children === 'object') return Object.values(children);
    return [];
}

export const filterByPriority = (nodes: ColumnHierarchyNode[] | Record<string, ColumnHierarchyNode>, priorityOrder: string[]): ColumnHierarchyNode[] => {
    if (!nodes) return [];

    // Convert to array if it's a Record
    const nodeArray = Array.isArray(nodes) ? nodes : Object.values(nodes);
    if (nodeArray.length === 0) return [];

    // Group children by their parentDimension
    const groupedByDimension = nodeArray.reduce((acc: Record<string, ColumnHierarchyNode[]>, node: ColumnHierarchyNode) => {
        if (node.parentDimension && !acc[node.parentDimension]) acc[node.parentDimension] = [];
        if (!node.parentDimension) return acc;
        acc[node.parentDimension].push(node);
        return acc;
    }, {});

    // Find highest priority dimension present
    const presentDimensions = Object.keys(groupedByDimension);
    let highestPriorityDimension = null;
    for (const dim of priorityOrder) {
        if (presentDimensions.includes(dim)) {
            highestPriorityDimension = dim;
            break;
        }
    }

    // If no priority dimension found, keep all nodes
    if (!highestPriorityDimension) return nodeArray;

    // Keep only nodes with highest priority dimension
    const filteredNodes = groupedByDimension[highestPriorityDimension];

    // Recursively apply filter on children
    return filteredNodes.map((node: ColumnHierarchyNode) => {
        const filteredChildren = filterByPriority(normalizeChildren(node.children), priorityOrder);
        const childrenRecord: Record<string, ColumnHierarchyNode> = {};
        filteredChildren.forEach((child, index) => {
            childrenRecord[index.toString()] = child;
        });
        return {
            ...node,
            children: childrenRecord
        };
    });
}

export const removeDimensions = (inputStr: string, dimensionsToRemove: string[]): string => {
    const segments = inputStr.split('.');
    const resultSegments: string[] = [];

    for (let i = 0; i < segments.length; i++) {
        const cleanSeg = segments[i].replace(/\[|\]/g, '');

        if (dimensionsToRemove.includes(cleanSeg)) {
            // Check next segment exists
            const nextSegment = segments[i + 1];
            if (nextSegment) {
                const cleanNext = nextSegment.replace(/\[|\]/g, '');

                // If next segment is 'All' or starts with 'All ' then skip both dimension and member
                if (cleanNext === 'All' || cleanNext.startsWith('All ')) {
                    i++; // skip next segment as well
                    continue;
                } else {
                    // Otherwise skip dimension, keep member
                    resultSegments.push(nextSegment);
                    i++; // skip dimension and move to next after member
                    continue;
                }
            }
            // If no next segment, just skip dimension
            continue;
        }

        // Keep segment if not removed
        resultSegments.push(segments[i]);
    }

    return resultSegments.join('.');
}
export function parsePathToDimensionMap(path: string, dimensions: string[]): DimensionMap {
    // Remove brackets and split path
    const segments = path
        .split('.')
        .map(s => s.replace(/\[|\]/g, '').trim());

    const dimensionMap: DimensionMap = {};
    let currentDimension: string | null = null;

    for (const segment of segments) {
        if (dimensions.includes(segment)) {
            // This segment is a dimension name
            currentDimension = segment;
            if (!dimensionMap[currentDimension]) {
                dimensionMap[currentDimension] = [] as string[];
            }
        } else if (currentDimension) {
            // This segment is a member under current dimension
            dimensionMap[currentDimension].push(segment);
        } else {
            // Member without dimension? Ignore or handle as needed
        }
    }

    return dimensionMap;
}

// Helper function to get level information from cubeInfo based on sqlField path
function getLevelInfoFromCubeInfo(sqlField: string, cubeInfo: CubeInfo): { dimension: string, levelName: string, levelNumber: number, parentLevelName: string | null } | null {
    // Extract dimension and level from sqlField like [Date].[Year].[MEMBER_CAPTION]
    const matches = sqlField.match(/\[([^\]]+)\]/g);
    if (!matches || matches.length < 2) return null;

    const dimensionName = matches[0].replace(/[\[\]]/g, '');
    const levelName = matches[1].replace(/[\[\]]/g, '');

    // Find the dimension in cubeInfo
    const dimensionInfo = cubeInfo.dimensionLevels.find(d => d.name === dimensionName);
    if (!dimensionInfo || !dimensionInfo.levels || dimensionInfo.levels.length === 0) {
        return null;
    }

    // Find the level in the dimension's levels array
    const levelInfo = dimensionInfo.levels.find(l => l.name === levelName);
    if (!levelInfo) {
        return null;
    }

    // Find parent level (level with number - 1)
    const parentLevel = dimensionInfo.levels.find(l => l.number === levelInfo.number - 1);
    const parentLevelName = parentLevel ? parentLevel.name : null;

    return {
        dimension: dimensionName,
        levelName: levelName,
        levelNumber: levelInfo.number,
        parentLevelName: parentLevelName
    };
}

export function findDimensionInfoByName(name: string, path: string, dimensions: string[], isMeasures: boolean, measures: string[], allChildrenAllMembers: string[], tableSqlField: string): { dimension: string, level: number, path: string[] } | null {
    const field = tableSqlField.split('.');
    const fieldName = field[field.length - 1].replace(/\[|\]/g, '');
    const dimensionMap = parsePathToDimensionMap(path, dimensions);

    const entry = Object.entries(dimensionMap).find(([value]) => value.includes(fieldName));
    const parentDimension = entry ? entry[0] : null;

    for (const dimension in dimensionMap) {
        if (dimensionMap[dimension].includes(name)) {
            const path = isMeasures ? dimensionMap[dimension].filter(item => !measures.includes(item) && !item.includes('Measures')) : dimensionMap[dimension];
            const pathWithoutAllChildrenAllMembers = parentDimension && path.some(item => allChildrenAllMembers.includes(item)) ? dimensionMap[parentDimension] : path;
            const dimensionWithoutAllChildrenAllMembers = parentDimension && path.some(item => allChildrenAllMembers.includes(item)) ? parentDimension : dimension;
            const level = path.indexOf(name);
            return { dimension: dimensionWithoutAllChildrenAllMembers, level, path: pathWithoutAllChildrenAllMembers };
        }
    }
    return null;
}

// Utility function to parse XML response and convert to pivot table data
export const parseXmlToPivotData = (xmlString: string, levelsMetadata: Record<string, LevelMetadata[]> = {}, selectedColumns: FieldInfo[] = [], cubeInfo: CubeInfo, isMultiValue: boolean = false): ParsedDataResult => {
    try {
        // Create a DOMParser
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlString, "text/xml");

        // Extract schema information
        const schema = xmlDoc.querySelector('xsd\\:schema, schema');
        const rowType = schema?.querySelector('xsd\\:complexType[name="row"], complexType[name="row"]');

        // Get field definitions
        const fields: XMLFieldInfo[] = [];
        const isMultiColumn = selectedColumns.length > 1;
        const allChildrenDimensions = selectedColumns.slice(1).map(c => c.name);
        const allChildrenAllMembers = (format: boolean = true): string | (string | null)[] => {
            const result = selectedColumns.slice(1).map(col => {
                const dimInfo = cubeInfo.dimensionLevels.find(d => d.name === col.name);
                return dimInfo ? (format ? `[${dimInfo.name}].[${dimInfo.allMember}]` : `${dimInfo.allMember}`) : null;
            }).filter(Boolean);

            return format ? result.join('.') : result;
        };

        const dimensions = cubeInfo.dimensionLevels.map(d => d.name);
        const measures = cubeInfo.measures.map(m => m.name);

        if (rowType) {
            const elements = rowType.querySelectorAll('xsd\\:element, element');
            elements.forEach((element, index) => {
                const name = element.getAttribute('name'); // This is the hex-encoded name from schema
                const sqlField = element.getAttribute('sql:field');
                const type = element.getAttribute('type') || 'string';

                if (name && sqlField) {
                    const isMeasures = sqlField.includes('[Measures]');
                    const sqlFieldWithoutMeasures = isMeasures ? (allChildrenAllMembers() && sqlField.split(".[Measures]")[0].includes(allChildrenAllMembers() as string))
                        ? sqlField.split(".[Measures]")[0].split(`.${allChildrenAllMembers()}`)[0] : sqlField.split(".[Measures]")[0] : sqlField;

                    const sqlFieldWithoutDimensions = removeDimensions(sqlField, allChildrenDimensions);


                    const newSqlField = sqlFieldWithoutDimensions.includes('[MEMBER_CAPTION]') ? sqlFieldWithoutDimensions.replace(/\.\[MEMBER_CAPTION\]$/, '') : sqlFieldWithoutDimensions;

                    const decodedName = extractColumnName(newSqlField, sqlField.includes('[MEMBER_CAPTION]'));
                    const tableSqlField = (isMultiValue && !isMultiColumn) ? sqlFieldWithoutMeasures : (isMultiColumn ? (removeDimensions(sqlFieldWithoutMeasures, allChildrenDimensions)) : sqlFieldWithoutDimensions);

                    const dimensionInfo = findDimensionInfoByName((isMultiValue && !isMultiColumn) ? decodedName?.grandParent || '' : decodedName?.name || '', (isMultiValue && !isMultiColumn) ? sqlFieldWithoutMeasures : sqlField, dimensions, isMeasures, measures, allChildrenAllMembers(false) as string[], tableSqlField);
                    
                    // Get level information from cubeInfo
                    const levelInfoFromCube = getLevelInfoFromCubeInfo(tableSqlField, cubeInfo);
                    
                    // find the level of the field - use cubeInfo level if available, otherwise fallback to path length
                    const segments = newSqlField.split('.').map(s => s.replace(/\[|\]/g, '').trim());
                    const level = levelInfoFromCube ? levelInfoFromCube.levelNumber : (segments.length - 1);

                    const fieldObj = {
                        parent: decodedName.parent,
                        grandParent: decodedName.grandParent,
                        name: decodedName?.name, // This is the decoded name for display
                        originalSqlField: sqlField, // Keep original sqlField
                        sqlField: tableSqlField,
                        type: type,
                        originalName: name, // Add original hex-encoded name
                        dimension: dimensionInfo?.dimension || levelInfoFromCube?.dimension,
                        level: level,
                        originalLevel: levelInfoFromCube?.levelNumber || dimensionInfo?.level,
                        mdxPath: dimensionInfo?.path,
                        levelName: levelInfoFromCube?.levelName,
                        parentLevelName: levelInfoFromCube?.parentLevelName,
                    };

                    fields.push(fieldObj as XMLFieldInfo);
                } else {
                    console.warn(`Element ${index} missing required attributes: name="${name}", sqlField="${sqlField}"`);
                }
            });
        }

        // Extract row data
        const rows: ParsedRowData[] = [];
        const grandTotalRows: ParsedRowData[] = [];
        const rowElements = xmlDoc.querySelectorAll('row');

        // Dynamically identify all hierarchies and their levels using metadata
        const hierarchies: Record<string, HierarchyMetadata> = detectHierarchies(fields, levelsMetadata);
        // Extract dynamic columns from measure fields
        // const dynamicColumns = extractDynamicColumns(fields, selectedColumns);
        rowElements.forEach((rowElement) => {

            const rowData: ParsedRowData = {};
            const rowLevels: Record<string, string> = {};
            let hasData = false;
            let hasDimensionData = false;
            let hasMeasureData = false;
            const measureFields: string[] = [];
            const dimensionFields: string[] = [];

            const nodeMap: Record<string, NodeMap> = {}; // key = field name, value = { value, children }

            structuredClone(fields).forEach((field) => {
                const element = rowElement.querySelector(field.originalName);
                if (!element) return;

                const rawValue = element.textContent;
                const type = element.getAttribute('xsi:type');

                let parsedValue: string | number = rawValue || '';
                if (rawValue) {
                    if (type === 'xsd:double' || type === 'double') {
                        parsedValue = parseAndFormatScientific(rawValue, false) as number;
                        parsedValue = isNaN(parsedValue) ? 0 : parsedValue;
                    } else if (type === 'xsd:int' || type === 'int') {
                        parsedValue = parseInt(rawValue);
                        parsedValue = isNaN(parsedValue) ? 0 : parsedValue;
                    } else if (!isNaN(Number(rawValue)) && (rawValue.includes('E') || rawValue.includes('e') || /^-?\d*\.?\d+$/.test(rawValue))) {
                        parsedValue = parseFloat(rawValue);
                        parsedValue = isNaN(parsedValue) ? rawValue : parsedValue;
                    }
                }

                // Get or create the node for this field
                const fieldKey = field.parent === 'Measures' ? field.grandParent || field.name : field.name;
                const key = field.sqlField;
                if (!nodeMap[fieldKey]) {
                    nodeMap[fieldKey] = {};
                }
                nodeMap[fieldKey].value = parsedValue;
                nodeMap[fieldKey].key = key
                if (!rowData[fieldKey]) {
                    rowData[fieldKey] = { value: parsedValue, key: key };
                }
                
                // Get level information from cubeInfo to determine parent-child relationships
                const levelInfo = getLevelInfoFromCubeInfo(field.sqlField, cubeInfo);
                
                // If it's a child, link it to its parent
                const allMember = cubeInfo.dimensionLevels.map(level => level.allMember);
                const parentDimension = field.sqlField.split('.')[1];
                const isAllMember = allMember.some(member => `[${member}]` === parentDimension)
                const path = field.sqlField
                    .replace(/\[|\]/g, '')  // remove [ and ]
                    .split('.');
                
                // Store level info in nodeMap for later hierarchy building
                if (levelInfo) {
                    nodeMap[fieldKey].levelNumber = levelInfo.levelNumber;
                    nodeMap[fieldKey].levelName = levelInfo.levelName;
                    if (levelInfo.parentLevelName !== null) {
                        nodeMap[fieldKey].parentLevelName = levelInfo.parentLevelName;
                    }
                    nodeMap[fieldKey].dimension = levelInfo.dimension;
                }

                function addPathWithRoot(
                    root: ParsedRowData,
                    fullPath: string[],
                    parsedValue: string | number,
                    key: string
                ) {
                    if (fullPath.length === 0) return;

                    const rootKey = fullPath[0];

                    // If root key doesn't exist, create it without wrapping in `children`
                    if (!root[rootKey]) {
                        root[rootKey] = {};
                    }

                    // Now recursively add the rest of the path inside `children` of rootKey
                    addChildrenPath(root[rootKey] as ParsedRowData, fullPath.slice(1), parsedValue, key);
                }

                function addChildrenPath(
                    node: ParsedRowData,
                    path: string[],
                    parsedValue: string | number,
                    key: string
                ) {
                    if (path.length === 0) return;

                    if (!node.children) {
                        node.children = {};
                    }

                    const currentKey = path[0];

                    if (!node.children[currentKey]) {
                        node.children[currentKey] = {};
                    }

                    if (path.length === 1) {
                        // Last item: assign value and key
                        node.children[currentKey].value = parsedValue;
                        node.children[currentKey].key = key;
                        if (measures.includes(field.name)) {
                            if (!node.children[currentKey].children) {
                                node.children[currentKey].children = {};
                            }
                            node.children[currentKey].children[field.name as string] = {
                                value: parsedValue as string,
                                key: key
                            };
                        }
                    } else {
                        // Recursive call for deeper keys
                        addChildrenPath(node.children[currentKey], path.slice(1), parsedValue, key);
                    }

                    // // Recurse for the next part of the path using the newly created or existing node
                    // addPathRecursive(path, currentIndex + 1, parentNode.children[currentKey], parsedValue, key);
                }
                if (field.parent === 'Measures' && selectedColumns.length === 1) {
                    const rowDataField = rowData[fieldKey] as ParsedRowData;
                    if (!rowDataField.children) {
                        rowDataField.children = {};
                    }
                    rowDataField.children[field.name as string] = {
                        value: parsedValue as string,
                        key: key
                    };
                    if (!nodeMap[fieldKey].children) {
                        nodeMap[fieldKey].children = {};
                    }
                    nodeMap[fieldKey].children[field.name] = {
                        value: parsedValue as string,
                        key: key
                    } as NodeMap;
                }

                if (field.parent && !isAllMember) {
                    if (field.parent === 'Measures') {

                        if (!nodeMap[field.name]) {
                            nodeMap[field.name] = {};
                        }
                        nodeMap[field.name].name = fieldKey;
                        nodeMap[field.name].value = parsedValue;
                        nodeMap[field.name].key = key;
                        rowData[field.name] = { value: parsedValue, key: key };

                        addPathWithRoot(rowData, path.slice(1), parsedValue, key);
                        delete nodeMap[field.name];
                    }
                    if (!nodeMap[key]) {
                        nodeMap[key] = {};
                        nodeMap[key].name = fieldKey;
                        nodeMap[key].value = parsedValue;
                        nodeMap[key].key = key
                        rowData[key] = { value: parsedValue };
                        delete nodeMap[fieldKey];
                    }

                } else {
                    // Top-level fields go directly into rowData
                    if (isAllMember) {
                        nodeMap[fieldKey].allMember = true;
                    }
                    rowData[fieldKey] = nodeMap[fieldKey];
                }

                // Track measures/dimensions
                if (typeof parsedValue === 'number') {
                    hasMeasureData = true;
                    measureFields.push(fieldKey);
                } else {
                    hasDimensionData = true;
                    dimensionFields.push(fieldKey);
                }

                // Level tracking
                if (parsedValue) {
                    const hierarchyInfo = getHierarchyInfo(fieldKey, hierarchies);
                    if (hierarchyInfo) {
                        rowLevels[hierarchyInfo.hierarchy] = hierarchyInfo.level || '';
                        hasData = true;
                    } else if (key?.includes('[Measures]')) {
                        hasData = true;
                    }
                }
            });

            // Use cubeInfo-based hierarchy if we have level information, otherwise fallback to path-based
            const hasLevelInfo = Object.values(nodeMap).some(node => 
                node.levelNumber !== undefined || node.levelName !== undefined
            );
            const nested = hasLevelInfo 
                ? nestByHierarchyWithCubeInfo(nodeMap, cubeInfo)
                : nestByHierarchy(nodeMap);
            mergeChildren(nodeMap, nested);

            // Fallback: if we have any data but hierarchy detection failed, still process the row
            if (Object.keys(rowData).length > 0 && !hasData) {
                hasData = true;
            }

            if (Object.keys(rowData).length > 0 && hasData) {
                // Add level information to the row data
                rowData._levels = rowLevels;
                rows.push(rowData);
            } else {
                // Check if this is a grand total row (ONLY has [Measures] fields, NO hierarchy/dimension fields)
                const hasOnlyMeasures = hasMeasureData && !hasDimensionData && measureFields.length > 0 && dimensionFields.length === 0;
                if (hasOnlyMeasures) {
                    // Check if all measure fields are actually [Measures] fields
                    const allFieldsAreMeasures = measureFields.every(fieldName => fieldName.includes('[Measures]'));

                    if (allFieldsAreMeasures) {
                        // This is a true grand total row (only contains [Measures] fields)
                        rowData._isGrandTotal = true;
                        grandTotalRows.push(rowData);
                    } else {
                        // This row has measure data but not all fields are [Measures], treat as regular data
                        rows.push(rowData);
                    }
                }
            }
        });

        // Filter out rows that are duplicates from higher levels
        // Keep only the most detailed level for each unique combination
        const filteredRows: ParsedRowData[] = [];
        const seenCombinations = new Set<string>();

        rows.forEach((row) => {
            if (!row._levels) return;
            const combinationKey = Object.keys(row._levels)
                .map((hierarchy: string) => {
                    const hierarchyFields = hierarchies[hierarchy];
                    if (!hierarchyFields) return '';

                    const levelName = row._levels![hierarchy];
                    const levelIndex = hierarchyFields.levels.indexOf(levelName || '');

                    return hierarchyFields.levels
                        .slice(0, levelIndex + 1)
                        .map(level => {
                            const field = hierarchyFields.fields.find(f => f.level === level);
                            const valueObj = field ? row[field.name] : null;
                            return valueObj && typeof valueObj === 'object' ? valueObj.value : null;
                        })
                        .filter(value => value !== undefined && value !== null)
                        .join('|');
                })
                .filter(key => key.length > 0)
                .join('||');

            const fullKey = `${combinationKey}|${JSON.stringify(row._levels)}`;

            if (!seenCombinations.has(fullKey)) {
                seenCombinations.add(fullKey);
                filteredRows.push(row);
            }
        });

        const result = (isMultiValue) ? (selectedColumns.length === 1 ?
            filteredRows.map(obj => buildNestedHierarchy(obj as Record<string, ParsedRowData>)) : filteredRows.map(obj => cleanHierarchy(obj as Record<string, ParsedRowData>, measures))) : filteredRows;

        const columns = extractDynamicColumnsFromData(result, selectedColumns);

        return {
            fields,
            data: result,
            // grandTotals: grandTotalRows,
            dynamicColumns: columns
        };
    } catch (error) {
        console.error('Error parsing XML:', error);
        return { fields: [], data: [], dynamicColumns: [] };
    }
};

// Helper function to detect hierarchies and their levels dynamically using metadata
const detectHierarchies = (fields: ParsedField[], levelsMetadata = {}) => {
    const hierarchies: Record<string, HierarchyMetadata> = {};

    fields.forEach((field) => {
        // Skip measure fields - they don't have hierarchies for row grouping
        if (field.sqlField && field.sqlField.includes('[Measures]')) {
            return;
        }

        const fieldToAnalyze = field.sqlField || field.name;

        let hierarchyMatch = null;

        // Pattern 1: [Dimension].[Hierarchy].[MEMBER_CAPTION] or [Dimension].[Hierarchy].[Level]
        hierarchyMatch = fieldToAnalyze.match(/\[([^\]]+)\]\.\[([^\]]+)\]\.\[([^\]]+)\]/);
        if (hierarchyMatch) {
            // Check if the third part is MEMBER_CAPTION, which indicates a level field
            if (hierarchyMatch[3] === 'MEMBER_CAPTION') {
                // This is a level field, extract the hierarchy info
                hierarchyMatch = [hierarchyMatch[0], hierarchyMatch[1], hierarchyMatch[2], hierarchyMatch[2]];
            }
        }

        if (!hierarchyMatch) {
            // Pattern 2: [Dimension].[Hierarchy]
            hierarchyMatch = fieldToAnalyze.match(/\[([^\]]+)\]\.\[([^\]]+)\]/);
            if (hierarchyMatch) {
                hierarchyMatch = [hierarchyMatch[0], hierarchyMatch[1], hierarchyMatch[2], hierarchyMatch[2]];
            }
        }

        if (!hierarchyMatch) {
            // Pattern 3: [Dimension]
            hierarchyMatch = fieldToAnalyze.match(/\[([^\]]+)\]/);
            if (hierarchyMatch) {
                hierarchyMatch = [hierarchyMatch[0], hierarchyMatch[1], hierarchyMatch[1], hierarchyMatch[1]];
            }
        }

        if (hierarchyMatch) {
            const [, dimension, hierarchy, level] = hierarchyMatch;
            const hierarchyKey = `${dimension}.${hierarchy}`;

            if (!hierarchies[hierarchyKey]) {
                hierarchies[hierarchyKey] = {
                    dimension: dimension || '',
                    hierarchy: hierarchy || '',
                    fields: [],
                    levels: []
                };
            }

            hierarchies[hierarchyKey].fields.push({
                name: field.name,
                level: level || '',
                field
            });

            if (!hierarchies[hierarchyKey].levels.includes(level || '')) {
                hierarchies[hierarchyKey].levels.push(level || '');
            }
        }
    });

    // Sort levels within each hierarchy using metadata LEVEL_NUMBER
    Object.keys(hierarchies).forEach(hierarchyKey => {
        const hierarchy = hierarchies[hierarchyKey];
        hierarchy?.levels.sort((a, b) => {
            // Use metadata to get level numbers if available
            const levelOrder = getLevelOrderFromMetadata(hierarchy.dimension, hierarchy.hierarchy, levelsMetadata);
            const aIndex = levelOrder.findIndex(level => level.name === a);
            const bIndex = levelOrder.findIndex(level => level.name === b);

            if (aIndex !== -1 && bIndex !== -1) {
                // Sort by level number from metadata
                return levelOrder[aIndex].number - levelOrder[bIndex].number;
            }

            // Fallback to alphabetical if no metadata available
            return a.localeCompare(b);
        });
    });

    return hierarchies;
};

// Helper function to get hierarchy information for a field
const getHierarchyInfo = (fieldName: string, hierarchies: Record<string, HierarchyMetadata>) => {
    const field = Object.values(hierarchies).flatMap(h => h.fields).find(f => f.name === fieldName);
    if (!field) {
        return null;
    }

    const fieldToAnalyze = field.field.sqlField || fieldName;

    let hierarchyMatch = null;
    hierarchyMatch = fieldToAnalyze.match(/\[([^\]]+)\]\.\[([^\]]+)\]\.\[([^\]]+)\]/);
    if (hierarchyMatch) {
        // Check if the third part is MEMBER_CAPTION, which indicates a level field
        if (hierarchyMatch[3] === 'MEMBER_CAPTION') {
            // This is a level field, extract the hierarchy info
            hierarchyMatch = [hierarchyMatch[0], hierarchyMatch[1], hierarchyMatch[2], hierarchyMatch[2]];
        }
    }

    if (!hierarchyMatch) {
        // Pattern 2: [Dimension].[Hierarchy]
        hierarchyMatch = fieldToAnalyze.match(/\[([^\]]+)\]\.\[([^\]]+)\]/);
        if (hierarchyMatch) {
            hierarchyMatch = [hierarchyMatch[0], hierarchyMatch[1], hierarchyMatch[2], hierarchyMatch[2]];
        }
    }

    if (!hierarchyMatch) {
        // Pattern 3: [Dimension]
        hierarchyMatch = fieldToAnalyze.match(/\[([^\]]+)\]/);
        if (hierarchyMatch) {
            hierarchyMatch = [hierarchyMatch[0], hierarchyMatch[1], hierarchyMatch[1], hierarchyMatch[1]];
        }
    }

    if (hierarchyMatch) {
        const [, dimension, hierarchy, level] = hierarchyMatch;
        const hierarchyKey = `${dimension}.${hierarchy}`;

        if (hierarchies[hierarchyKey]) {
            const result = {
                hierarchy: hierarchyKey,
                level,
                dimension,
                hierarchyName: hierarchy
            };
            return result;
        }
    }

    return null;
};

// Helper function to get level order from metadata using LEVEL_NUMBER
const getLevelOrderFromMetadata = (dimension: string, hierarchy: string, levelsMetadata: Record<string, LevelMetadata[]>) => {
    // Look for levels in the metadata that match this dimension and hierarchy
    const hierarchyKey = `${dimension}.${hierarchy}`;

    // Check if we have metadata for this hierarchy
    if (levelsMetadata[hierarchyKey] && Array.isArray(levelsMetadata[hierarchyKey])) {
        // Return levels sorted by their number property
        const sortedLevels = [...levelsMetadata[hierarchyKey]].sort((a, b) => a.number - b.number);
        return sortedLevels;
    }

    // If no specific metadata found, check if we have any levels data
    // This handles the case where levelsMetadata might be a flat array
    if (Array.isArray(levelsMetadata)) {
        const relevantLevels = levelsMetadata.filter(level => {
            // Try to match by dimension and hierarchy names
            // This is a fallback if the metadata structure is different
            return level.dimension === dimension && level.hierarchy === hierarchy;
        });

        if (relevantLevels.length > 0) {
            const sortedLevels = [...relevantLevels].sort((a, b) => a.number - b.number);
            return sortedLevels;
        }
    }

    // Return empty array if no metadata found
    return [];
};

export const extractDimensionAndMember = (sqlField: string) => {
    const matches = sqlField.match(/\[([^\]]+)\]/g);
    if (!matches || matches.length < 2) return null;

    const dimension = matches[0].replace(/[\[\]]/g, '');
    const member = matches[matches.length - 1]?.replace(/[\[\]]/g, '') || '';

    return { dimension, member };
};

function decodeXmlaName(encodedName: string) {
    // Replace all _xHHHH_ with corresponding Unicode char
    return encodedName.replace(/_x([0-9A-Fa-f]{4})_/g, (match, grp) => {
        return String.fromCharCode(parseInt(grp, 16));
    });
}

export const extractColumnName = (sqlField: string, dimension = false) => {
    const decodedName = decodeXmlaName(sqlField);
    const matches = decodedName.match(/\[([^\]]+)\]/g);

    if (matches && matches.length > 0) {
        const cleaned = matches.map(m => m.replace(/[[\]]/g, ""));
        const name = cleaned[cleaned.length - 1];
        const parent = cleaned.length > (dimension ? 1 : 2) ? cleaned[cleaned.length - 2] : null;
        const grandParent = cleaned.length > (dimension ? 2 : 3) ? cleaned[cleaned.length - 3] : null;

        return { name, parent, grandParent };
    }

    return { name: decodedName, parent: null, grandParent: null };
};