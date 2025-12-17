"use client";
import UniversalChart, { type Surface3DData } from '@/components/composed/UniversalChart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { convertToXY } from '@/services/senna/mlFlow';
import React, { useEffect, useState, useMemo } from 'react';
import { Trash2Icon } from 'lucide-react';

interface StackedBarTrace {
    x: (string | number)[];
    y: number[];
    name: string;
    orientation: 'h' | 'v';
    type: 'bar';
}

interface SegmentCrosstabProps {
    data?: any;
    additionalData?: any;
    onColumnsChange?: (xColumn: string, yColumn: string) => void;
    loading?: boolean;
    toggleOption?: (optionId: string) => void;
}

export const SegmentCrosstab = ({ data, additionalData, onColumnsChange, loading = false, toggleOption }: SegmentCrosstabProps) => {
    const columns = additionalData?.select_dataset?.columns || [];
    const results = data?.result;
    const totalRecords = results?.total_records || 58301;
    const churnedUsers = results?.churned_users || 5453;
    const activeUsers = results?.active_users || 52848;

    // Get initial columns from results parameters if available, otherwise use defaults
    const initialXColumn = data?.parameters?.analysis_config?.row_column || data?.parameters?.analysis_config?.x_column || "registered_via";
    const initialYColumn = data?.parameters?.analysis_config?.col_column || data?.parameters?.analysis_config?.y_column || "is_churn";

    const [xColumn, setXColumn] = useState<string>(initialXColumn);
    const [yColumn, setYColumn] = useState<string>(initialYColumn);
    const [activeTab, setActiveTab] = useState<string>("distribution");

    // Update selected columns when columns are available or when results change
    useEffect(() => {
        const rowCol = data?.parameters?.analysis_config?.row_column;
        const colCol = data?.parameters?.analysis_config?.col_column;
        const xCol = data?.parameters?.analysis_config?.x_column;
        const yCol = data?.parameters?.analysis_config?.y_column;

        if (rowCol || xCol) {
            const newXColumn = rowCol || xCol;
            if (newXColumn !== xColumn) setXColumn(newXColumn);
        }
        if (colCol || yCol) {
            const newYColumn = colCol || yCol;
            if (newYColumn !== yColumn) setYColumn(newYColumn);
        }

        if (columns.length > 0) {
            // Use first two columns as defaults if available
            if (columns[0] && (!xColumn || !columns.includes(xColumn))) {
                setXColumn(columns[0]);
            }
            if (columns[1] && (!yColumn || !columns.includes(yColumn))) {
                setYColumn(columns[1]);
            }
        }
    }, [columns, data, xColumn, yColumn]);

    const handleXColumnChange = (value: string) => {
        setXColumn(value);
        if (onColumnsChange) {
            onColumnsChange(value, yColumn);
        }
    };

    const handleYColumnChange = (value: string) => {
        setYColumn(value);
        if (onColumnsChange) {
            onColumnsChange(xColumn, value);
        }
    };

    // Process data for different chart types
    const distributionData = useMemo(() => {
        return convertToXY(results, 'rows', 'columns', 'churn_rate');
    }, [results]);

    const churnRateData = useMemo((): StackedBarTrace[] => {
        if(!results) return [];
        const { rows, columns, counts } = results;

        if (!rows || !columns || !counts) return [];

        // Each row becomes a trace in Plotly
        return rows.map((rowLabel: string, rowIndex: number) => ({
            x: columns,             // x-axis categories
            y: counts[rowIndex] || [], // values for this row
            name: `Group ${rowLabel}`, // legend label
            orientation: "h" as const,
            type: "bar" as const
        }));
    }, [results]);
    
    const surface3DData = useMemo((): Surface3DData => {
        if (!results?.rows || !results?.columns) return { x: [], y: [], z: [] };

        const rowValues = results?.rows || [];
        const colValues = results?.columns || [];
        const churnRateData = results?.churn_rate || [];

        // Validate data structure
        if (!Array.isArray(churnRateData) || churnRateData.length === 0) {
            return { x: [], y: [], z: [] };
        }

        // Convert churn_rate from array of arrays with percentage strings to numeric 2D array
        // For Plotly surface: z[i][j] is the value at x[j] and y[i]
        // So z needs to be a matrix where rows correspond to y values and columns correspond to x values
        const z: number[][] = churnRateData.map((row: string[]) => 
            row.map((rate: string) => {
                // Remove '%' and convert to number
                const numericValue = parseFloat(String(rate).replace('%', ''));
                return isNaN(numericValue) ? 0 : numericValue;
            })
        );

        // Ensure z array dimensions match
        if (z.length !== rowValues.length) {
            console.warn('Mismatch between z rows and rowValues length');
            return { x: [], y: [], z: [] };
        }

        // For Plotly 3D surface, we need:
        // - x: array of x coordinates (column values) - can be numeric or categorical
        // - y: array of y coordinates (row values) - can be numeric or categorical  
        // - z: 2D array where z[i][j] is the height at x[j], y[i]
        
        // Convert columns to numbers if they're numeric, otherwise keep as strings
        const xValues = colValues.map((val: any) => {
            const numVal = Number(val);
            return isNaN(numVal) ? val : numVal;
        });

        return {
            x: xValues,      // x-axis: column values (numeric if possible)
            y: rowValues,    // y-axis: row values (categorical)
            z: z             // z[i][j] = value at column j, row i
        };
    }, [results]);

    return (
        <div className='p-6 mb-6'>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Segment Crosstab</h3>
                {toggleOption && (
                    <button 
                        className='cursor-pointer' 
                        type='button' 
                        onClick={() => toggleOption('segment-crosstab')}
                    >
                        <Trash2Icon size={20} className='text-[#9CA3AF] hover:text-red-700' />
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 flex flex-col items-center gap-2">
                    <h4 className="text-sm font-semibold text-black-800 mb-1">Total Records</h4>
                    <p className="text-2xl font-bold text-black-900">{totalRecords.toLocaleString()}</p>
                    <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">9.35%</p>
                </div>
                <div className="p-4 flex flex-col items-center gap-2">
                    <h4 className="text-sm font-semibold text-black-800 mb-1">Churned Users</h4>
                    <p className="text-2xl font-bold text-black-900">{churnedUsers.toLocaleString()}</p>
                    <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">9.35%</p>
                </div>
                <div className="p-4 flex flex-col items-center gap-2">
                    <h4 className="text-sm font-semibold text-black-800 mb-1">Active Users</h4>
                    <p className="text-2xl font-bold text-black-900">{activeUsers.toLocaleString()}</p>
                    <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">9.35%</p>
                </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <div className='flex justify-between items-center mb-6'>
                    <TabsList className="flex w-full max-w-md bg-white gap-2 p-0">
                        <TabsTrigger value="distribution" className="data-[state=active]:bg-[#BBF7D0] text-[#94A3B8] p-2 data-[state=active]:text-[#14532D] rounded-[4px]">
                            Distribution of Users
                        </TabsTrigger>
                        <TabsTrigger value="churn-rate" className="data-[state=active]:bg-[#BBF7D0] text-[#94A3B8] p-2 data-[state=active]:text-[#14532D] rounded-[4px]">
                            Churn Rate by Segment
                        </TabsTrigger>
                        <TabsTrigger value="3d-view" className="data-[state=active]:bg-[#BBF7D0] text-[#94A3B8] p-2 data-[state=active]:text-[#14532D] rounded-[4px]">
                            3d View
                        </TabsTrigger>
                    </TabsList>
                    {/* Column Selection */}
                    <div className="flex justify-end items-center gap-4">
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Column A</label>
                            <Select
                                value={xColumn}
                                onValueChange={handleXColumnChange}
                                disabled={loading || columns.length === 0}
                            >
                                <SelectTrigger className="w-[150px]">
                                    <SelectValue placeholder={xColumn || "Select a column"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {columns.map((column: string) => (
                                        <SelectItem key={column} value={column}>
                                            {column}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Column B</label>
                            <Select
                                value={yColumn}
                                onValueChange={handleYColumnChange}
                                disabled={loading || columns.length === 0}
                            >
                                <SelectTrigger className="w-[150px]">
                                    <SelectValue placeholder={yColumn || "Select a column"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {columns.map((column: string) => (
                                        <SelectItem key={column} value={column}>
                                            {column}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
                {/* Distribution of Users Tab */}
                <TabsContent value="distribution" className="mt-0">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        {loading ? (
                            <div className="flex items-center gap-2 h-[500px] justify-center">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                <span className="text-sm text-blue-600">Processing analysis for {xColumn} vs {yColumn}...</span>
                            </div>
                        ) : (
                            <UniversalChart
                                data={distributionData}
                                config={{
                                    type: 'heatmap',
                                    title: `Distribution of Users: ${xColumn} vs ${yColumn}`,
                                    xAxisTitle: xColumn,
                                    yAxisTitle: yColumn,
                                    showLegend: true,
                                    showMarkers: false,
                                    showValues: false,
                                    showPercentages: false,
                                    showTitle: true,
                                    backgroundColor: 'white',
                                    gridColor: '#f0f0f0',
                                    fontFamily: 'Arial, sans-serif',
                                    colorScale: [
                                        [0, 'rgb(230,245,255)'],
                                        [0.5, 'rgb(70,130,180)'],
                                        [1, 'rgb(8,48,107)']
                                    ],
                                }}
                                displayModeBar={false}
                            />
                        )}
                    </div>
                </TabsContent>

                {/* Churn Rate by Segment Tab */}
                <TabsContent value="churn-rate" className="mt-0">
                    <div className="space-y-6">
                        {loading ? (
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center gap-2 h-[500px] justify-center">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                    <span className="text-sm text-blue-600">Processing analysis for {xColumn} vs {yColumn}...</span>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Overall Segment */}
                                {churnRateData.length > 0 && (
                                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                        <h4 className="text-lg font-semibold mb-4">Churn Rate by {xColumn} (Overall Segment)</h4>
                                        <UniversalChart
                                            data={churnRateData || []}
                                            config={{
                                                type: 'stacked-bar',
                                                title: '',
                                                xAxisTitle: 'Percentage of Users',
                                                yAxisTitle: yColumn,
                                                orientation: 'horizontal',
                                                showTitle: false,
                                                showLegend: true,
                                                stackedBarData: churnRateData,
                                                yAxisType: 'category',
                                                height: 400,
                                                fontFamily: 'Arial, sans-serif',
                                            }}
                                            style={{ width: '100%', height: '400px' }}
                                            displayModeBar={false}
                                        />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </TabsContent>

                {/* 3D View Tab */}
                <TabsContent value="3d-view" className="mt-0">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        {loading ? (
                            <div className="flex items-center gap-2 h-[500px] justify-center">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                <span className="text-sm text-blue-600">Processing analysis for {xColumn} vs {yColumn}...</span>
                            </div>
                        ) : (
                            <UniversalChart
                                data={surface3DData}
                                config={{
                                    type: 'surface3d',
                                    title: 'Churn Rate',
                                    xAxisTitle: yColumn,
                                    yAxisTitle: xColumn,
                                    zAxisTitle: 'Churn Rate',
                                    surface3DData: surface3DData,
                                    surfaceColorscale: [
                                        [0, '#00ff00'],
                                        [0.5, '#ffff00'],
                                        [1, '#ff0000']
                                    ],
                                    surfaceHoverTemplate: `<b>${yColumn}:</b> %{x}<br>` +
                                                          `<b>${xColumn}:</b> %{y}<br>` +
                                                          `<b>Churn Rate:</b> %{z:.2f}%<extra></extra>`,
                                    xAxisTickSuffix: '%',
                                    height: 600,
                                    showTitle: true,
                                    fontFamily: 'Arial, sans-serif',
                                }}
                                style={{ width: '100%', height: '600px' }}
                                displayModeBar={false}
                            />
                        )}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};
