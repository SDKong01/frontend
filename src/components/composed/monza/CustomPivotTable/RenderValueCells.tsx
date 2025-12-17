
import React from "react";
import { ColumnHierarchyNode, ItemTotals } from "@/types/monza/customPivotTable";
import {
    GetComparisonClassFunction,
    GetSiblingsByValueFunction,
    RenderValueCellsProps,
    ComparisonClass,
    SiblingNode
} from "@/types/monza/renderValueCells";

// Utility to safely get nested value from item.totals using path
const getValueByPath = (totals: ItemTotals, path: string[]): number => {
    let current: unknown = totals;
    
    for (const key of path) {
        if (!current || typeof current !== 'object') return 0;
        
        const currentObj = current as Record<string, unknown>;
        if ('children' in currentObj && currentObj.children && typeof currentObj.children === 'object') {
            current = (currentObj.children as Record<string, unknown>)[key];
        } else if (key in currentObj) {
            current = currentObj[key];
        } else {
            return 0;
        }
    }
    
    if (current && typeof current === 'object' && 'value' in current) {
        const value = (current as { value: unknown }).value;
        return typeof value === 'number' ? value : 0;
    }
    
    return 0;
};

// Recursive function to collect only leaf columns
const flattenToLeafColumns = (column: ColumnHierarchyNode): ColumnHierarchyNode[] => {
    if (!column.children || Object.keys(column.children).length === 0) {
        return [column];
    }
    return Object.values(column.children).flatMap(flattenToLeafColumns);
};

const findPrevObjAtSameLevel = (root: ItemTotals, currentPath: string[]): { value: number } | null => {
    if (!Array.isArray(currentPath) || currentPath.length === 0) return null;

    const siblingsPath: string[] = currentPath.slice(0, -1); // path to the parent of the current node
    const currentKey: string = currentPath[currentPath.length - 1] || ''; // the current key like 'Friday' or 'Wk4'

    // Get the parent node
    let parentNode: ItemTotals | { children?: ItemTotals } = root;
    for (const key of siblingsPath) {
        const nodeValue = (parentNode as ItemTotals)[key];
        if (!nodeValue || !nodeValue.children) continue;
        parentNode = nodeValue.children;
    }
    const siblings = Object.values(parentNode.children || {});
        const index: number = siblings.findIndex((child) => child.key?.endsWith(currentKey));
    if (index > 0) {
        // ✅ Found previous sibling at same level
        return siblings[index - 1];
    } else {
        // 🔁 Go up one level and try to get parent's previous sibling
        const parentPath: string[] = currentPath.slice(0, -1); // e.g., ['2019', 'Q1', 'February']
        const parentKey: string = parentPath[parentPath.length - 1] || '';

        const grandParentPath: string[] = currentPath.slice(0, -2); // e.g., ['2019', 'Q1']
        let grandParentNode: ItemTotals | { children?: ItemTotals } = root;
        for (const key of grandParentPath) {
            const nodeValue = (grandParentNode as ItemTotals)[key];
            if (!nodeValue || !nodeValue.children) continue;
            grandParentNode = nodeValue.children;
        }
        const parentSiblings = Object.values((grandParentNode as ItemTotals) || {});
        const parentIndex: number = parentSiblings.findIndex((child) => (child as { name?: string }).name?.endsWith(parentKey));

        if (parentIndex > 0) {
            const prevParentSibling = parentSiblings[parentIndex - 1] as { children?: ItemTotals };
            if (!prevParentSibling?.children || Object.keys(prevParentSibling.children).length === 0) {
                return null;
            }
            return getDeepestLastChild(prevParentSibling);
        } else {
            // Recursively go up
            return findPrevObjAtSameLevel(root, grandParentPath);
        }
    }
};

// 🔽 Recursively gets the deepest last child
const getDeepestLastChild = (node: { children?: ItemTotals; value?: number }): { value: number } | null => {
    if (!node?.children || Object.keys(node.children).length === 0) {
        return node.value !== undefined ? { value: node.value } : null;
    }
    const children = Object.values(node.children || {});
    const lastChild = children[children.length - 1];
    return getDeepestLastChild(lastChild);
};
const getPrevSiblingValue = (obj: Record<string, unknown> | null, currentKey: string, prevObj: { value?: number } | null, totals: ItemTotals, currentPath: string[]): number | null => {
    if (!obj) return null;
    const children = Object.values(obj);
    const index: number = children.map((child) => (child as { key?: string }).key === currentKey).indexOf(true);

    if (index > 0) {
        const prevItem = children[index - 1] as { path?: string[] };
        const prevValue: number = getValueByPath(totals, prevItem.path || []);
        return prevValue;
    } else if (index === 0) {
        const prevSibling = findPrevObjAtSameLevel(totals, currentPath);
        return prevSibling?.value ?? null;
    }

    return null;
};

const getComparisonClass: GetComparisonClassFunction = (value: string | number | undefined, prevValue: string | number | undefined): ComparisonClass => {
    const numValue = typeof value === 'number' ? value : parseFloat(String(value || 0));
    const numPrevValue = typeof prevValue === 'number' ? prevValue : parseFloat(String(prevValue || 0));
    
    if (numPrevValue !== 0 && !isNaN(numPrevValue) && !isNaN(numValue)) {
        if (numValue > numPrevValue) return 'increased';
        if (numValue < numPrevValue) return 'decreased';
    }
    return 'no-change';
};

const getSiblingsByValue: GetSiblingsByValueFunction = (node: Record<string, unknown>, targetValue: string, targetPath: string[]): SiblingNode[] | null => {
    let result: SiblingNode[] | null = null;
    const traverse = (currentNode: Record<string, unknown>): void => {
        if (!currentNode || typeof currentNode !== 'object') return;

        for (const key in currentNode) {
            const child = currentNode[key] as Record<string, unknown> & { children?: Record<string, unknown>; value?: string | number; path?: string[] };

            // Check if current child has children
            if (child.children && Object.keys(child.children).length > 0) {
                for (const subKey in child.children) {
                    const subChild = child.children[subKey] as { value?: string | number; path?: string[] };
                    if (subChild.value === targetValue && JSON.stringify(subChild.path) === JSON.stringify(targetPath)) {
                        // Return all siblings at this level
                        result = Object.values(child.children) as SiblingNode[];
                        return;
                    }
                // Keep searching deeper if needed
                traverse(child.children as Record<string, unknown>);
                    if (result) return;
                }
            }
        }
    };

    traverse(node);
    return result;
};

/**
 * Component to render value cells (<td>) from hierarchical column structure.
 * 
 * @param {Object} props
 * @param {Array} props.columns - The hierarchical column structure.
 * @param {Object} props.item - The current data row object containing `totals`.
 * @param {Function} props.formatValue - Function to format cell values.
 * @param {boolean} props.showComparison - Whether to show comparison styling.
 * @param {Function} props.onCellContextMenu - Optional right-click handler for cells.
 * @param {Function} props.onCellClick - Optional click handler for cells.
 * @param {string} props.selectedCell - Currently selected cell key.
 * @param {Object} props.cellFormatting - Cell formatting configuration.
 * @param {Object} props.cellSizing - Cell sizing configuration.
 */
const RenderValueCells: React.FC<RenderValueCellsProps> = ({ 
  columns, 
  item, 
  formatValue, 
  showComparison = false, 
  onCellContextMenu,
  onCellClick,
  selectedCell,
  cellFormatting,
  cellSizing 
}) => {
    const renderedPaths: Set<string> = new Set();
    const totalKeys: string[] = Object.keys(item.totals || {});
    const cells: (React.ReactElement | null)[] = columns.flatMap((parent: ColumnHierarchyNode) => {
        const currentIndex: number = totalKeys.indexOf(parent.key);
        const prevKey: string | null = currentIndex > 0 ? (totalKeys[currentIndex - 1] || null) : null;
        const prevObj = prevKey ? item.totals?.[prevKey] : null;
        const prevValue: number = prevObj?.value ?? 0;

        // Handle nested children
        if (parent.children && Object.keys(parent.children).length > 0) {
            const leafColumns: ColumnHierarchyNode[] = Object.values(parent.children).flatMap(flattenToLeafColumns);
            return leafColumns.map((leafColumn: ColumnHierarchyNode) => {
                const pathKey: string = leafColumn.path.join("|");
                if (renderedPaths.has(pathKey)) return null;
                renderedPaths.add(pathKey);
                const currentKey: string = leafColumn.path[leafColumn.path.length - 1] || '';
                const siblings = getSiblingsByValue(parent.children as Record<string, unknown>, currentKey, leafColumn.path);
                const prevValue: number | null = getPrevSiblingValue(siblings ? (siblings as unknown as Record<string, unknown>) : (parent.children as Record<string, unknown>), currentKey, prevObj, item.totals, leafColumn?.path);

                const value: number = getValueByPath(item.totals, leafColumn.path);
                const cellKey = `${item.key}-${pathKey}`;
                const isSelected = selectedCell === cellKey;
                const cellStyle = cellFormatting?.formats?.[cellKey]?.styleConfig;

                // Compare current value with previous value to determine trend
                const comparisonClass: ComparisonClass = getComparisonClass(value, prevValue ?? undefined) as ComparisonClass;
                
                // Build dynamic inline styles from cell formatting
                const inlineStyle: React.CSSProperties = {};
                if (cellStyle) {
                  if (cellStyle.fontFamily) inlineStyle.fontFamily = cellStyle.fontFamily;
                  if (cellStyle.fontSize) inlineStyle.fontSize = `${cellStyle.fontSize}px`;
                  if (cellStyle.fontWeight) inlineStyle.fontWeight = cellStyle.fontWeight;
                  if (cellStyle.fontStyle) inlineStyle.fontStyle = cellStyle.fontStyle;
                  if (cellStyle.textDecoration) inlineStyle.textDecoration = cellStyle.textDecoration;
                  if (cellStyle.textColor !== undefined) inlineStyle.color = cellStyle.textColor;
                  if (cellStyle.backgroundColor !== undefined) inlineStyle.backgroundColor = cellStyle.backgroundColor;
                  if (cellStyle.borderTop) inlineStyle.borderTopStyle = cellStyle.borderStyle;
                  if (cellStyle.borderRight) inlineStyle.borderRightStyle = cellStyle.borderStyle;
                  if (cellStyle.borderBottom) inlineStyle.borderBottomStyle = cellStyle.borderStyle;
                  if (cellStyle.borderLeft) inlineStyle.borderLeftStyle = cellStyle.borderStyle;
                  if (cellStyle.borderStyle !== 'none' && (cellStyle.borderTop || cellStyle.borderRight || cellStyle.borderBottom || cellStyle.borderLeft)) {
                    inlineStyle.borderWidth = `${cellStyle.borderWidth || 1}px`;
                  }
                  if (cellStyle.borderColor !== undefined && (cellStyle.borderTop || cellStyle.borderRight || cellStyle.borderBottom || cellStyle.borderLeft)) {
                    inlineStyle.borderColor = cellStyle.borderColor;
                  }
                  if (cellStyle.textAlign) inlineStyle.textAlign = cellStyle.textAlign;
                  if (cellStyle.verticalAlign) inlineStyle.verticalAlign = cellStyle.verticalAlign;
                }
                
                // Apply column width from cellSizing if available
                // Try multiple key formats to match header keys
                let columnWidth = cellSizing?.columnWidths[pathKey]; // Try "2016|Q1|January"
                if (!columnWidth && leafColumn.path) {
                    // Try each individual path part
                    for (const pathPart of leafColumn.path) {
                        columnWidth = cellSizing?.columnWidths[pathPart];
                        if (columnWidth) break;
                    }
                    // Try dash-separated combinations (matching header format)
                    if (!columnWidth) {
                        // Try full path with dashes: "2016-Q1-January"
                        const dashKey = leafColumn.path.join('-');
                        columnWidth = cellSizing?.columnWidths[dashKey];
                        
                        // Try progressive combinations: "2016-Q1", then "2016-Q1-January"
                        if (!columnWidth) {
                            for (let i = 1; i <= leafColumn.path.length; i++) {
                                const partialKey = leafColumn.path.slice(0, i).join('-');
                                columnWidth = cellSizing?.columnWidths[partialKey];
                                if (columnWidth) break;
                            }
                        }
                    }
                }
                if (columnWidth) {
                  inlineStyle.width = `${columnWidth}px`;
                  inlineStyle.minWidth = `${columnWidth}px`;
                  inlineStyle.maxWidth = `${columnWidth}px`;
                }

                return (
                    <td
                        key={cellKey}
                        onClick={() => onCellClick && onCellClick(cellKey)}
                        onContextMenu={(e) => onCellContextMenu && onCellContextMenu(e, String(item.key), String(pathKey))}
                        className={`text-right font-mono font-medium text-sm relative text-gray-900 leading-tight whitespace-nowrap px-4 py-3 border-b border-r border-gray-100 align-middle transition-all duration-200 cursor-pointer max-md:px-3 max-md:py-2 max-md:text-xs ${
                          isSelected ? 'ring-2 ring-blue-500 ring-inset bg-blue-50' : ''
                        } ${showComparison ? (comparisonClass === 'increased' ? 'font-semibold border-l-4 border-l-green-500 bg-green-50 text-green-800' : comparisonClass === 'decreased' ? 'font-semibold border-l-4 border-l-red-500 bg-red-50 text-red-800' : 'font-semibold border-l-4 border-l-gray-500 bg-gray-50 text-gray-800') : ''}`}
                        style={inlineStyle}
                    >
                        <span
                         className="inline-block align-middle flex-1 text-right"
                         style={{ textDecoration: inlineStyle.textDecoration }}
                        >{formatValue(value, cellKey)}</span>
                        {/* Add trend indicator inline */}
                        {showComparison && comparisonClass !== 'no-change' && (
                            <span className={`ml-2 text-xs font-medium px-2 py-1 rounded inline-block align-middle leading-none flex-shrink-0 animate-in slide-in-from-bottom-1 fade-in duration-300 ${comparisonClass === 'increased' ? 'text-green-700 bg-green-100 border border-green-200' : 'text-red-700 bg-red-100 border border-red-200'}`}>
                                {comparisonClass === 'increased' ? '▲' : '▼'}
                            </span>
                        )}
                    </td>
                );
            });
        }

        // Handle top-level leaf columns (like years with no children)
        const pathKey: string = parent.path?.join("|");
        if (renderedPaths.has(pathKey)) return null;
        renderedPaths.add(pathKey);

        // Prevent rendering non-top-level items
        if (parent.level !== 0) return null;
        const totalValue = item.totals?.[parent.key];
        const value: number = typeof totalValue === 'object' && totalValue !== null ? totalValue.value : (totalValue as number) ?? 0;
        const isMember: boolean = typeof totalValue === 'object' && totalValue !== null ? Boolean((totalValue as { allMember?: boolean }).allMember) : false;
        const cellKey = `${item.key}-${parent.key}`;
        const isSelected = selectedCell === cellKey;
        const cellStyle = cellFormatting?.formats?.[cellKey]?.styleConfig;
        
        // Build dynamic inline styles from cell formatting
        const inlineStyle: React.CSSProperties = {};
        if (cellStyle) {
          if (cellStyle.fontFamily) inlineStyle.fontFamily = cellStyle.fontFamily;
          if (cellStyle.fontSize) inlineStyle.fontSize = `${cellStyle.fontSize}px`;
          if (cellStyle.fontWeight) inlineStyle.fontWeight = cellStyle.fontWeight;
          if (cellStyle.fontStyle) inlineStyle.fontStyle = cellStyle.fontStyle;
          if (cellStyle.textDecoration) inlineStyle.textDecoration = cellStyle.textDecoration;
          if (cellStyle.textColor !== undefined) inlineStyle.color = cellStyle.textColor;
          if (cellStyle.backgroundColor !== undefined) inlineStyle.backgroundColor = cellStyle.backgroundColor;
          if (cellStyle.borderTop) inlineStyle.borderTopStyle = cellStyle.borderStyle;
          if (cellStyle.borderRight) inlineStyle.borderRightStyle = cellStyle.borderStyle;
          if (cellStyle.borderBottom) inlineStyle.borderBottomStyle = cellStyle.borderStyle;
          if (cellStyle.borderLeft) inlineStyle.borderLeftStyle = cellStyle.borderStyle;
          if (cellStyle.borderStyle !== 'none' && (cellStyle.borderTop || cellStyle.borderRight || cellStyle.borderBottom || cellStyle.borderLeft)) {
            inlineStyle.borderWidth = `${cellStyle.borderWidth || 1}px`;
          }
          if (cellStyle.borderColor !== undefined && (cellStyle.borderTop || cellStyle.borderRight || cellStyle.borderBottom || cellStyle.borderLeft)) {
            inlineStyle.borderColor = cellStyle.borderColor;
          }
          if (cellStyle.textAlign) inlineStyle.textAlign = cellStyle.textAlign;
          if (cellStyle.verticalAlign) inlineStyle.verticalAlign = cellStyle.verticalAlign;
        }
        
        // Apply column width from cellSizing if available
        const columnWidth = cellSizing?.columnWidths[parent.key];
        if (columnWidth) {
          inlineStyle.width = `${columnWidth}px`;
          inlineStyle.minWidth = `${columnWidth}px`;
          inlineStyle.maxWidth = `${columnWidth}px`;
        }
        
        // Compare current value with previous value to determine trend
        const comparisonClass: ComparisonClass = getComparisonClass(value, prevValue) as ComparisonClass;

        return (
            <td
                id={cellKey}
                key={cellKey}
                onClick={() => onCellClick && onCellClick(cellKey)}
                onContextMenu={(e) => onCellContextMenu && onCellContextMenu(e, String(item.key), String(parent.key))}
                className={`text-right font-mono font-medium text-sm relative text-gray-900 leading-tight whitespace-nowrap px-4 py-3 border-b border-r border-gray-100 align-middle transition-all duration-200 cursor-pointer max-md:px-3 max-md:py-2 max-md:text-xs ${
                  isSelected ? 'ring-2 ring-blue-500 ring-inset bg-blue-50' : ''
                } ${!isMember && showComparison ? (comparisonClass === 'increased' ? 'font-semibold border-l-4 border-l-green-500 bg-green-50 text-green-800' : comparisonClass === 'decreased' ? 'font-semibold border-l-4 border-l-red-500 bg-red-50 text-red-800' : 'font-semibold border-l-4 border-l-gray-500 bg-gray-50 text-gray-800') : ''}`}
                style={inlineStyle}
            >
                <span
                 className="inline-block align-middle flex-1 text-right"
                 style={{ textDecoration: inlineStyle.textDecoration }}
                >{formatValue(value, cellKey)}</span>
                {/* Add trend indicator inline */}
                {!isMember && showComparison && comparisonClass !== 'no-change' && (
                    <span className={`ml-2 text-xs font-medium px-2 py-1 rounded inline-block align-middle leading-none flex-shrink-0 animate-in slide-in-from-bottom-1 fade-in duration-300 ${comparisonClass === 'increased' ? 'text-green-700 bg-green-100 border border-green-200' : 'text-red-700 bg-red-100 border border-red-200'}`}>
                        {comparisonClass === 'increased' ? '▲' : '▼'}
                    </span>
                )}
            </td>
        );
    });

    return <>{cells}</>;
};

export default RenderValueCells;
