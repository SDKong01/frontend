"use client";
import UniversalChart from '@/components/composed/UniversalChart';
import { convertToXY } from '@/services/senna/mlFlow';
import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2Icon } from 'lucide-react';

interface CorrelationExplorerProps {
    data?: any;
    loading?: boolean;
    additionalData?: any;
    onColumnsChange?: (xColumn: string, yColumn: string) => void;
    toggleOption?: (optionId: string) => void;
}

export const CorrelationExplorer = ({ data, additionalData, onColumnsChange, loading = false, toggleOption }: CorrelationExplorerProps) => {
    const columns = additionalData?.select_dataset?.columns || [];

    // Use results data if available, otherwise show placeholder data
    const results = data?.result;
    const totalRecords = results?.total_count || 58301;
    const churnedUsers = results?.churned_users || 5453;
    const activeUsers = results?.active_users || 52848;

    // Get initial columns from results parameters if available, otherwise use defaults
    const initialXColumn = data?.parameters?.analysis_config?.x_column || "days_active_28d";
    const initialYColumn = data?.parameters?.analysis_config?.y_column || "total_secs_28d";

    const [xColumn, setXColumn] = useState<string>(initialXColumn);
    const [yColumn, setYColumn] = useState<string>(initialYColumn);

    // Update selected columns when columns are available or when results change
    useEffect(() => {
        if (data?.parameters?.analysis_config?.x_column && data?.parameters?.analysis_config?.y_column) {
            const newXColumn = data.parameters.analysis_config.x_column;
            const newYColumn = data.parameters.analysis_config.y_column;
            if (newXColumn !== xColumn) setXColumn(newXColumn);
            if (newYColumn !== yColumn) setYColumn(newYColumn);
        } else if (columns.length > 0) {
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

    const chartData = convertToXY(results, 'x_bin_edges', 'y_bin_edges', 'churn_rate');
    return (
        <div className='p-6 mb-6'>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Correlation Explorer</h3>
                {toggleOption && (
                    <button 
                        className='cursor-pointer' 
                        type='button' 
                        onClick={() => toggleOption('correlation-explorer')}
                    >
                        <Trash2Icon size={20} className='text-[#9CA3AF] hover:text-red-700' />
                    </button>
                )}
            </div>

            {/* Key Metrics */}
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

            {/* Column Selection */}
            <div className="flex justify-between items-center mb-6 gap-4">
                <div className="flex items-center gap-2 flex-1">
                    <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Column A</label>
                    <Select
                        value={xColumn}
                        onValueChange={handleXColumnChange}
                        disabled={loading || columns.length === 0}
                    >
                        <SelectTrigger className="w-full">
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
                <div className="flex items-center gap-2 flex-1">
                    <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Column B</label>
                    <Select
                        value={yColumn}
                        onValueChange={handleYColumnChange}
                        disabled={loading || columns.length === 0}
                    >
                        <SelectTrigger className="w-full">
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

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                {loading ? (
                    <div className="mb-4 flex items-center gap-2 h-[500px] justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="text-sm text-blue-600">Processing analysis for {xColumn} vs {yColumn}...</span>
                    </div>
                ) : (
                    <UniversalChart
                        data={chartData}
                        config={{
                            type: 'heatmap',
                            title: 'Correlation Explorer',
                            xAxisTitle: xColumn,
                            yAxisTitle: yColumn,
                            showLegend: false,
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
        </div>
    );
};
