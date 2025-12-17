'use client';
import { useState, useEffect, useCallback } from 'react';
import { dynamicXmlaService } from '@/services/monza';
import { parseXmlToPivotData } from '@/utilities/xmlParser';
import CustomPivotTable from '@/components/composed/monza/CustomPivotTable';
import { FilterDialog, CubeDropdown, FieldDropZone, ChartSelector } from '@/components/composed/monza';
import { useConnection } from '@/contexts/monza';
import { useDebounce } from '@/hooks';
import { CubeMetadata, FieldInfo, XMLFieldInfo } from '@/types/monza/dynamicXmlaService';
import { CubeInfo, DimensionLevelInfo, DragConflict, DrillDownHierarchy, DrillDownHierarchyLevel, DynamicColumn, ParsedRowData, HierarchicalValue, FilterValues, AvailableFilterValues, MeasureInfo } from '@/types/monza/utils';
import { ChartBar, ChevronLeft, ChevronRight, FileSpreadsheet, Grid3X3, Lightbulb, Package, Play, Save } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { reportCatalogService, SavedReport } from '@/services/monza/reportCatalogService';
import { SaveReportDialog } from '@/components/composed/monza/SaveReportDialog';
import { refreshCubes } from '@/services/monza/cubeServices';

const ReportStudio = () => {
    const { selectedConnection, isLoading: isConnectionLoading } = useConnection();
    const CubeIcon = "/icons/cube.svg";

    // Use dynamic service if connection is selected, otherwise use default
    const service = dynamicXmlaService;

    const [cubes, setCubes] = useState<CubeMetadata[] | []>([]);
    const [isCubeLoading, setIsCubeLoading] = useState(false);

    const [selectedCube, setSelectedCube] = useState('');
    const [selectedFilters, setSelectedFilters] = useState<FieldInfo[]>([]);
    const [selectedRows, setSelectedRows] = useState<FieldInfo[]>([]);
    const [selectedColumns, setSelectedColumns] = useState<FieldInfo[]>([]);
    const [selectedValues, setSelectedValues] = useState<FieldInfo[]>([]);

    const [parsedData, setParsedData] = useState<ParsedRowData[] | null>(null);
    const [fields, setFields] = useState<XMLFieldInfo[]>([]);
    const [dynamicColumns, setDynamicColumns] = useState<DynamicColumn[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // const [sessionStatus, setSessionStatus] = useState('Not Started');
    const [activeTab, setActiveTab] = useState('design');
    const [searchTerm, setSearchTerm] = useState('');
    const [showCubeDropdown, setShowCubeDropdown] = useState(false);
    const [draggedFieldType, setDraggedFieldType] = useState<string | null>(null);
    const [draggedFieldIndex, setDraggedFieldIndex] = useState<number | null>(null);
    const [draggedFieldSource, setDraggedFieldSource] = useState<string | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
    const [dragOverArea, setDragOverArea] = useState<string | null>(null);
    const [reportName, setReportName] = useState('New Report');
    // Chart selection state - persists across tab switches
    const [selectedCharts, setSelectedCharts] = useState<Set<string>>(new Set());

    // Saved report state
    const [currentReport, setCurrentReport] = useState<SavedReport | null>(null);
    const [isReportLoaded, setIsReportLoaded] = useState(false);
    const [shouldAutoRun, setShouldAutoRun] = useState(false);

    // Left panel collapse state
    const [isLeftPanelCollapsed, setIsLeftPanelCollapsed] = useState(false);

    // Debounce search term for better performance
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    useEffect(() => {
        const refreshData = async () => {
            await refreshCubes();
        };
        refreshData();
    }, [])

    // Load saved report on component mount
    useEffect(() => {
        const loadSavedReport = () => {
            try {
                // Check for running report (should auto-run)
                const runningReportData = localStorage.getItem('runningReport');
                const editingReportData = localStorage.getItem('editingReport');

                let report: SavedReport | null = null;
                let isRunning = false;

                if (runningReportData) {
                    report = JSON.parse(runningReportData);
                    isRunning = true;
                    localStorage.removeItem('runningReport');
                } else if (editingReportData) {
                    report = JSON.parse(editingReportData);
                    isRunning = false;
                    localStorage.removeItem('editingReport');
                }

                if (report) {
                    setCurrentReport(report);
                    setReportName(report.name || 'New Report');
                    // Load the report configuration
                    if (report.reportConfig) {
                        setSelectedRows(report.reportConfig.selectedRows || []);
                        setSelectedColumns(report.reportConfig.selectedColumns || []);
                        setSelectedValues(report.reportConfig.selectedValues || []);
                        setSelectedFilters(report.reportConfig.selectedFilters || []);
                        
                        // Restore filter values if available
                        if (report.reportConfig.filterValues) {
                            setFilterValues(report.reportConfig.filterValues);
                        }

                        // Set the cube if available
                        if (report.cubeId) {
                            setSelectedCube(report.cubeId);
                        }
                    }

                    setIsReportLoaded(true);
                    setShouldAutoRun(isRunning);
                }
            } catch (error) {
                console.error('Failed to load saved report:', error);
            }
        };

        loadSavedReport();
    }, []);

    // Auto-run report when loaded from catalog
    useEffect(() => {
        if (shouldAutoRun && isReportLoaded && selectedCube && selectedValues.length > 0) {
            // Small delay to ensure all state is updated
            const loadFields = async () => {
                if (selectedCube && availableFields.length === 0) {
                    await loadCubeFields(selectedCube);
                }
            }
            const timer = setTimeout(async () => {
                await loadFields();
                handleRunReport();
                setShouldAutoRun(false); // Reset flag
            }, 1000);

            return () => clearTimeout(timer);
        }
    }, [shouldAutoRun, isReportLoaded, selectedCube, selectedValues.length]);

    // Track drag conflicts for better UX
    const [dragConflict, setDragConflict] = useState<DragConflict | null>(null);

    // Drill-down functionality state
    const [drillDownDetails, setDrillDownDetails] = useState(new Map<string, DrillDownHierarchy>());
    // Loading states for drill-down operations
    const [loadingColumnDrillDown, setLoadingColumnDrillDown] = useState(new Set<string>());
    const [loadingRowDrillDown, setLoadingRowDrillDown] = useState(new Set<string>());

    // Filter dialog state
    const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
    const [currentFilterField, setCurrentFilterField] = useState<FieldInfo | null>(null);
    const [filterResetKey, setFilterResetKey] = useState(0);
    // Use HierarchicalValue from types file

    const [filterValues, setFilterValues] = useState<FilterValues>({});
    const [availableFilterValues, setAvailableFilterValues] = useState<AvailableFilterValues>({});

    // Real data from cube
    const [availableFields, setAvailableFields] = useState<FieldInfo[]>([]);
    const [cubeInfo, setCubeInfo] = useState<CubeInfo>({
        name: '',
        dimensionLevels: [],
        description: '',
        dimensionCount: 0,
        measureCount: 0,
        measures: [],
        calculatedMembers: []
    });

    useEffect(() => {
        if (selectedConnection) {
            loadCubes();
        }

    }, [service, selectedConnection]);

    useEffect(() => {
        if (selectedCube && availableFields.length === 0) {
            loadCubeFields(selectedCube);
        }
    }, [selectedCube, availableFields])

    // Auto-generate MDX query when drill-down details change (NOT for filter changes)
    const generateMdxOnDrillDownChange = async () => {
        if (drillDownDetails.size > 0 || Object.keys(filterValues).length > 0) {
            const result = await generateMdxQueryWithDrillDownDetails();
            if (!result) return;
            const { rowSet, columnSet } = result;
            executeQuery(rowSet, columnSet, null);
        } else {
            if (selectedValues.length > 0) {
                executeQuery(null, null, null);
            }
        }

    };
    useEffect(() => {
        generateMdxOnDrillDownChange();

    }, [drillDownDetails]); // Removed filterValues - only auto-run on drill-down, not filter changes

    // Load cubes
    const loadCubes = async () => {
        setIsCubeLoading(true);
        setError(null);
        try {
            // Check if we have an active connection
            if (!selectedConnection) {
                setError('No active connection. Please select a connection first.');
                return;
            }

            const cubesData = await service.discoverCubes();
            setCubes(cubesData);
        } catch (err) {
            console.error('Error loading cubes:', err);
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setIsCubeLoading(false);
        }
    };

    // Load all fields (dimensions and measures) for a cube
    const loadCubeFields = async (cubeName: string) => {
        await refreshCubes();
        if (!cubeName) return;

        setIsLoading(true);
        setError(null);
        try {
            // Use the new discoverAllFields method for better performance
            const fieldsData = await service.discoverAllFields(cubeName);


            setAvailableFields(fieldsData.fields as FieldInfo[]);
            // Update cube info
            setCubeInfo({
                name: cubeName,
                dimensionLevels: fieldsData.dimensionLevels as DimensionLevelInfo[] || [],
                description: `Analytics cube containing ${fieldsData.dimensionCount} dimensions and ${fieldsData.measureCount} measures`,
                dimensionCount: fieldsData.dimensionCount,
                measureCount: fieldsData.measureCount,
                measures: fieldsData.measures as MeasureInfo[] || [],
                calculatedMembers: fieldsData.calculatedMembers || []
            });

        } catch (err) {
            console.error('Error loading cube fields:', err);
            setError(err instanceof Error ? err.message : 'Unknown error');
            // Set empty fields on error
            setAvailableFields([]);
            setCubeInfo({
                name: cubeName,
                dimensionLevels: [],
                description: 'Error loading cube information',
                dimensionCount: 0,
                measureCount: 0,
                measures: [],
                calculatedMembers: []
            });
        } finally {
            setIsLoading(false);
        }
    };
    // Drill-down helper functions
    const addOrUpdateDrillDown = (dimension: string, name: string, hierarchy: DrillDownHierarchyLevel[], type: string) => {
        console.log('addOrUpdateDrillDown :>> ', dimension, name, hierarchy, type);
        setDrillDownDetails(prevDetails => {
            const newDetails = new Map(prevDetails);
            const key = dimension;

            // Check if dimension exists
            if (!newDetails.has(key)) {
                // Add new dimension
                newDetails.set(key, {
                    name,
                    hierarchy: [...hierarchy],
                    type
                });
            } else {
                // Update existing dimension
                const existing = newDetails.get(key);
                if (!existing) return newDetails;
                const updatedHierarchy = [...existing.hierarchy];

                // Merge hierarchy levels and members with toggle behavior
                hierarchy.forEach((level, index) => {
                    if (index < updatedHierarchy.length) {
                        // Level exists, toggle members (add if not exists, remove if exists)
                        const existingLevel = updatedHierarchy[index];
                        const existingMembers = new Set(existingLevel.members);

                        level.members.forEach((member: string) => {
                            if (existingMembers.has(member)) {
                                // Member exists, remove it (toggle off)
                                existingMembers.delete(member);
                            } else {
                                // Member doesn't exist, add it (toggle on)
                                existingMembers.add(member);
                            }
                        });

                        updatedHierarchy[index] = {
                            ...existingLevel,
                            members: Array.from(existingMembers)
                        };
                    } else {
                        // New level, add it
                        updatedHierarchy.push({ ...level });
                    }
                });

                // If no members left at any level, remove the entire dimension
                const hasAnyMembers = updatedHierarchy.some(level => level.members && level.members.length > 0);
                if (!hasAnyMembers) {
                    newDetails.delete(key);
                } else {
                    newDetails.set(key, {
                        ...existing,
                        hierarchy: updatedHierarchy
                    });
                }
            }

            return newDetails;
        });
    };

    // Build drill-down MDX expression
    const buildDrilldownMDXExpression = ({ key, value }: { key: string, value: DrillDownHierarchy }, type = 'PARENT_UNIQUE_NAME') => {
        const dimension = key;
        const rootName = value.name;
        const hierarchy = value.hierarchy;

        let mdx = `DrilldownLevel({ [${dimension}].[${rootName}] }, , , INCLUDE_CALC_MEMBERS)`;

        for (const level of hierarchy) {
            for (const member of level.members) {
                mdx = `DrilldownMember({ ${mdx} }, { ${member} }, , , INCLUDE_CALC_MEMBERS)`;
            }
        }
        if (selectedValues.length > 1 && selectedColumns.length === 1) {
            mdx = `CrossJoin(${mdx}, { ${selectedValues.map(value => `[Measures].[${value.name}]`).join(' , ')} })`;
        }
        if ((value.type === 'row' && selectedRows.length > 1) || (value.type === 'column' && selectedColumns.length > 1)) return `Hierarchize(${mdx})`;
        return `NON EMPTY Hierarchize(${mdx}) DIMENSION PROPERTIES ${type}`;
    };

    function buildCrossJoin(hierarchies: string[], type = 'PARENT_UNIQUE_NAME', isColumn = false): string {
        if (hierarchies.length === 0) return '';

        let result = hierarchies[hierarchies.length - 1]; // Start with last
        for (let i = hierarchies.length - 2; i >= 0; i--) {
            result = `CrossJoin(${hierarchies[i]}, ${result})`;
        }

        // return result;
        if (isColumn) {
            return `NON EMPTY CrossJoin(${result},{ ${selectedValues.map(value => `[Measures].[${value.name}]`).join(' , ')} }) DIMENSION PROPERTIES ${type}`;
        }
        return `NON EMPTY ${result} DIMENSION PROPERTIES ${type}`;
    }
    function reorderDrillDownRowsWithDefault(
        drillDownRows: string[],
        selectedRows: string[],
        defaultMdxs: Record<string, string> // e.g. { Dealer: "Hierarchize(DrilldownLevel(...))" }
    ): string[] {
        // Helper to extract dimension name from MDX string
        const extractDimension = (mdx: string) => {
            const match = mdx.match(/\[([^\]]+)\]\./); // capture text inside [] before a dot
            return match ? match[1] : null;
        };

        // Map existing MDX by dimension name
        const mdxMap = new Map<string, string>();
        drillDownRows.forEach(mdx => {
            const dim = extractDimension(mdx);
            if (dim) {
                mdxMap.set(dim, mdx);
            }
        });

        // Build reordered array, inserting default if missing
        const reordered: string[] = [];
        selectedRows.forEach(dim => {
            if (mdxMap.has(dim)) {
                reordered.push(mdxMap.get(dim)!);
            } else if (defaultMdxs[dim]) {
                // Insert default MDX for missing dimension
                reordered.push(defaultMdxs[dim]);
            }
            // else skip if no mdx and no default
        });

        return reordered;
    }

    const getDefaultMdxs = async (
        selections: { name: string }[],
        cube: string
    ): Promise<Record<string, string>> => {
        const result: Record<string, string> = {};
        for (const { name } of selections) {
            const topLevel = await service.discoverTopLevelOfDimension(cube, name);
            result[name] = `Hierarchize(DrilldownLevel([${name}].[${name}].[${topLevel}],,,INCLUDE_CALC_MEMBERS))`;
        }
        return result;
    };
    // Generate MDX query using drill-down details
    const generateMdxQueryWithDrillDownDetails = async () => {
        try {
            const drillDownRows: string[] = [];
            const drillDownColumns: string[] = [];

            Array.from(drillDownDetails.entries()).map(([key, value]) => {
                const mdxExpr = buildDrilldownMDXExpression({ key, value }, 'MEMBER_CAPTION');
                if (value.type === 'row') {
                    drillDownRows.push(mdxExpr);
                } else if (value.type === 'column') {
                    drillDownColumns.push(mdxExpr);
                }
            });

            let rowSet = '{}';
            let columnSet = '{}';
            if (selectedRows.length > 1 || selectedColumns.length > 1) {
                rowSet = drillDownRows.length ? drillDownRows.join(' * ') : '{}';
                if (selectedRows.length > 1) {
                    const defaultMdxs = await getDefaultMdxs(selectedRows, selectedCube);
                    const orderedRows = reorderDrillDownRowsWithDefault(drillDownRows, selectedRows.map(row => row.name), defaultMdxs);
                    rowSet = orderedRows.length ? buildCrossJoin(orderedRows, 'MEMBER_CAPTION') : '{}';
                }
                columnSet = drillDownColumns.length ? drillDownColumns.join(' * ') : '{}';
                if (selectedColumns.length > 1) {
                    const defaultMdxs = await getDefaultMdxs(selectedColumns, selectedCube);
                    const orderedColumns = reorderDrillDownRowsWithDefault(drillDownColumns, selectedColumns.map(col => col.name), defaultMdxs);
                    columnSet = orderedColumns.length ? buildCrossJoin(orderedColumns, 'PARENT_UNIQUE_NAME', (selectedColumns.length > 1 && selectedValues.length > 1)) : '{}';
                }
            } else {
                rowSet = drillDownRows.length ? drillDownRows.join(' * ') : '{}';
                columnSet = drillDownColumns.length ? drillDownColumns.join(' * ') : '{}';
            }

            return { rowSet, columnSet };
        } catch (error) {
            console.error('Error generating MDX query with drill-down details:', error);
            return '';
        }
    };

    // Handle cube selection
    const handleCubeChange = (cubeName: string) => {
        setSelectedCube(cubeName);
        setSelectedFilters([]);
        setSelectedRows([]);
        setSelectedColumns([]);
        setSelectedValues([]);
        setParsedData(null);
        setFields([]);
        setAvailableFields([]);
        setCubeInfo({
            name: '',
            dimensionLevels: [],
            description: '',
            dimensionCount: 0,
            measureCount: 0,
            measures: [],
            calculatedMembers: []
        });

        if (cubeName) {
            loadCubeFields(cubeName);
        }
    };

    // Drag and drop handlers
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, field: FieldInfo, sourceArea?: string, sourceIndex?: number) => {
        e.dataTransfer.setData('field', JSON.stringify(field));
        e.dataTransfer.setData('sourceArea', sourceArea || 'available');
        e.dataTransfer.setData('sourceIndex', sourceIndex?.toString() || '');
        setDraggedFieldType(field.type);
        setDraggedFieldIndex(sourceIndex || null);
        setDraggedFieldSource(sourceArea || 'available');
        setDragConflict(null); // Clear any previous conflicts
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>, targetArea: string, targetIndex?: number) => {
        e.preventDefault();

        // Set drag over state for visual feedback
        setDragOverArea(targetArea);
        if (targetIndex !== undefined) {
            setDragOverIndex(targetIndex);
        }

        // Check for conflicts during drag over
        if (draggedFieldType === 'dimension' && (targetArea === 'rows' || targetArea === 'columns')) {
            const fieldData = JSON.parse(e.dataTransfer.getData('field') || '{}');
            const sourceArea = e.dataTransfer.getData('sourceArea');
            const canDrop = canDropField(draggedFieldType, targetArea, fieldData, sourceArea);

            if (!canDrop) {
                setDragConflict({
                    message: `Cannot use ${fieldData.caption} in ${targetArea} - it's already in ${targetArea === 'rows' ? 'columns' : 'rows'}`,
                    targetArea
                });
            } else {
                setDragConflict(null);
            }
        } else if (targetArea === 'filters') {
            // Clear any conflicts for filters area - it can accept any dimension
            setDragConflict(null);
        } else {
            setDragConflict(null);
        }
    };

    const handleDragEnd = () => {
        setDraggedFieldType(null);
        setDraggedFieldIndex(null);
        setDraggedFieldSource(null);
        setDragOverIndex(null);
        setDragOverArea(null);
        setDragConflict(null);
    };

    // Check if a field is in use anywhere (including filters)
    const isFieldInUseAnywhere = (fieldName: string) => {
        return selectedFilters.some((filter: FieldInfo) => filter.name === fieldName) ||
            selectedRows.some((row: FieldInfo) => row.name === fieldName) ||
            selectedColumns.some((col: FieldInfo) => col.name === fieldName) ||
            selectedValues.some((value: FieldInfo) => value.name === fieldName);
    };

    // Helper function to reorder items within an array
    const reorderArray = (array: FieldInfo[], fromIndex: number, toIndex: number): FieldInfo[] => {
        const result = [...array];
        const [removed] = result.splice(fromIndex, 1);
        result.splice(toIndex, 0, removed);
        return result;
    };

    // Check if a field can be dropped in a specific area (Excel-like restrictions)
    const canDropField = (fieldType: string, targetArea: string, fieldData: FieldInfo | null, sourceArea?: string) => {
        if (fieldType === 'measure' || fieldType === 'member') {
            // Measures can only be dropped in Values area
            return targetArea === 'values';
        } else if (fieldType === 'dimension') {
            // Dimensions can be dropped in Filters, Rows, and Columns, but NOT in Values
            if (targetArea === 'filters') {
                return true; // Filters (Point of View) can have any dimension without restrictions
            } else if (targetArea === 'rows') {
                // Allow if not in columns, or if moving from columns or other sections
                if (sourceArea === 'available' || !fieldData?.name) {
                    return true; // Always allow new fields from available list
                }
                const isInColumns = selectedColumns.some((col: FieldInfo) => col.name === fieldData.name);
                return !isInColumns || sourceArea === 'columns';
            } else if (targetArea === 'columns') {
                // Allow if not in rows, or if moving from rows or other sections
                if (sourceArea === 'available' || !fieldData?.name) {
                    return true; // Always allow new fields from available list
                }
                const isInRows = selectedRows.some((row: FieldInfo) => row.name === fieldData.name);
                return !isInRows || sourceArea === 'rows';
            }
            return false;
        }
        return false;
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetArea: string, targetIndex?: number) => {
        e.preventDefault();
        const fieldData = JSON.parse(e.dataTransfer.getData('field'));
        const sourceArea = e.dataTransfer.getData('sourceArea');
        const sourceIndex = parseInt(e.dataTransfer.getData('sourceIndex') || '-1');

        // Handle reordering within the same section
        if (sourceArea === targetArea && sourceIndex >= 0 && targetIndex !== undefined) {
            switch (targetArea) {
                case 'filters':
                    if (sourceIndex !== targetIndex) {
                        setSelectedFilters(reorderArray(selectedFilters, sourceIndex, targetIndex));
                    }
                    break;
                case 'rows':
                    if (sourceIndex !== targetIndex) {
                        setSelectedRows(reorderArray(selectedRows, sourceIndex, targetIndex));
                    }
                    break;
                case 'columns':
                    if (sourceIndex !== targetIndex) {
                        setSelectedColumns(reorderArray(selectedColumns, sourceIndex, targetIndex));
                    }
                    break;
                case 'values':
                    if (sourceIndex !== targetIndex) {
                        setSelectedValues(reorderArray(selectedValues, sourceIndex, targetIndex));
                    }
                    break;
            }
            setDraggedFieldType(null);
            return;
        }

        // If dragging from one section to another, remove from source first
        if (sourceArea && sourceArea !== 'available' && sourceArea !== targetArea) {
            removeField(fieldData.name, sourceArea);
        }

        // Check if the field can be dropped in this area
        if (!canDropField(fieldData.type, targetArea, fieldData, sourceArea)) {
            // Show error message or visual feedback
            console.warn(`Cannot drop ${fieldData.type} field "${fieldData.caption}" in ${targetArea} area`);

            // Set conflict message for better UX
            if (fieldData.type === 'dimension' && (targetArea === 'rows' || targetArea === 'columns')) {
                const conflictArea = targetArea === 'rows' ? 'columns' : 'rows';
                setDragConflict({
                    message: `Cannot use ${fieldData.caption} in ${targetArea} - it's already in ${conflictArea}`,
                    targetArea
                });
            }

            setDraggedFieldType(null);
            return;
        }

        // Handle movement between sections (remove from source if different from target)
        if (fieldData.type === 'dimension' && sourceArea !== 'available' && sourceArea !== targetArea) {
            // Remove from source area
            removeField(fieldData.name, sourceArea);
        }

        // Handle movement from available fields to rows/columns (remove from opposite area)
        if (fieldData.type === 'dimension' && sourceArea === 'available' && (targetArea === 'rows' || targetArea === 'columns')) {
            const isInRows = selectedRows.some((row: FieldInfo) => row.name === fieldData.name);
            const isInColumns = selectedColumns.some((col: FieldInfo) => col.name === fieldData.name);

            // If field is in the opposite area, remove it first
            if (targetArea === 'rows' && isInColumns) {
                removeField(fieldData.name, 'columns');
            } else if (targetArea === 'columns' && isInRows) {
                removeField(fieldData.name, 'rows');
            }
        }

        // Add field to target area (only if not already present)
        switch (targetArea) {
            case 'filters':
                if (!selectedFilters.find((item: FieldInfo) => item.name === fieldData.name)) {
                    setSelectedFilters([...selectedFilters, fieldData]);

                    // Auto-open filter dialog in design tab
                    if (activeTab === 'design') {
                        // Use setTimeout to ensure state is updated before opening dialog
                        setTimeout(() => {
                            handleOpenFilter(fieldData);
                        }, 100);
                    }
                }
                break;
            case 'rows':
                if (!selectedRows.find((item: FieldInfo) => item.name === fieldData.name)) {
                    setSelectedRows([...selectedRows, fieldData]);
                }
                break;
            case 'columns':
                if (!selectedColumns.find((item: FieldInfo) => item.name === fieldData.name)) {
                    setSelectedColumns([...selectedColumns, fieldData]);
                }
                break;
            case 'values':
                if (!selectedValues.find((item: FieldInfo) => item.name === fieldData.name)) {
                    setSelectedValues([...selectedValues, fieldData]);
                }
                break;
            default:
                break;
        }

        setDraggedFieldType(null);
    };

    // Remove field from area
    const removeField = (fieldName: string, targetArea: string) => {
        switch (targetArea) {
            case 'filters':
                setSelectedFilters(selectedFilters.filter(item => item.name !== fieldName));
                setFilterValues(prev => {
                    const newFilterValues = { ...prev };
                    delete newFilterValues[fieldName];
                    return newFilterValues;
                });
                break;
            case 'rows':
                setSelectedRows(selectedRows.filter(item => item.name !== fieldName));
                break;
            case 'columns':
                setSelectedColumns(selectedColumns.filter(item => item.name !== fieldName));
                break;
            case 'values':
                setSelectedValues(selectedValues.filter(item => item.name !== fieldName));
                break;
            default:
                break;
        }

        // Clear conflict message when a field is removed
        setDragConflict(null);
    };

    // Handle field ordering
    const handleOrderField = (field: FieldInfo, currentIndex: number, fieldType: string) => {
        let newIndex;
        if (currentIndex === 0) {
            // If first item, move to last
            newIndex = -1; // Will be handled as last position
        } else {
            // Move up one position
            newIndex = currentIndex - 1;
        }

        switch (fieldType) {
            case 'rows':
                const newRows = [...selectedRows];
                const [movedRow] = newRows.splice(currentIndex, 1);
                if (newIndex === -1) {
                    newRows.push(movedRow);
                } else {
                    newRows.splice(newIndex, 0, movedRow);
                }
                setSelectedRows(newRows);
                break;
            case 'columns':
                const newColumns = [...selectedColumns];
                const [movedColumn] = newColumns.splice(currentIndex, 1);
                if (newIndex === -1) {
                    newColumns.push(movedColumn);
                } else {
                    newColumns.splice(newIndex, 0, movedColumn);
                }
                setSelectedColumns(newColumns);
                break;
        }
    };

    // Filter fields based on debounced search term for better performance
    const filteredFields = availableFields.filter(field =>
        field.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        field.caption.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    );


    // Generate and execute MDX query
    const executeQuery = async (
        rowSet: string | null = null,
        columnSet: string | null = null,
        filterValuesToUse: FilterValues | null = null,
    ) => {
        if (!selectedCube) {
            setError('Please select a cube first');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // Use provided filter values or current state
            const activeFilterValues = filterValuesToUse || filterValues;

            // Generate MDX query
            const mdxQuery = await service.generateDrillDownMDXQuery(
                selectedCube,
                selectedValues.map(v => v.name),
                selectedRows.map(r => r.name),
                selectedColumns.map(c => c.name),
                columnSet,
                rowSet,
                activeFilterValues
            );

            // Execute the query
            const xmlResponse = await service.executeMDX(mdxQuery);

            // Parse the XML response
            const { data, fields: parsedFields, dynamicColumns } = parseXmlToPivotData(xmlResponse, {}, selectedColumns, cubeInfo, selectedValues.length > 1);
            setParsedData(data);

            setFields(parsedFields);
            setDynamicColumns(dynamicColumns || []);

            // Switch to Preview tab after successful query execution
            // setActiveTab('preview');

        } catch (err) {
            console.error('Error executing query:', err);
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setIsLoading(false);
            // Clear all loading states for drill-down operations
            setLoadingColumnDrillDown(new Set());
            setLoadingRowDrillDown(new Set());
        }
    };

    // End session when component unmounts
    useEffect(() => {
        return () => {
            if (service.isSessionActive()) {
                service.endSession().catch(console.error);
            }
        };
    }, [service]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (showCubeDropdown) {
                const target = event.target as Element;
                if (!target.closest('.cube-dropdown-container')) {
                    setShowCubeDropdown(false);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showCubeDropdown]);

    const handleRunReport = () => {
        setFilterResetKey(prev => prev + 1); // Force FilterDialog to reset
        executeQuery(null, null, null);
        setDrillDownDetails(new Map());
        // Reset selected charts when running a new report
        setSelectedCharts(new Set());
    };

    // Filter dialog functions
    const handleOpenFilter = (field: FieldInfo) => {
        setCurrentFilterField(field);
        setIsFilterDialogOpen(true);
    };

    const handleCloseFilter = () => {
        setIsFilterDialogOpen(false);
        setCurrentFilterField(null);
    };

    const handleLoadFilterValues = async (dimensionName: string, parentMember?: string): Promise<Array<{ key: string, value: string[] }>> => {
        const cacheKey = parentMember ? `${dimensionName}_${parentMember}` : dimensionName;

        if (availableFilterValues[cacheKey]) {
            return availableFilterValues[cacheKey];
        }

        try {
            // Load dimension members using the XMLA service with drill-down support and cubeInfo
            const members = await service.discoverDimensionMembers(selectedCube, dimensionName, parentMember, cubeInfo);

            // Extract the values with paths from the structured data
            const values = members.map(member => ({ key: member.value, value: member.path }));
            setAvailableFilterValues(prev => ({
                ...prev,
                [cacheKey]: values
            }));
            return values;
        } catch (error) {
            console.error('Error loading filter values:', error);
            return [];
        }
    };


    const handleApplyFilter = (selectedValues: HierarchicalValue[]) => {
        if (!currentFilterField) return;

        // Create the new filter values object with the hierarchical values
        const newFilterValues: FilterValues = {
            ...filterValues,
            [currentFilterField.name]: {
                values: selectedValues, // Use hierarchical values directly
                exclude: false, // Always false since we removed the exclude functionality
                fieldLocation: getFieldLocation(currentFilterField.name)
            }
        };

        // Update state - just save the filter changes without running the report
        setFilterValues(newFilterValues);
        setFilterResetKey(prev => prev + 1); // Force FilterDialog to reset
    };

    // Handler for applying date filter from DateVariableSelector
    const handleApplyDateFilter = (dimensionName: string, filteredMembers: HierarchicalValue[]) => {
        // Find the field info for this dimension
        const dimensionField = availableFields.find(f => f.name === dimensionName);
        if (!dimensionField) return;

        // Add to selectedFilters if not already there
        if (!selectedFilters.some(f => f.name === dimensionName)) {
            setSelectedFilters([...selectedFilters, dimensionField]);
        }

        // Create the new filter values object
        const newFilterValues: FilterValues = {
            ...filterValues,
            [dimensionName]: {
                values: filteredMembers,
                exclude: false,
                fieldLocation: getFieldLocation(dimensionName)
            }
        };

        // Update state
        setFilterValues(newFilterValues);
        setFilterResetKey(prev => prev + 1);
    };

    // Memoized helper function to determine if a field is in rows or columns
    const getFieldLocation = useCallback((fieldName: string): 'rows' | 'columns' | null => {
        const isInRows = selectedRows.some(row => row.name === fieldName);
        const isInColumns = selectedColumns.some(col => col.name === fieldName);

        if (isInRows) return 'rows';
        if (isInColumns) return 'columns';
        return null;
    }, [selectedRows, selectedColumns]);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                {/* Report Details Bar */}
                <div className="flex items-center justify-between px-8 py-3 bg-white border-t border-gray-100">
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-2">
                                <FileSpreadsheet className="w-4 h-4 text-gray-600" />
                                <Label className="text-sm font-medium text-gray-700 whitespace-nowrap">Report Name:</Label>
                            </div>
                            <input
                                type="text"
                                placeholder="Enter report name..."
                                value={reportName}
                                onChange={(e) => setReportName(e.target.value)}
                                className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <SaveReportDialog
                                reportConfig={{
                                    selectedRows,
                                    selectedColumns,
                                    selectedValues,
                                    selectedFilters,
                                    filterValues
                                }}
                                cubeId={selectedCube}
                                reportName={reportName}
                                onReportNameChange={(name) => setReportName(name)}
                                cubeName={cubes.find(cube => cube.name === selectedCube)?.name || selectedCube}
                                dataSource={selectedConnection?.name || "Default"}
                                existingReport={currentReport}
                                onSave={async (reportId) => {
                                    // Always fetch and update the current report after save (create or update)
                                    try {
                                        const savedReport = await reportCatalogService.getReportById(reportId);
                                        if (savedReport) {
                                            setCurrentReport(savedReport);
                                            setReportName(savedReport.name || 'New Report');
                                        }
                                    } catch (error) {
                                        console.error('Failed to refresh report data:', error);
                                    }
                                }}
                                trigger={
                                    <Button variant="outline" size="sm" disabled={!selectedCube} className="flex items-center space-x-1 text-xs">
                                        <Save className="w-3 h-3" />
                                        <span>{currentReport ? 'Update Report' : 'Save Report'}</span>
                                    </Button>
                                }
                            />
                        </div>
                        <div className="flex items-center space-x-3">
                            {
                                availableFields.length > 0 ? (
                                    <>
                                        <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                            {availableFields.length} Fields
                                        </div>
                                        <div className={`flex items-center space-x-1 text-green-600`}>
                                            <div className={`w-2 h-2 bg-green-500 rounded-full`}></div>
                                            <span className="text-sm font-medium">Ready</span>
                                        </div>
                                    </>
                                )
                                    : (
                                        <div className={`flex items-center space-x-1 text-red-600`}>
                                            <div className={`w-2 h-2 bg-red-500 rounded-full`}></div>
                                            <span className="text-sm font-medium">No fields</span>
                                        </div>
                                    )
                            }
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">K-Cube:</span>
                            <Badge variant={cubeInfo.name ? 'default' : 'outline'} className={`bg-blue-50 text-${cubeInfo.name ? 'blue' : 'red'}-700 border-blue-200 text-xs px-1.5 py-0.5`}>
                                {cubeInfo.name ? 'Connected' : 'Disconnected'}
                            </Badge>
                        </div>
                        <CubeDropdown
                            cubes={cubes}
                            selectedCube={selectedCube}
                            showDropdown={showCubeDropdown}
                            onCubeSelect={(cubeName) => {
                                handleCubeChange(cubeName);
                                setShowCubeDropdown(false);
                            }}
                            onToggleDropdown={() => setShowCubeDropdown(!showCubeDropdown)}
                            onRefresh={() => selectedCube && loadCubeFields(selectedCube)}
                            isLoading={isConnectionLoading || isCubeLoading}
                        />
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex h-screen">
                {/* Left Panel: Available Fields - Collapsible */}
                <div className={`${isLeftPanelCollapsed ? 'w-20' : 'w-80'} bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out relative`}>
                    {/* Collapse/Expand Button */}
                    <div className="absolute top-4 right-[-17px] z-20">
                        <button
                            onClick={() => setIsLeftPanelCollapsed(!isLeftPanelCollapsed)}
                            className="p-2 rounded-lg bg-white shadow-md border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                            title={isLeftPanelCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                        >
                            {isLeftPanelCollapsed ? (
                                <ChevronRight className="w-4 h-4 text-gray-600" />
                            ) : (
                                <ChevronLeft className="w-4 h-4 text-gray-600" />
                            )}
                        </button>
                    </div>

                    {/* Panel Content - Hidden when collapsed */}
                    <div className={`${isLeftPanelCollapsed ? 'hidden' : 'block'} flex flex-col h-full`}>
                        <div className='p-3 border-b border-gray-100 bg-gradient-to-r from-teal-50 to-blue-50'>
                            {/* Panel Header */}
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-lg font-semibold text-gray-900">Available Fields</h3>
                                <Badge className="bg-teal-100 text-teal-800 border-teal-200 text-xs font-medium px-2 py-0.5 h-5">
                                    {(availableFields.length || 0)}
                                </Badge>
                            </div>

                            {/* Cube Info */}
                            <div className="mb-3">
                                <div className="flex items-center space-x-2 mb-1">
                                    <Package className="w-4 h-4 text-teal-600" />
                                    <span className="font-medium text-sm text-teal-900">{cubeInfo.name}</span>
                                </div>
                                {cubeInfo.description && <p className="text-xs text-teal-700">{cubeInfo.description}</p>}
                            </div>
                            <div className="grid grid-cols-3 gap-2 mb-3">
                                <div className="text-center p-2 bg-blue-50 rounded">
                                    <div className="text-lg font-bold text-blue-700">{cubeInfo.dimensionCount || 0}</div>
                                    <div className="text-xs text-blue-600">Dimensions</div>
                                </div>
                                <div className="text-center p-2 bg-green-50 rounded">
                                    <div className="text-lg font-bold text-green-700">{cubeInfo.measureCount || 0}</div>
                                    <div className="text-xs text-green-600">Measures</div>
                                </div>
                                <div className="text-center p-2 bg-purple-50 rounded">
                                    <div className="text-lg font-bold text-purple-700">{cubeInfo.calculatedMembers?.length || 0}</div>
                                    <div className="text-xs text-purple-600">Calculated</div>
                                </div>
                            </div>
                            {/* Search Box */}
                            <Input placeholder="Search fields..." className="w-full border-teal-200 focus:border-teal-400" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                            {/* Instructions */}
                            <div className="flex items-center justify-between mt-2">
                                <span className="text-xs text-gray-500">Drag fields to report areas</span>
                                <span className="text-xs text-gray-400">⇅ Scroll for more</span>
                            </div>
                        </div>

                        {/* Conflict Message Display */}
                        {dragConflict && (
                            <div className="mx-4 mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                <div className="flex items-center space-x-2">
                                    <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                    <span className="text-sm text-yellow-800 font-medium">Conflict:</span>
                                    <span className="text-sm text-yellow-700">{dragConflict.message}</span>
                                </div>
                            </div>
                        )}

                        {/* Fields List */}
                        <div className="flex-1 overflow-y-auto p-4" data-testid="available-fields-container">
                            {isLoading ? (
                                <div className="text-center py-8">
                                    <p className="text-sm text-gray-600">Loading fields from cube...</p>
                                </div>
                            ) : filteredFields.length > 0 ? (
                                <div className="space-y-2">
                                    {filteredFields.map((field, index) => {
                                        const isInUseAnywhere = isFieldInUseAnywhere(field.name);

                                        return (
                                            <div
                                                key={index}
                                                className={`field-item draggable-field flex items-center space-x-3 p-3 rounded-lg border hover:bg-gray-50 transition-all duration-200 ease-in-out ${field.type === 'dimension'
                                                    ? 'border-l-4 border-l-blue-500'
                                                    : field.type === 'measure' ? 'border-l-4 border-l-green-500'
                                                        : field.type === 'member' ? 'border-l-4 border-l-purple-500'
                                                            : ''
                                                    } ${isInUseAnywhere ? 'bg-blue-50 border-blue-200' : ''} ${field.hasIssue ? 'border-red-200 bg-red-50' : ''
                                                    }`}
                                                data-testid={`field-${field.type}-${field.name.replace(/[^a-zA-Z0-9]/g, '-')}`}
                                                data-field-name={field.caption}
                                                data-field-type={field.type}
                                                draggable={true}
                                                onDragStart={(e) => handleDragStart(e, field)}
                                                onDragEnd={handleDragEnd}
                                                title={`Drag to add ${field.caption}`}
                                            >
                                                <div className="flex-shrink-0">
                                                    {field.type === 'measure' ? (
                                                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                        </svg>
                                                    ) : field.type === 'member' ? (
                                                        <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                        </svg>
                                                    ) : field.type === 'dimension' ? (
                                                        <Image src={CubeIcon} alt="Cube Icon" className="w-4 h-4 text-blue-600" width={16} height={16} />
                                                    ) : (
                                                        <Image src={CubeIcon} alt="Cube Icon" className="w-4 h-4 text-blue-600" width={16} height={16} />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center space-x-2">
                                                        <span className="text-sm font-medium text-gray-900 truncate">{field.caption}</span>
                                                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                                            {field.type}
                                                        </span>
                                                    </div>
                                                </div>
                                                {field.hasIssue && (
                                                    <div className="flex-shrink-0">
                                                        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">1 Issue</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <p className="text-sm text-gray-600">
                                        {searchTerm ? 'No fields match your search' : 'No fields available'}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Collapsed Panel - Show counts like Cube Builder */}
                    {isLeftPanelCollapsed && (
                        <div className="flex flex-col h-full items-center space-y-6 py-8">
                            {/* Dimensions Count */}
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-700">
                                    {cubeInfo.dimensionCount || 0}
                                </div>
                                <div className="text-xs text-blue-600 font-semibold mt-1">
                                    Dimensions
                                </div>
                            </div>

                            {/* Measures Count */}
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-700">
                                    {cubeInfo.measureCount || 0}
                                </div>
                                <div className="text-xs text-green-600 font-semibold mt-1">
                                    Measures
                                </div>
                            </div>

                            {/* Calculated Members Count */}
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-700">
                                    {cubeInfo.calculatedMembers?.length || 0}
                                </div>
                                <div className="text-xs text-purple-600 font-semibold mt-1">
                                    Calculated
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Panel: Dimension Layout Grid */}
                <div className={`bg-white ${isLeftPanelCollapsed ? 'w-[calc(100%-80px)]' : 'w-[calc(100%-320px)]'} transition-all duration-300`}>
                    {/* Navigation Tabs */}
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                        <div className="border-b border-gray-200 bg-white px-6">
                            <TabsList className="grid w-full grid-cols-4 max-w-md">
                                <TabsTrigger value="design" className="flex items-center space-x-2 cursor-pointer">
                                    <Grid3X3 className="w-4 h-4" />
                                    <span>Design</span>
                                </TabsTrigger>
                                <TabsTrigger value="charts" className="flex items-center space-x-2 cursor-pointer">
                                    <ChartBar className="w-4 h-4" />
                                    <span>Charts</span>
                                </TabsTrigger>
                                <TabsTrigger value="insights" className="flex items-center space-x-2 cursor-pointer">
                                    <Lightbulb className="w-4 h-4" />
                                    <span>Insights</span>
                                </TabsTrigger>
                            </TabsList>
                        </div>
                        <TabsContent value="design" className="h-full p-6 overflow-y-auto bg-gray-50">
                            {/* Panel Header */}
                            <div className="bg-white rounded-xl shadow-lg border-0 p-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold text-gray-900">Dimension Layout Grid</h3>
                                    <div title={isLoading || !selectedCube || selectedValues.length === 0 ? 'Please select at least one value field' : 'Run Report'}>
                                        <Button
                                            onClick={handleRunReport}
                                            disabled={(isLoading || !selectedCube) || selectedValues.length === 0}
                                            size="sm"
                                            className="bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 flex items-center space-x-1 text-xs"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                    <span>Generating...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Play className="w-3 h-3" />
                                                    <span>Run Report</span>
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                                <div className="space-y-8">
                                    {/* Point of View (Filters) - Full Width */}
                                    <FieldDropZone
                                        title="Point of View"
                                        icon={
                                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                            </svg>
                                        }
                                        fields={selectedFilters}
                                        fieldType="filters"
                                        placeholder="Drag dimensions here to set fixed filters"
                                        draggedFieldType={draggedFieldType}
                                        draggedFieldIndex={draggedFieldIndex}
                                        draggedFieldSource={draggedFieldSource}
                                        dragOverIndex={dragOverIndex}
                                        dragOverArea={dragOverArea}
                                        onDragOver={handleDragOver}
                                        onDrop={handleDrop}
                                        onDragStart={handleDragStart}
                                        onDragEnd={handleDragEnd}
                                        onRemoveField={removeField}
                                        onOrderField={handleOrderField}
                                        canDropField={canDropField}
                                        filterValues={filterValues}
                                        onOpenFilter={handleOpenFilter}
                                    />

                                    {/* Values - Full Width */}
                                    <FieldDropZone
                                        title="Values"
                                        icon={
                                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                            </svg>
                                        }
                                        fields={selectedValues}
                                        fieldType="values"
                                        placeholder="Drag measures here to add values"
                                        draggedFieldType={draggedFieldType}
                                        draggedFieldIndex={draggedFieldIndex}
                                        draggedFieldSource={draggedFieldSource}
                                        dragOverIndex={dragOverIndex}
                                        dragOverArea={dragOverArea}
                                        onDragOver={handleDragOver}
                                        onDrop={handleDrop}
                                        onDragStart={handleDragStart}
                                        onDragEnd={handleDragEnd}
                                        onRemoveField={removeField}
                                        onOrderField={handleOrderField}
                                        canDropField={canDropField}
                                    />

                                    {/* Rows and Columns - 50% width each */}
                                    <div className="grid grid-cols-2 gap-6">
                                        {/* Rows */}
                                        <FieldDropZone
                                            title="Rows"
                                            icon={<Image src={CubeIcon} alt="Cube Icon" className="w-4 h-4 text-blue-600" width={16} height={16} />}
                                            fields={selectedRows}
                                            fieldType="rows"
                                            placeholder="Drag dimensions here for row data"
                                            draggedFieldType={draggedFieldType}
                                            draggedFieldIndex={draggedFieldIndex}
                                            draggedFieldSource={draggedFieldSource}
                                            dragOverIndex={dragOverIndex}
                                            dragOverArea={dragOverArea}
                                            onDragOver={handleDragOver}
                                            onDrop={handleDrop}
                                            onDragStart={handleDragStart}
                                            onDragEnd={handleDragEnd}
                                            onRemoveField={removeField}
                                            onOrderField={handleOrderField}
                                            canDropField={canDropField}
                                        />

                                        {/* Columns */}
                                        <FieldDropZone
                                            title="Columns"
                                            icon={<Image src={CubeIcon} alt="Cube Icon" className="w-4 h-4 text-blue-600" width={16} height={16} />}
                                            fields={selectedColumns}
                                            fieldType="columns"
                                            placeholder="Drag dimensions here for column data"
                                            draggedFieldType={draggedFieldType}
                                            draggedFieldIndex={draggedFieldIndex}
                                            draggedFieldSource={draggedFieldSource}
                                            dragOverIndex={dragOverIndex}
                                            dragOverArea={dragOverArea}
                                            onDragOver={handleDragOver}
                                            onDrop={handleDrop}
                                            onDragStart={handleDragStart}
                                            onDragEnd={handleDragEnd}
                                            onRemoveField={removeField}
                                            onOrderField={handleOrderField}
                                            canDropField={canDropField}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1">
                                {parsedData && fields.length > 0 ? (
                                    <CustomPivotTable
                                        cubeInfo={cubeInfo}
                                        data={parsedData}
                                        fields={fields}
                                        selectedRows={selectedRows}
                                        selectedColumns={selectedColumns}
                                        selectedValues={selectedValues}
                                        dynamicColumns={dynamicColumns}
                                        onDrillDownUpdate={addOrUpdateDrillDown}
                                        setLoadingColumnDrillDown={setLoadingColumnDrillDown}
                                        loadingColumnDrillDown={loadingColumnDrillDown}
                                        setLoadingRowDrillDown={setLoadingRowDrillDown}
                                        loadingRowDrillDown={loadingRowDrillDown}
                                        selectedFilters={selectedFilters}
                                        filterValues={filterValues}
                                        onOpenFilter={handleOpenFilter}
                                        // onLoadDimensionMembers={handleLoadFilterValues}
                                        // onApplyDateFilter={handleApplyDateFilter}
                                        showSummary={true}
                                        summaryMode="full"
                                        summaryConfig={{
                                            topN: 10,
                                            enablePeriodComparison: true,
                                            generateInsights: true,
                                            detectChallenges: true,
                                            significantChangeThreshold: 5
                                        }}
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full bg-white rounded-xl border-2 border-dashed border-gray-200 my-5 py-16">
                                        <div className="text-center">
                                            <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                                </svg>
                                            </div>
                                            <p className="text-gray-600 text-lg font-semibold mb-2">No data to preview</p>
                                            <p className="text-gray-500 text-sm">Please run a report first</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="charts" className="h-full p-6 overflow-hidden bg-gray-50">
                            <ChartSelector
                                data={parsedData}
                                fields={fields}
                                selectedRows={selectedRows}
                                selectedColumns={selectedColumns}
                                selectedValues={selectedValues}
                                dynamicColumns={dynamicColumns}
                                cubeInfo={cubeInfo}
                                selectedCharts={selectedCharts}
                                onSelectedChartsChange={setSelectedCharts}
                                onDrillDownUpdate={addOrUpdateDrillDown}
                                drillDownDetails={drillDownDetails as any}
                            />
                        </TabsContent>

                        <TabsContent value="insights" className="h-full p-6 overflow-hidden bg-gray-50">
                            <div className="flex items-center justify-center h-full bg-white rounded-xl border-2 border-dashed border-gray-200">
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                                        <Lightbulb className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <p className="text-gray-600 text-lg font-semibold mb-2">Insights Coming Soon</p>
                                    <p className="text-gray-500 text-sm">AI-powered insights will be available here</p>
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            {/* Error Message */}
            {
                error && (
                    <div className="fixed bottom-4 right-4 bg-red-50 border border-red-200 rounded-lg p-4 shadow-lg max-w-md">
                        <div className="flex items-start space-x-3">
                            <svg className="w-5 h-5 text-red-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            <div>
                                <h3 className="text-red-800 font-medium">Error</h3>
                                <p className="text-red-700 text-sm mt-1">{error}</p>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Loading Overlay */}
            {
                isLoading && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 shadow-xl">
                            <div className="text-center">
                                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
                                <p className="text-gray-600">Loading...</p>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Filter Dialog */}
            <FilterDialog
                key={filterResetKey}
                isOpen={isFilterDialogOpen}
                onClose={handleCloseFilter}
                dimensionName={currentFilterField?.caption || ''}
                availableValues={currentFilterField ? availableFilterValues[currentFilterField.name] || [] : []}
                selectedValues={currentFilterField ? (filterValues[currentFilterField.name]?.values || []) : []}
                onApply={handleApplyFilter}
                onLoadValues={handleLoadFilterValues}
                cubeInfo={cubeInfo}
            />
        </div>
    );
};

export default ReportStudio;

