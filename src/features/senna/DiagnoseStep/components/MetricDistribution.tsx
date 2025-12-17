"use client";
import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import UniversalChart from '@/components/composed/UniversalChart';
import { convertToXY } from '@/services/senna/mlFlow';
import { Trash2Icon } from 'lucide-react';

interface MetricDistributionProps {
    data?: any;
    additionalData?: Record<string, any>;
    onColumnChange?: (column: string) => void;
    isLoading?: boolean;
    isCategorical?: boolean;
    toggleOption?: (optionId: string) => void;
}

export const MetricDistribution = ({ data, additionalData, onColumnChange, isLoading = false, isCategorical = false, toggleOption }: MetricDistributionProps) => {
    const columns = additionalData?.select_dataset?.columns || [];
    const results = data?.result;
    // Get initial column from results parameters if available, otherwise use first column
    const initialColumn = data?.parameters?.analysis_config?.column || columns[0] || "";
    const [selectedColumn, setSelectedColumn] = useState<string>(initialColumn);

    // Update selected column when columns are available or when results change
    useEffect(() => {
        if (data?.parameters?.analysis_config?.column) {
            setSelectedColumn(data.parameters.analysis_config.column);
        } else if (columns.length > 0 && !selectedColumn) {
            setSelectedColumn(columns[0]);
        }
    }, [columns, data, selectedColumn]);

    const handleColumnChange = (value: string) => {
        setSelectedColumn(value);
        if (onColumnChange) {
            onColumnChange(value);
        }
    };

    const chartData = convertToXY(results, isCategorical ? 'categories' : 'bin_centers', 'counts');

    return (
        <div className="p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-black-900">{isCategorical ? 'Category Breakdown' : 'Metric Distribution'}</h3>
                {toggleOption && (
                    <button 
                        className='cursor-pointer' 
                        type='button' 
                        onClick={() => toggleOption(isCategorical ? 'category-breakdown' : 'metric-distribution')}
                    >
                        <Trash2Icon size={20} className='text-[#9CA3AF] hover:text-red-700' />
                    </button>
                )}
            </div>

            {/* Column Selection */}
            <div className="flex justify-between items-center mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Column</label>
                <Select
                    value={selectedColumn}
                    onValueChange={handleColumnChange}
                    disabled={isLoading || columns.length === 0}
                >
                    <SelectTrigger className="w-[75%]">
                        <SelectValue placeholder={selectedColumn || "Select a column"} />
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

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                {/* Loading Indicator */}
                {isLoading ? (
                    <div className="mb-4 flex items-center gap-2 h-[500px] justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="text-sm text-blue-600">Processing analysis for {selectedColumn}...</span>
                    </div>
                ) : (
                    <UniversalChart
                        data={chartData || []}
                        config={{
                            type: 'bar',
                            title: isCategorical ? 'Category Breakdown' : 'Metric Distribution',
                            xAxisTitle: selectedColumn,
                            yAxisTitle: 'Count',
                            colors: ['#1f77b4'],
                        }}
                        displayModeBar={false}
                    />
                )}
            </div>
        </div>
    );
};
