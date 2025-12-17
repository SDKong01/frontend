"use client";
import UniversalChart from '@/components/composed/UniversalChart';
import { convertToXY } from '@/services/senna/mlFlow';
import { Trash2Icon } from 'lucide-react';
import React from 'react';

interface ChurnRateOverTimeProps {
    data?: any;
    loading?: boolean;
    toggleOption?: (optionId: string) => void;
}

export const ChurnRateOverTime = ({ data, loading, toggleOption }: ChurnRateOverTimeProps) => {
    // Use results data if available, otherwise show placeholder data
    const results = data?.result;
    const averageChurn = results?.average_churn_rate.toFixed(2) || "-";
    const highestChurn = results?.highest_churn?.rate.toFixed(2) || "-";
    const lowerChurn = results?.lowest_churn?.rate.toFixed(2) || "-";
    if (loading) {
        return (
            <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <span className="ml-3 text-gray-600">Loading churn rate over time...</span>
            </div>
        );
    }
    const chartData = convertToXY(results, 'periods', 'rates');

    return (
        <div className='p-6 mb-6'>
            <div className='flex items-center justify-between mb-4'>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Churn Rate Over Time</h3>
                {toggleOption && (
                    <button className='cursor-pointer' type='button' onClick={() => toggleOption('churn-rate')}>
                        <Trash2Icon size={20} className='text-[#9CA3AF] hover:text-red-700' />
                    </button>
                )}
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 flex flex-col items-center gap-2">
                    <h4 className="text-sm font-semibold text-black-800 mb-1">Average Churn Rate</h4>
                    <p className="text-2xl font-bold text-black-900">{Number(averageChurn).toFixed(2)}%</p>
                    {/* <p className="text-xs text-blue-600">{results?.highest_churn?.period}</p> */}
                </div>
                <div className="p-4 flex flex-col items-center gap-2">
                    <h4 className="text-sm font-semibold text-black-800 mb-1">Highest Churn</h4>
                    <p className="text-2xl font-bold text-black-900">{Number(highestChurn).toFixed(2)}%</p>
                    <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">{results?.highest_churn?.period}</p>
                </div>
                <div className="p-4 flex flex-col items-center gap-2">
                    <h4 className="text-sm font-semibold text-black-800 mb-1">Lower Churn</h4>
                    <p className="text-2xl font-bold text-black-900">{lowerChurn}%</p>
                    <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">{results?.lowest_churn?.period}</p>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <UniversalChart
                    data={chartData}
                    config={{
                        type: 'line',
                        title: 'Churn Rate',
                        xAxisTitle: 'Membership Expire Month',
                        yAxisTitle: 'Churn Rate (%)',
                        showLegend: true,
                        showMarkers: true,
                        lineColor: '#2563EB',
                        markerColor: '#2563EB',
                    }}
                    displayModeBar={false}
                />
            </div>
        </div>
    );
};
