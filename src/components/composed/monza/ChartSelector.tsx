'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ChartBar, BarChart3, TrendingUp, PieChart, ChevronUp, ChevronDown, LineChart, Layers, Activity, ArrowDown, ArrowUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import UniversalChart, { ChartDataPoint, ChartConfig } from '@/components/composed/UniversalChart';
import { ParsedRowData, CubeInfo, DynamicColumn } from '@/types/monza/utils';
import { FieldInfo, XMLFieldInfo } from '@/types/monza/dynamicXmlaService';
import { useHierarchyManagement, usePivotData, useChartData } from '@/features/pivot-table/hooks';
import { toast } from '@/hooks/useToast';

export interface ChartType {
  id: string;
  name: string;
  category: string;
  icon: React.ReactNode;
  description: string;
  config: Partial<ChartConfig>;
}

export interface HierarchyLevel {
  level: number;
  mdxLevel: number;
  members: string[];
}

export interface ColumnNode {
  key: string;
  value: string;
  level?: number;
  parentDimension?: string;
  children?: Record<string, ColumnNode>;
  mdxData?: {
    level: number;
    path: string[] | string | null;
  };
  path?: string[] | string;
  allMember?: boolean;
}

export interface DrillDownInfo {
  name: string;
  hierarchy: HierarchyLevel[];
}

export interface LeafNodeInfo {
  dimensionName: string;
  leafValue: string;
  fullPath: string[];
  displayLabel: string;
  canDrillDown: boolean;
  canDrillUp: boolean;
  currentLevel: number;
  maxLevel: number;
  hierarchy: HierarchyLevel[];
  topLevelName?: string;
  columnNode?: ColumnNode;
}

export interface ChartSelectorProps {
  data: ParsedRowData[] | null;
  fields: XMLFieldInfo[];
  selectedRows: FieldInfo[];
  selectedColumns: FieldInfo[];
  selectedValues: FieldInfo[];
  dynamicColumns?: DynamicColumn[];
  cubeInfo: CubeInfo;
  selectedCharts?: Set<string>;
  onSelectedChartsChange?: (charts: Set<string>) => void;
  onDrillDownUpdate?: (dimension: string, name: string, hierarchy: HierarchyLevel[], type: string) => void;
  drillDownDetails?: Map<string, DrillDownInfo>;
}

// Chart type definitions organized by category
const chartTypes: ChartType[] = [
  // Bar Charts
  {
    id: 'bar-vertical',
    name: 'Vertical Bar Chart',
    category: 'Bar Charts',
    icon: <BarChart3 className="w-6 h-6" />,
    description: 'Vertical bar chart for comparing values',
    config: { type: 'bar', orientation: 'vertical' }
  },
  {
    id: 'bar-horizontal',
    name: 'Horizontal Bar Chart',
    category: 'Bar Charts',
    icon: <BarChart3 className="w-6 h-6 rotate-90" />,
    description: 'Horizontal bar chart for comparing values',
    config: { type: 'bar', orientation: 'horizontal' }
  },
  {
    id: 'bar-stacked-vertical',
    name: 'Stacked Vertical Bar',
    category: 'Bar Charts',
    icon: <BarChart3 className="w-6 h-6" />,
    description: 'Stacked vertical bars showing multiple series',
    config: { type: 'stacked-bar', orientation: 'vertical' }
  },
  {
    id: 'bar-stacked-horizontal',
    name: 'Stacked Horizontal Bar',
    category: 'Bar Charts',
    icon: <BarChart3 className="w-6 h-6 rotate-90" />,
    description: 'Stacked horizontal bars showing multiple series',
    config: { type: 'stacked-bar', orientation: 'horizontal' }
  },
  {
    id: 'bar-stacked-100-vertical',
    name: '100% Stacked Vertical Bar',
    category: 'Bar Charts',
    icon: <BarChart3 className="w-6 h-6" />,
    description: '100% stacked vertical bars showing proportions',
    config: { type: 'stacked-bar-100', orientation: 'vertical' }
  },
  {
    id: 'bar-stacked-100-horizontal',
    name: '100% Stacked Horizontal Bar',
    category: 'Bar Charts',
    icon: <BarChart3 className="w-6 h-6 rotate-90" />,
    description: '100% stacked horizontal bars showing proportions',
    config: { type: 'stacked-bar-100', orientation: 'horizontal' }
  },

  // Line Charts
  {
    id: 'line',
    name: 'Line',
    category: 'Line Charts',
    icon: <LineChart className="w-6 h-6" />,
    description: 'Line chart showing trends over time',
    config: { type: 'line', showMarkers: false }
  },
  {
    id: 'line-stacked-100',
    name: '100% Stacked Line',
    category: 'Line Charts',
    icon: <Layers className="w-6 h-6" />,
    description: '100% stacked line chart showing proportions',
    config: { type: 'stacked-line-100', showMarkers: false }
  },
  {
    id: 'line-markers',
    name: 'Line with Markers',
    category: 'Line Charts',
    icon: <Activity className="w-6 h-6" />,
    description: 'Line chart with markers showing trends over time',
    config: { type: 'line', showMarkers: true }
  },
  {
    id: 'line-stacked-100-markers',
    name: '100% Stacked Line with Markers',
    category: 'Line Charts',
    icon: <TrendingUp className="w-6 h-6" />,
    description: '100% stacked line chart with markers showing proportions',
    config: { type: 'stacked-line-100', showMarkers: true }
  },

  // Pie & Donut Charts
  {
    id: 'pie',
    name: 'Pie Chart',
    category: 'Pie Charts',
    icon: <PieChart className="w-6 h-6" />,
    description: 'Circular chart showing proportions',
    config: { type: 'pie' }
  },
  {
    id: 'donut',
    name: 'Donut Chart',
    category: 'Pie Charts',
    icon: <PieChart className="w-6 h-6" />,
    description: 'Donut chart with center hole',
    config: { type: 'donut' }
  },
];

const ChartSelector: React.FC<ChartSelectorProps> = ({
  data,
  fields,
  selectedRows,
  selectedColumns,
  selectedValues,
  dynamicColumns = [],
  cubeInfo,
  selectedCharts: externalSelectedCharts,
  onSelectedChartsChange,
  onDrillDownUpdate,
  drillDownDetails
}) => {
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const [internalSelectedCharts, setInternalSelectedCharts] = useState<Set<string>>(new Set());
  const selectedCharts = externalSelectedCharts !== undefined ? externalSelectedCharts : internalSelectedCharts;
  const setSelectedCharts = (charts: Set<string> | ((prev: Set<string>) => Set<string>)) => {
    const newCharts = typeof charts === 'function' ? charts(selectedCharts) : charts;
    if (onSelectedChartsChange) {
      onSelectedChartsChange(newCharts);
    } else {
      setInternalSelectedCharts(newCharts);
    }
  };
  const [chartHeights, setChartHeights] = useState<Record<string, number>>({});
  const [chartWidths, setChartWidths] = useState<Record<string, number>>({});
  const [resizingChart, setResizingChart] = useState<string | null>(null);
  const [resizeStart, setResizeStart] = useState<{ x: number; y: number; width: number; height: number; maxWidth?: number } | null>(null);
  const [pieChartValues, setPieChartValues] = useState<Record<string, string>>({}); // Store selected series name for each pie chart
  const chartContainerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const gridContainerRef = useRef<HTMLDivElement | null>(null);
  const [drilldownDialog, setDrilldownDialog] = useState<{
    open: boolean;
    legendName: string;
    leafNodes: LeafNodeInfo[];
    selectedLeafIndex?: number;
  } | null>(null);

  // Use the same hooks as CustomPivotTable to process data
  const { rows, columns, values } = useHierarchyManagement({
    selectedRows,
    selectedColumns,
    selectedValues,
    fields,
    cubeInfo
  });

  const pivotData = usePivotData({
    data: data || [],
    rows,
    columns,
    values,
    dynamicColumns,
    selectedRows,
    selectedColumns,
    cubeInfo
  });

  const chartDataFromHook = useChartData(pivotData);

  // Get unique categories
  const categories = useMemo(() => {
    return Array.from(new Set(chartTypes.map(chart => chart.category)));
  }, []);

  // Get charts for selected categories
  const visibleCharts = useMemo(() => {
    if (selectedCategories.size === 0) {
      // If no category selected, show all charts
      return chartTypes;
    }
    return chartTypes.filter(chart => selectedCategories.has(chart.category));
  }, [selectedCategories]);

  // Convert pivot data to multi-series chart data when columns are selected
  const multiSeriesChartData = useMemo(() => {
    if (!pivotData.hierarchicalData || pivotData.hierarchicalData.length === 0) {
      return { series: [], xLabels: [] };
    }

    // Get top-level rows (level 0) for x-axis
    const topLevelRows = pivotData.hierarchicalData.filter(item => item.level === 0);

    if (topLevelRows.length === 0) {
      return { series: [], xLabels: [] };
    }

    // Extract unique column values and track parent-child relationships
    const allColumnValues = new Set<string>();
    const columnToChildrenMap = new Map<string, Set<string>>(); // Track which columns have children
    const columnFullPathMap = new Map<string, string>(); // Map column value to its full path (parent|child format)

    // Get columns from uniqueColumns or hierarchicalColumns
    
    if (pivotData.hierarchicalColumns && pivotData.hierarchicalColumns.length > 0) {
      // Extract column values from hierarchical columns and track parent-child relationships
      // Also track the full path for each column (parent|child format)
      // Map to store all possible keys that might be used in totals
      const columnKeyToValueMap = new Map<string, string>();
      const processedColumns = new Set<string>(); // Track processed columns to avoid duplicates
      const extractColumnValues = (cols: ColumnNode[], parentKey?: string, parentPath?: string): void => {
        cols.forEach(col => {
          // Use col.key if it already has pipe format, otherwise use col.value
          const colKey = col.key || col.value;
          const colValue = col.value || col.key;
          
          // Build full path: if col.key already has pipe format, use it; otherwise build from parentPath
          let fullPath: string = '';
          if (colValue && colValue !== 'All' && colValue !== '(All)') {
            if (colKey && colKey.includes('|')) {
              // Key already has full path format (e.g., "EV|Compact Car")
              fullPath = colKey;
            } else if (parentPath) {
              // Build from parent path
              fullPath = `${parentPath}|${colValue}`;
            } else {
              // Top level, no parent
              fullPath = colValue;
            }
            
            // Use fullPath as the unique identifier to avoid duplicates
            // Check if we've already processed this fullPath
            if (processedColumns.has(fullPath)) {
              // Still need to process children even if this column was already processed
              if (col.children && Object.keys(col.children).length > 0) {
                const currentPath = colKey && colKey.includes('|') ? colKey : (parentPath ? `${parentPath}|${colValue}` : colValue);
                extractColumnValues(Object.values(col.children), fullPath, currentPath);
              }
              return; // Skip adding this column again
            }
            processedColumns.add(fullPath);
            
            // Store the fullPath as the primary identifier
            allColumnValues.add(fullPath);
            columnFullPathMap.set(fullPath, fullPath);
            
            // Also map colKey and colValue to fullPath for lookup
            if (colKey !== fullPath) {
              columnFullPathMap.set(colKey, fullPath);
            }
            if (colValue !== fullPath && colValue !== colKey) {
              columnFullPathMap.set(colValue, fullPath);
            }
            
            // Map all possible keys to the value for lookup
            columnKeyToValueMap.set(colKey, colValue);
            columnKeyToValueMap.set(fullPath, colValue);
            if (colValue !== colKey) {
              columnKeyToValueMap.set(colValue, colValue);
            }
            
            // Track parent-child relationship (use fullPath for consistency)
            if (parentKey) {
              if (!columnToChildrenMap.has(parentKey)) {
                columnToChildrenMap.set(parentKey, new Set());
              }
              columnToChildrenMap.get(parentKey)!.add(fullPath);
            }
          } else {
            // If colValue is invalid, still build fullPath for children processing
            if (colKey && colKey.includes('|')) {
              fullPath = colKey;
            } else if (parentPath) {
              fullPath = `${parentPath}|${colKey}`;
            } else {
              fullPath = colKey;
            }
          }
          
          if (col.children && Object.keys(col.children).length > 0) {
            // Use the full path for the next level
            const currentPath = colKey && colKey.includes('|') ? colKey : (parentPath ? `${parentPath}|${colValue}` : colValue);
            extractColumnValues(Object.values(col.children), fullPath, currentPath);
          }
        });
      };
      extractColumnValues(pivotData.hierarchicalColumns);
    } else {
      // Fallback: extract columns from row totals
      topLevelRows.forEach(row => {
        if (row.totals) {
          Object.keys(row.totals).forEach(key => {
            if (key && key !== 'All' && key !== '(All)') {
              allColumnValues.add(key);
            }
          });
        }
      });
    }

    const allMembers = cubeInfo.dimensionLevels.map(level => level.allMember);
    const allColumnArray = Array.from(allColumnValues).filter(column => !allMembers.includes(column));
    
    // Filter out parent columns that have visible children
    // If a column has children that are also in the columnArray, exclude the parent
    const columnArray = allColumnArray.filter(column => {
      const children = columnToChildrenMap.get(column);
      if (children && children.size > 0) {
        // Check if any of the children are in the columnArray
        const hasVisibleChildren = Array.from(children).some(child => allColumnArray.includes(child));
        // If parent has visible children, exclude the parent
        return !hasVisibleChildren;
      }
      // If no children or children not visible, include the column
      return true;
    });

    // If no columns found, use single series
    if (columnArray.length === 0) {
      return {
        series: [{
          name: selectedValues[0]?.caption || selectedValues[0]?.name || 'Value',
          data: topLevelRows.map(row => {
            const total = Object.values(row.totals || {}).reduce((sum: number, val: unknown) => {
              const numVal = typeof val === 'number' ? val : (typeof val === 'object' && val !== null && 'value' in val ? (val as { value: number }).value : 0);
              return sum + numVal;
            }, 0);
            return total;
          })
        }],
        xLabels: topLevelRows.map(row => row.value || row.name || '')
      };
    }
    // Create series for each column, using full path format (parent|child) for display
    const series = columnArray.map(columnKey => {
      const data = topLevelRows.map(row => {
        // Get value for this column from row totals
        // row.totals structure: 
        // {
        //   "Cars": {
        //     value: 1527988263.65,
        //     key: '[Vehicle].[Cars]',
        //     children: {
        //       "Compact Car": { name: 'Compact Car', value: 752939085.83, key: '...' },
        //       "Luxury Sedan": { name: 'Luxury Sedan', value: 752066045.87, key: '...' }
        //     }
        //   },
        //   "EV": { value: 1129139630.89, key: '[Vehicle].[EV]' }
        // }
        const fullPath = columnFullPathMap.get(columnKey) || columnKey;
        
        interface TotalEntry {
          value?: number;
          children?: Record<string, TotalEntry>;
          [key: string]: unknown;
        }
        
        // Helper function to extract the value from a totals entry
        const extractValue = (entry: unknown): number => {
          if (!entry) return 0;
          if (typeof entry === 'number') return entry;
          if (typeof entry === 'object' && entry !== null && 'value' in entry) {
            const totalEntry = entry as TotalEntry;
            return typeof totalEntry.value === 'number' ? totalEntry.value : 0;
          }
          return 0;
        };
        
        // Helper function to search in nested children structure
        const findInChildren = (parent: TotalEntry | undefined, childName: string): TotalEntry | null => {
          if (!parent || !parent.children) return null;
          return parent.children[childName] || null;
        };
        
        // Helper to traverse deeply nested path in totals (for drilled-down leaf columns)
        const traverseNestedTotals = (
          totals: Record<string, unknown> | undefined,
          pathParts: string[]
        ): TotalEntry | null => {
          if (!totals || pathParts.length === 0) return null;
          
          // Try to find the first part in totals
          let current: TotalEntry | undefined;
          
          // Check all keys (might have different formats)
          for (const [key, value] of Object.entries(totals)) {
            const normalizedKey = key.replace(/[\[\]()]/g, '').trim();
            const normalizedSearch = pathParts[0].replace(/[\[\]()]/g, '').trim();
            
            if (normalizedKey === normalizedSearch || 
                normalizedKey.toUpperCase() === normalizedSearch.toUpperCase()) {
              current = value as TotalEntry;
              break;
            }
          }
          
          if (!current) return null;
          
          // Traverse through remaining parts
          for (let i = 1; i < pathParts.length; i++) {
            if (!current.children) {
              return null;
            }
            
            const part = pathParts[i];
            let found = false;
            
            // Try to find the part in children (with normalization)
            for (const [childKey, childValue] of Object.entries(current.children)) {
              const normalizedChildKey = childKey.replace(/[\[\]()]/g, '').trim();
              const normalizedPart = part.replace(/[\[\]()]/g, '').trim();
              
              if (normalizedChildKey === normalizedPart || 
                  normalizedChildKey.toUpperCase() === normalizedPart.toUpperCase()) {
                current = childValue;
                found = true;
                break;
              }
            }
            
            if (!found) return null;
          }
          
          return current;
        };
        
        // Try different lookup strategies:
        // 1. For drilled-down columns (with pipe separator), try nested traversal FIRST
        if (columnKey.includes('|')) {
          const parts = columnKey.split('|');
          const nestedResult = traverseNestedTotals(row.totals, parts);
          if (nestedResult) {
            return extractValue(nestedResult);
          }
          
          // Also try with fullPath if different
          if (fullPath !== columnKey && fullPath.includes('|')) {
            const fullParts = fullPath.split('|');
            const nestedFullResult = traverseNestedTotals(row.totals, fullParts);
            if (nestedFullResult) {
              return extractValue(nestedFullResult);
            }
          }
        }
        
        // 2. Direct lookup with columnKey (e.g., "Cars", "EV", "Compact Car")
        let columnTotal = row.totals?.[columnKey] as TotalEntry | undefined;
        if (columnTotal) {
          return extractValue(columnTotal);
        }
        
        // 3. If columnKey has pipe separator - try simpler strategies as fallback
        if (columnKey.includes('|')) {
          const parts = columnKey.split('|');
          const lastPart = parts[parts.length - 1]; // "Compact Car"
          const parentPart = parts[0]; // "Cars"
          
          // Try direct lookup with last part (child name)
          columnTotal = row.totals?.[lastPart] as TotalEntry | undefined;
          if (columnTotal) {
            return extractValue(columnTotal);
          }
          
          // Try finding in parent's children
          const parentEntry = row.totals?.[parentPart] as TotalEntry | undefined;
          if (parentEntry?.children) {
            const childEntry = findInChildren(parentEntry, lastPart);
            if (childEntry) {
              return extractValue(childEntry);
            }
          }
        }
        
        // 4. Try fullPath (might be different format)
        if (fullPath !== columnKey) {
          // Direct lookup with fullPath
          columnTotal = row.totals?.[fullPath] as TotalEntry | undefined;
          if (columnTotal) {
            return extractValue(columnTotal);
          }
          
          // If fullPath has pipe separator, try the last part and check parent's children
          if (fullPath.includes('|')) {
            const parts = fullPath.split('|');
            const lastPart = parts[parts.length - 1];
            const parentPart = parts[0];
            
            // Try direct lookup with last part
            columnTotal = row.totals?.[lastPart] as TotalEntry | undefined;
            if (columnTotal) {
              return extractValue(columnTotal);
            }
            
            // Try finding in parent's children
            const parentEntry = row.totals?.[parentPart] as TotalEntry | undefined;
            if (parentEntry?.children) {
              const childEntry = findInChildren(parentEntry, lastPart);
              if (childEntry) {
                return extractValue(childEntry);
              }
            }
          }
        }
        
        // 5. Search through all keys in row.totals and their children to find a match
        if (row.totals) {
          // First, try exact match in top-level keys
          const matchingKey = Object.keys(row.totals).find(key => {
            // Exact match
            if (key === columnKey || key === fullPath) return true;
            
            // Check if key matches the last part of columnKey or fullPath
            const keyParts = key.split('|');
            const columnKeyParts = columnKey.split('|');
            const fullPathParts = fullPath.split('|');
            
            // Match by last part (e.g., "Compact Car" matches "Cars|Compact Car")
            if (keyParts.length > 0) {
              const keyLastPart = keyParts[keyParts.length - 1];
              if (columnKeyParts.length > 0 && keyLastPart === columnKeyParts[columnKeyParts.length - 1]) {
                return true;
              }
              if (fullPathParts.length > 0 && keyLastPart === fullPathParts[fullPathParts.length - 1]) {
                return true;
              }
            }
            
            return false;
          });
          
          if (matchingKey) {
            columnTotal = row.totals[matchingKey] as TotalEntry;
            return extractValue(columnTotal);
          }
          
          // If not found in top-level, search in children of all parents
          for (const parentKey in row.totals) {
            const parentEntry = row.totals[parentKey] as TotalEntry | undefined;
            if (parentEntry?.children) {
              // Check if any child matches
              const childKey = Object.keys(parentEntry.children).find(childName => {
                if (childName === columnKey || childName === fullPath) return true;
                
                // Check if child name matches the last part
                const columnKeyParts = columnKey.split('|');
                const fullPathParts = fullPath.split('|');
                
                if (columnKeyParts.length > 0 && childName === columnKeyParts[columnKeyParts.length - 1]) {
                  return true;
                }
                if (fullPathParts.length > 0 && childName === fullPathParts[fullPathParts.length - 1]) {
                  return true;
                }
                
                return false;
              });
              
              if (childKey) {
                const childEntry = parentEntry.children[childKey];
                return extractValue(childEntry);
              }
            }
          }
        }
        
        // 6. Last resort: normalized matching for special characters (quarters, brackets, etc.)
        if (row.totals) {
          const normalizedColumnKey = columnKey.replace(/[\[\]()]/g, '').trim().toUpperCase();
          
          for (const [key, value] of Object.entries(row.totals)) {
            const normalizedKey = key.replace(/[\[\]()]/g, '').trim().toUpperCase();
            if (normalizedKey === normalizedColumnKey) {
              return extractValue(value);
            }
          }
          
          // Also try with fullPath
          if (fullPath !== columnKey) {
            const normalizedFullPath = fullPath.replace(/[\[\]()]/g, '').trim().toUpperCase();
            for (const [key, value] of Object.entries(row.totals)) {
              const normalizedKey = key.replace(/[\[\]()]/g, '').trim().toUpperCase();
              if (normalizedKey === normalizedFullPath) {
                return extractValue(value);
              }
            }
          }
        }
        
        return 0;
      });

      // Use full path format (parent|child) for legend display, fallback to columnKey
      const displayName = columnFullPathMap.get(columnKey) || columnKey;

      return {
        name: displayName,
        data
      };
    });

    return {
      series,
      xLabels: topLevelRows.map(row => row.value || row.name || '')
    };
  }, [pivotData, selectedValues]);

  // Convert to ChartDataPoint format for single series (fallback)
  const chartData = useMemo((): ChartDataPoint[] => {
    if (!chartDataFromHook || chartDataFromHook.length === 0) {
      return [];
    }

    // Convert from { label: string, value: number }[] to ChartDataPoint[]
    return chartDataFromHook.map(item => ({
      x: item.label,
      y: item.value
    }));
  }, [chartDataFromHook]);

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const handleChartToggle = (chartId: string) => {
    setSelectedCharts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(chartId)) {
        newSet.delete(chartId);
      } else {
        newSet.add(chartId);
      }
      return newSet;
    });
  };

  // Get selected chart objects
  const selectedChartObjects = useMemo(() => {
    return chartTypes.filter(chart => selectedCharts.has(chart.id));
  }, [selectedCharts]);


  // Initialize default series for pie charts using multiSeriesChartData
  useEffect(() => {
    if (multiSeriesChartData.series.length > 0) {
      selectedChartObjects.forEach(chart => {
        if ((chart.config.type === 'pie' || chart.config.type === 'donut')) {
          // Initialize series if not set
          if (!pieChartValues[chart.id]) {
            setPieChartValues(prev => ({
              ...prev,
              [chart.id]: multiSeriesChartData.series[0].name
            }));
          }
        }
      });
    }
  }, [selectedChartObjects, multiSeriesChartData, pieChartValues]);

  // Default dimensions for charts
  const defaultChartHeight = 400;
  const defaultChartWidth = undefined; // undefined means use grid column width
  const minChartHeight = 200;
  const maxChartHeight = 1200;
  const minChartWidth = 300;
  const maxChartWidth = 2000;
  const heightStep = 50;

  // Get height for a specific chart
  const getChartHeight = (chartId: string): number => {
    return chartHeights[chartId] || defaultChartHeight;
  };

  // Get width for a specific chart
  const getChartWidth = (chartId: string): number | undefined => {
    return chartWidths[chartId] || defaultChartWidth;
  };

  // Update chart height
  const updateChartHeight = (chartId: string, delta: number) => {
    setChartHeights(prev => {
      const currentHeight = prev[chartId] || defaultChartHeight;
      const newHeight = Math.max(
        minChartHeight,
        Math.min(maxChartHeight, currentHeight + delta)
      );
      return { ...prev, [chartId]: newHeight };
    });
  };

  // Handle resize start
  const handleResizeStart = (e: React.MouseEvent, chartId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const container = chartContainerRefs.current[chartId];
    const flexContainer = gridContainerRef.current;

    if (container && flexContainer) {
      const rect = container.getBoundingClientRect();
      const flexRect = flexContainer.getBoundingClientRect();

      // Get the actual content width (excluding padding)
      const computedStyle = window.getComputedStyle(container);
      const paddingLeft = parseFloat(computedStyle.paddingLeft) || 0;
      const paddingRight = parseFloat(computedStyle.paddingRight) || 0;
      const contentWidth = rect.width - paddingLeft - paddingRight;

      // Get container constraints
      const containerComputedStyle = window.getComputedStyle(flexContainer);
      const containerPaddingLeft = parseFloat(containerComputedStyle.paddingLeft) || 0;
      const containerPaddingRight = parseFloat(containerComputedStyle.paddingRight) || 0;
      const maxAvailableWidth = flexRect.width - containerPaddingLeft - containerPaddingRight;

      setResizingChart(chartId);
      setResizeStart({
        x: e.clientX,
        y: e.clientY,
        width: contentWidth,
        height: rect.height,
        maxWidth: maxAvailableWidth // Store max width constraint
      });
    }
  };

  // Handle resize during drag
  useEffect(() => {
    if (!resizingChart || !resizeStart) return;

    // Prevent text selection during resize
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'nwse-resize';

    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;

       // Get current container width to enforce constraint
       const flexContainer = gridContainerRef.current;
       let maxAllowedWidth = resizeStart.maxWidth || maxChartWidth;

       if (flexContainer) {
         const flexRect = flexContainer.getBoundingClientRect();
         const containerComputedStyle = window.getComputedStyle(flexContainer);
         const containerPaddingLeft = parseFloat(containerComputedStyle.paddingLeft) || 0;
         const containerPaddingRight = parseFloat(containerComputedStyle.paddingRight) || 0;
         // Account for gap (16px) between items
         const gap = 16;
         // Get parent container to ensure we don't overflow
         const parentContainer = flexContainer.parentElement;
         if (parentContainer) {
           const parentRect = parentContainer.getBoundingClientRect();
           const parentComputedStyle = window.getComputedStyle(parentContainer);
           const parentPaddingLeft = parseFloat(parentComputedStyle.paddingLeft) || 0;
           const parentPaddingRight = parseFloat(parentComputedStyle.paddingRight) || 0;
           // Calculate available width considering padding and gap
           const availableWidth = parentRect.width - parentPaddingLeft - parentPaddingRight - gap;
           maxAllowedWidth = Math.min(maxAllowedWidth, availableWidth);
         } else {
           maxAllowedWidth = flexRect.width - containerPaddingLeft - containerPaddingRight - gap;
         }
       }

       // Calculate new width with constraints - ensure it fits within container
       const requestedWidth = resizeStart.width + deltaX;
       const newWidth = Math.max(
         minChartWidth,
         Math.min(maxAllowedWidth, maxChartWidth, requestedWidth)
       );

      const newHeight = Math.max(
        minChartHeight,
        Math.min(maxChartHeight, resizeStart.height + deltaY)
      );

      setChartWidths(prev => ({ ...prev, [resizingChart]: newWidth }));
      setChartHeights(prev => ({ ...prev, [resizingChart]: newHeight }));
    };

    const handleMouseUp = () => {
      setResizingChart(null);
      setResizeStart(null);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [resizingChart, resizeStart]);

  // Clamp chart widths to container width when container resizes
  useEffect(() => {
    if (!gridContainerRef.current || selectedChartObjects.length === 0) return;

    const clampChartWidths = () => {
      const flexContainer = gridContainerRef.current;
      if (!flexContainer) return;

      const flexRect = flexContainer.getBoundingClientRect();
      const containerComputedStyle = window.getComputedStyle(flexContainer);
      const containerPaddingLeft = parseFloat(containerComputedStyle.paddingLeft) || 0;
      const containerPaddingRight = parseFloat(containerComputedStyle.paddingRight) || 0;
      const gap = 16;
      const maxAllowedWidth = flexRect.width - containerPaddingLeft - containerPaddingRight - gap;

      // Clamp all chart widths to container width
      setChartWidths(prev => {
        const updated: Record<string, number> = {};
        let hasChanges = false;

        Object.keys(prev).forEach(chartId => {
          const currentWidth = prev[chartId];
          if (currentWidth > maxAllowedWidth) {
            updated[chartId] = Math.max(minChartWidth, maxAllowedWidth);
            hasChanges = true;
          } else {
            updated[chartId] = currentWidth;
          }
        });

        return hasChanges ? updated : prev;
      });
    };

    const resizeObserver = new ResizeObserver(clampChartWidths);
    resizeObserver.observe(gridContainerRef.current);

    // Initial clamp
    clampChartWidths();

    return () => {
      resizeObserver.disconnect();
    };
  }, [selectedChartObjects.length, minChartWidth]);

  // Parse leaf nodes from combined legend name
  const parseLeafNodesFromLegend = (legendName: string): LeafNodeInfo[] => {
    const leafNodes: LeafNodeInfo[] = [];
    const legendParts = legendName.split('|').map(p => p.trim());
    
    if (legendParts.length === 0 || !pivotData.hierarchicalColumns?.length) {
      return leafNodes;
    }

    // Helper: Check if column value matches search part
    const isColumnMatch = (col: ColumnNode, searchPart: string): boolean => {
      const colValue = col.value || (col.key?.includes('|') ? col.key.split('|').pop() : col.key);
      return colValue === searchPart || 
             col.key === searchPart || 
             (col.key?.includes('|') && col.key.split('|').includes(searchPart));
    };

    // Helper: Create leaf node info from dimension data
    const createLeafNodeInfo = (dimension: string, info: { path: string[], node: ColumnNode }): LeafNodeInfo => {
      const leafValue = info.path[info.path.length - 1];
      const dimensionLevels = cubeInfo.dimensionLevels.find(d => d.name === dimension);
      const maxLevel = dimensionLevels?.levels?.length || dimensionLevels?.length || 1;
      const currentLevel = info.node.mdxData?.level ?? info.node.level ?? (info.path.length - 1);
      const existingDrilldown = drillDownDetails?.get(dimension);
      
      return {
        dimensionName: dimension,
        leafValue,
        fullPath: info.path,
        displayLabel: `${leafValue} (${dimension})`,
        canDrillDown: currentLevel < maxLevel - 1,
        canDrillUp: !!(existingDrilldown?.hierarchy?.length),
        currentLevel,
        maxLevel,
        hierarchy: [{
          level: currentLevel,
          mdxLevel: info.node.mdxData?.level || currentLevel,
          members: [`[${dimension}].${info.path.map(p => `[${p}]`).join('.')}`]
        }],
        topLevelName: dimensionLevels?.allMember || dimension,
        columnNode: info.node
      };
    };

    // Recursive traversal to extract all dimension leafs
    const traverseHierarchy = (
      parts: string[],
      index: number,
      columns: ColumnNode[],
      dimensionPaths: Map<string, { path: string[], node: ColumnNode }>
    ): void => {
      if (index >= parts.length) return;
      
      for (const col of columns) {
        const colValue = col.value || (col.key?.includes('|') ? col.key.split('|').pop() : col.key);
        
        // Skip 'All' members, columns without dimension, and columns without value
        if (!colValue || colValue === 'All' || colValue === '(All)' || !col.parentDimension) continue;
        
        if (isColumnMatch(col, parts[index])) {
          // Update dimension path
          const existingPath = dimensionPaths.get(col.parentDimension);
          const updatedPaths = new Map(dimensionPaths);
          updatedPaths.set(col.parentDimension, {
            path: existingPath ? [...existingPath.path, colValue] : [colValue],
            node: col
          });
          
          // Continue traversing if children exist
          const hasChildren = col.children && Object.keys(col.children).length > 0;
          if (hasChildren && index + 1 < parts.length && col.children) {
            traverseHierarchy(parts, index + 1, Object.values(col.children), updatedPaths);
          } else {
            // Reached leaf - extract all dimensions
            updatedPaths.forEach((info, dim) => {
              if (!leafNodes.some(leaf => leaf.dimensionName === dim)) {
                leafNodes.push(createLeafNodeInfo(dim, info));
              }
            });
          }
          return;
        }
      }
    };

    traverseHierarchy(legendParts, 0, pivotData.hierarchicalColumns, new Map());
    return leafNodes;
  };

  // Handle drill down action
  const handleDrillDown = () => {
    if (!drilldownDialog || drilldownDialog.selectedLeafIndex === undefined || !onDrillDownUpdate) return;
    
    const selectedLeaf = drilldownDialog.leafNodes[drilldownDialog.selectedLeafIndex];
    if (!selectedLeaf) return;
    
    const { dimensionName, fullPath, currentLevel } = selectedLeaf;
    
    // Build the MDX member for the current leaf
    const mdxMember = `[${dimensionName}].${fullPath.map(p => `[${p}]`).join('.')}`;
    
    // Create hierarchy for the next level down (currentLevel + 1)
    const drillDownHierarchy: HierarchyLevel[] = [{
      level: currentLevel + 1,
      mdxLevel: currentLevel + 1,
      members: [mdxMember]
    }];
    
    onDrillDownUpdate(
      dimensionName,
      selectedLeaf.topLevelName || dimensionName,
      drillDownHierarchy,
      'column'
    );
    
    setDrilldownDialog(null);
  };
  
  // Handle drill up action - remove the parent member to go up one level
  const handleDrillUp = () => {
    if (!drilldownDialog || drilldownDialog.selectedLeafIndex === undefined || !onDrillDownUpdate || !drillDownDetails) return;
    
    const selectedLeaf = drilldownDialog.leafNodes[drilldownDialog.selectedLeafIndex];
    if (!selectedLeaf) return;
    
    const { dimensionName, fullPath } = selectedLeaf;
    const existingDrilldown = drillDownDetails.get(dimensionName);
    
    if (!existingDrilldown?.hierarchy?.length) return;
   
    // Build parent path (remove last element)
    if (fullPath.length <= 1) {
      // Already at top level, can't drill up further
      return;
    }
    
    const parentPath = fullPath.slice(0, -1);
    const parentMdxMember = `[${dimensionName}].${parentPath.map(p => `[${p}]`).join('.')}`;
    
    // Find the level that contains this parent member in the existing hierarchy
    let targetLevel: HierarchyLevel | null = null;
    for (const level of existingDrilldown.hierarchy) {
      if (level.members?.some((member: string) => member === parentMdxMember)) {
        targetLevel = {
          level: level.level,
          mdxLevel: level.mdxLevel,
          members: [parentMdxMember]
        };
        break;
      }
    }
    
    // If parent not found in hierarchy, try finding any member from the last level
    if (!targetLevel && existingDrilldown.hierarchy.length > 0) {
      const lastLevel = existingDrilldown.hierarchy[existingDrilldown.hierarchy.length - 1];
      // Toggle off all members at the last level to collapse it
      targetLevel = {
        level: lastLevel.level,
        mdxLevel: lastLevel.mdxLevel,
        members: [...lastLevel.members]
      };
    }
    
    if (!targetLevel) return;
    
    const drillUpHierarchy: HierarchyLevel[] = [targetLevel];
    
    onDrillDownUpdate(
      dimensionName,
      existingDrilldown.name,
      drillUpHierarchy,
      'column'
    );
    
    setDrilldownDialog(null);
  };

  // If no data, show empty state
  const hasData = data && data.length > 0 && (
    chartData.length > 0 ||
    multiSeriesChartData.series.length > 0
  );

  if (!hasData) {
    return (
      <div className="flex items-center justify-center h-full bg-white rounded-xl border-2 border-dashed border-gray-200">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <ChartBar className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-600 text-lg font-semibold mb-2">No data available</p>
          <p className="text-gray-500 text-sm">Please run a report first to visualize data</p>
        </div>
      </div>
    );
  }

  // Handle legend click for drilldown
  const handleLegendDrillDown = (legendName: string) => {
    if (!onDrillDownUpdate) return;

    const leafNodes = parseLeafNodesFromLegend(legendName);
    
    if (leafNodes.length === 0) {
      toast({
        title: "Drilldown Error",
        description: "No drillable fields found in this selection",
        variant: "destructive"
      });
      return;
    }

    // Auto-select if single leaf node (no dropdown needed)
    setDrilldownDialog({
      open: true,
      legendName,
      leafNodes,
      selectedLeafIndex: leafNodes.length === 1 ? 0 : undefined
    });
  };

  // Helper function to render a chart
  const renderChart = (chart: ChartType) => {
    const chartHeight = getChartHeight(chart.id);
    const chartWidth = getChartWidth(chart.id);
    const isResizing = resizingChart === chart.id;

    // Check if we have columns selected (multi-series)
    const isMultiSeries = multiSeriesChartData.series.length > 0;

    // Prepare chart config based on chart type
    const finalConfig: ChartConfig = {
      ...chart.config,
      title: chart.name,
      xAxisTitle: selectedRows[0]?.caption || 'Category',
      yAxisTitle: selectedValues[0]?.caption || 'Value',
      height: chartHeight,
      width: chartWidth,
      showLegend: isMultiSeries || selectedValues.length > 1,
      showTitle: true,
      showMarkers: chart.config.showMarkers !== undefined ? chart.config.showMarkers : (chart.config.type === 'line' || chart.config.type === 'stacked-line' || chart.config.type === 'stacked-line-100'),
      backgroundColor: 'white',
      gridColor: '#f0f0f0',
    } as ChartConfig;

    // Handle multi-series charts (when columns are selected)
    type PlotlyTrace = {
      x: (string | number)[];
      y: (string | number)[];
      type: 'scatter' | 'bar';
      mode?: 'lines+markers' | 'lines';
      name: string;
      line?: { color: string; width: number };
      marker?: { size?: number; color: string };
      orientation?: 'h' | 'v';
    };
    
    let chartDataToRender: ChartDataPoint[] | PlotlyTrace[] = chartData;
    if (isMultiSeries) {
      // Create multiple series for line/bar charts
      const colors = ['#42A5F5', '#EF5350', '#4CAF50', '#FF9800', '#9C27B0', '#FF5722', '#00BCD4', '#FFC107'];

      if (chart.config.type === 'line' || chart.config.type === 'stacked-line' || chart.config.type === 'stacked-line-100') {
        // Multi-line chart - create array of trace objects
        const mode = finalConfig.showMarkers ? 'lines+markers' : 'lines';
        chartDataToRender = multiSeriesChartData.series.map((series, index) => ({
          x: multiSeriesChartData.xLabels,
          y: series.data,
          type: 'scatter' as const,
          mode: mode as 'lines+markers' | 'lines',
          name: series.name,
          line: { color: colors[index % colors.length], width: 3 },
          ...(finalConfig.showMarkers && { marker: { size: 8, color: colors[index % colors.length] } })
        }));

      } else if (chart.config.type === 'bar' || chart.config.type === 'stacked-bar' || chart.config.type === 'stacked-bar-100') {
        // Multi-bar chart
        // For horizontal bars: x = values, y = categories
        // For vertical bars: x = categories, y = values
        const isHorizontal = chart.config.orientation === 'horizontal';
        chartDataToRender = multiSeriesChartData.series.map((series, index) => ({
          x: isHorizontal ? series.data : multiSeriesChartData.xLabels,
          y: isHorizontal ? multiSeriesChartData.xLabels : series.data,
          type: 'bar' as const,
          name: series.name,
          marker: { color: colors[index % colors.length] },
          orientation: (isHorizontal ? 'h' : 'v') as 'h' | 'v'
        }));

        if (chart.config.type === 'stacked-bar' || chart.config.type === 'stacked-bar-100') {
          finalConfig.stackedBarData = chartDataToRender;
        }
      } else if (chart.config.type === 'pie' || chart.config.type === 'donut') {
        // Handle pie chart using multiSeriesChartData
        // Convert multiSeriesChartData to pie chart format based on selected series
        const selectedSeriesName = pieChartValues[chart.id];
        if (multiSeriesChartData.series.length > 0 && multiSeriesChartData.xLabels.length > 0) {
          // If a series is selected, use that series; otherwise use the first series
          const seriesToUse = selectedSeriesName
            ? multiSeriesChartData.series.find(s => s.name === selectedSeriesName)
            : multiSeriesChartData.series[0];
          if (seriesToUse) {
            // Convert series data to pie chart format: xLabels as labels, series data as values
            chartDataToRender = multiSeriesChartData.xLabels.map((label, index) => ({
              x: String(label),
              y: seriesToUse.data[index] || 0
            }));

            // Update chart title to show selected series name
            finalConfig.title = seriesToUse.name;
          } else {
            // Fallback to chartData if no series found
            chartDataToRender = chartData;
          }
        } else {
          // Fallback to chartData if no multiSeriesChartData
          chartDataToRender = chartData;
        }
      }
    }

     return (
       <div
         key={chart.id}
         ref={(el) => { chartContainerRefs.current[chart.id] = el; }}
         className="bg-white rounded-lg border border-gray-200 p-4 relative group"
         style={{
           width: chartWidth ? `${Math.min(chartWidth, maxChartWidth)}px` : '100%',
           maxWidth: '100%', // Constrained by parent
           minWidth: chartWidth ? `${Math.min(chartWidth, maxChartWidth)}px` : '100%',
           resize: 'none', // Prevent browser default resize
           boxSizing: 'border-box',
           overflow: 'hidden' // Keep content within the box
         }}
       >
        {/* Chart Title and Controls */}
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-gray-900">
            {(chart.config.type === 'pie' || chart.config.type === 'donut') && pieChartValues[chart.id]
              ? `${pieChartValues[chart.id]}`
              : chart.name}
          </h4>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  updateChartHeight(chart.id, -heightStep);
                }}
                className="p-1 rounded hover:bg-gray-100 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Decrease height"
                disabled={getChartHeight(chart.id) <= minChartHeight}
              >
                <ChevronDown className="w-4 h-4" />
              </button>
              <span className="text-xs text-gray-500 min-w-[4rem] text-center">
                {chartWidth ? `${Math.round(chartWidth)}×` : ''}{Math.round(chartHeight)}px
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  updateChartHeight(chart.id, heightStep);
                }}
                className="p-1 rounded hover:bg-gray-100 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Increase height"
                disabled={getChartHeight(chart.id) >= maxChartHeight}
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
            {/* Series selector for pie charts using multiSeriesChartData */}
            {(chart.config.type === 'pie' || chart.config.type === 'donut') && multiSeriesChartData.series.length > 0 && (
              <Select
                value={pieChartValues[chart.id] || multiSeriesChartData.series[0]?.name || ''}
                onValueChange={(value) => {
                  setPieChartValues(prev => ({
                    ...prev,
                    [chart.id]: value
                  }));
                }}
              >
                <SelectTrigger className="w-[180px] h-8 text-xs">
                  <SelectValue placeholder="Select series" />
                </SelectTrigger>
                <SelectContent>
                  {multiSeriesChartData.series.map((series) => (
                    <SelectItem key={series.name} value={series.name}>
                      {series.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

         {/* Chart Container - Auto-scales to fit width */}
         <div
           className="w-full relative"
           style={{
             height: `${chartHeight}px`,
             minHeight: `${chartHeight}px`,
             width: '100%',
             overflow: 'hidden'
           }}
         >
           <UniversalChart
             data={chartDataToRender}
             config={finalConfig}
             style={{ width: '100%', height: '100%', minHeight: '100%' }}
             displayModeBar={false}
             onLegendClick={onDrillDownUpdate ? (legendName: string) => {
               // Handle legend click for drilldown
               handleLegendDrillDown(legendName);
             } : undefined}
           />
         </div>

        {/* Resize Handle - Bottom Right Corner */}
        <div
          onMouseDown={(e) => handleResizeStart(e, chart.id)}
          className={`absolute bottom-0 right-0 w-8 h-8 cursor-nwse-resize z-10 ${isResizing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            } transition-opacity`}
          style={{
            marginBottom: '-4px',
            marginRight: '-4px'
          }}
          title="Drag to resize width and height"
        >
          {/* Resize handle visual indicator */}
          <div
            className={`absolute bottom-0 right-0 w-full h-full ${isResizing ? 'bg-teal-500' : 'bg-gray-400'
              } rounded-tl-lg`}
            style={{
              clipPath: 'polygon(100% 0, 100% 100%, 0 100%)'
            }}
          >
            {/* Diagonal lines pattern */}
            <div className="absolute bottom-0 right-0 w-full h-full flex items-end justify-end p-1">
              <div className="flex flex-col gap-0.5">
                <div className="flex gap-0.5">
                  <div className={`w-1 h-1 ${isResizing ? 'bg-white' : 'bg-gray-600'} rounded-full`}></div>
                  <div className={`w-1 h-1 ${isResizing ? 'bg-white' : 'bg-gray-600'} rounded-full`}></div>
                </div>
                <div className="flex gap-0.5">
                  <div className={`w-1 h-1 ${isResizing ? 'bg-white' : 'bg-gray-600'} rounded-full`}></div>
                  <div className={`w-1 h-1 ${isResizing ? 'bg-white' : 'bg-gray-600'} rounded-full`}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Resize overlay when actively resizing */}
        {isResizing && (
          <div className="absolute inset-0 bg-teal-50 bg-opacity-20 border-2 border-teal-400 border-dashed rounded-lg pointer-events-none z-0" />
        )}
      </div>
    );
  };

  // Main render
  return (
    <div className="h-full flex flex-col bg-white rounded-xl border border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-blue-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Chart Selector</h2>
            <p className="text-sm text-gray-600 mt-1">Select categories and charts to visualize your data</p>
          </div>
          <Badge variant="secondary" className="bg-teal-100 text-teal-800">
            {selectedCharts.size} selected
          </Badge>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {/* Category Filters */}
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-gray-700 mr-2">Filter by category:</span>
            {categories.map((category) => {
              const isSelected = selectedCategories.has(category);
              const categoryIcon = chartTypes.find(c => c.category === category)?.icon || <ChartBar className="w-4 h-4" />;

              return (
                <button
                  key={category}
                  onClick={() => handleCategoryToggle(category)}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border-2 transition-all ${isSelected
                      ? 'bg-teal-500 text-white border-teal-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-teal-400'
                    }`}
                >
                  {categoryIcon}
                  <span className="text-sm font-medium">{category}</span>
                </button>
              );
            })}
            {selectedCategories.size > 0 && (
              <button
                onClick={() => setSelectedCategories(new Set())}
                className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Chart Selection Grid */}
        <div className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Available Charts ({visibleCharts.length})
          </h3>
          <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-8 gap-4">
            {visibleCharts.map((chart) => {
              const isSelected = selectedCharts.has(chart.id);

              return (
                <button
                  key={chart.id}
                  title={chart.name}
                  onClick={() => handleChartToggle(chart.id)}
                  className={`cursor-pointer relative bg-white border-2 rounded-lg p-4 hover:shadow-lg transition-all duration-200 flex flex-col items-center justify-center space-y-3 ${isSelected
                      ? 'border-teal-500 bg-teal-50 shadow-md'
                      : 'border-gray-200 hover:border-teal-400'
                    }`}
                >
                  <div className={`transition-colors ${isSelected ? 'text-teal-600' : 'text-gray-400 group-hover:text-teal-600'}`}>
                    {chart.icon}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Charts Preview */}
        {selectedChartObjects.length > 0 && (
          <div className="p-4 border-t border-gray-200 bg-gray-50 overflow-x-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Selected Charts ({selectedChartObjects.length})
              </h3>
              <button
                onClick={() => setSelectedCharts(new Set())}
                className="text-sm text-gray-600 hover:text-gray-900 underline"
              >
                Clear all
              </button>
            </div>
             <div
               ref={gridContainerRef}
               className="flex flex-wrap gap-4"
               style={{
                 width: '100%',
                 maxWidth: '100%',
                 overflow: 'hidden'
               }}
             >
              {selectedChartObjects.map(chart => {
                const chartWidth = getChartWidth(chart.id);

                 return (
                   <div
                     key={chart.id}
                     style={{
                       width: chartWidth ? `${Math.min(chartWidth, maxChartWidth)}px` : 'calc(50% - 8px)',
                       minWidth: chartWidth ? `${Math.min(chartWidth, maxChartWidth)}px` : '400px',
                       maxWidth: '100%', // Let flexbox handle max width
                       flexShrink: 0,
                       flexGrow: 0,
                       boxSizing: 'border-box',
                       overflow: 'hidden'
                     }}
                   >
                     {renderChart(chart)}
                   </div>
                 );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Drilldown Dialog */}
      <Dialog open={drilldownDialog?.open || false} onOpenChange={(open) => {
        if (!open) setDrilldownDialog(null);
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Drilldown Options</DialogTitle>
            <DialogDescription>
              {drilldownDialog?.leafNodes.length === 1 
                ? <>Drill options for <strong className="text-gray-900">{drilldownDialog.legendName}</strong></>
                : <>Select a field from <strong className="text-gray-900">{drilldownDialog?.legendName}</strong></>
              }
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            {/* Leaf Node Selector (only for multiple dimensions) */}
            {drilldownDialog && drilldownDialog.leafNodes.length > 1 && (
              <div className="space-y-2">
                <Select
                  value={drilldownDialog.selectedLeafIndex?.toString() || ''}
                  onValueChange={(value) => {
                    setDrilldownDialog(prev => prev ? { ...prev, selectedLeafIndex: parseInt(value) } : null);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a field..." />
                  </SelectTrigger>
                  <SelectContent>
                    {drilldownDialog.leafNodes.map((leaf, index) => (
                      <SelectItem key={index} value={index.toString()}>
                        <div className="flex items-center justify-between gap-3 w-full">
                          <span className="font-medium">{leaf.leafValue}</span>
                          <Badge variant="secondary" className="text-xs">{leaf.dimensionName}</Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Drill Actions */}
            {drilldownDialog && drilldownDialog.selectedLeafIndex !== undefined && (() => {
              const selectedLeaf = drilldownDialog.leafNodes[drilldownDialog.selectedLeafIndex];
              if (!selectedLeaf) return null;
              
              const hasMultipleLeafs = drilldownDialog.leafNodes.length > 1;
              const hasActions = selectedLeaf.canDrillDown || selectedLeaf.canDrillUp;
              
              return (
                <div className={`flex flex-col gap-2 ${hasMultipleLeafs ? 'pt-2 border-t border-gray-200' : ''}`}>
                  {selectedLeaf.canDrillDown && (
                    <Button onClick={handleDrillDown} className="w-full justify-start" variant="default">
                      <ArrowDown className="mr-2 h-4 w-4" />
                      Drill Down
                    </Button>
                  )}
                  {selectedLeaf.canDrillUp && (
                    <Button onClick={handleDrillUp} className="w-full justify-start" variant="outline">
                      <ArrowUp className="mr-2 h-4 w-4" />
                      Drill Up
                    </Button>
                  )}
                  {!hasActions && (
                    <p className="text-sm text-gray-500 text-center py-3">
                      No drill options available for this field
                    </p>
                  )}
                </div>
              );
            })()}

            {/* Empty State */}
            {drilldownDialog?.leafNodes.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-3">
                No drillable fields found in this selection
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ChartSelector;

