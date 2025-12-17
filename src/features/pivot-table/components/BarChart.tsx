import React from 'react';
import { ChartDataItem, ChartProps } from '@/types/monza/customPivotTable';

const BarChart = ({ data, title }: ChartProps) => {
    if (!data || data.length === 0) return <div>No data for chart</div>;

    const maxValue = Math.max(...data.map((item: ChartDataItem) => item.value || 0));
    const total = data.reduce((sum: number, item: ChartDataItem) => sum + (item.value || 0), 0);

    return (
        <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm mt-5">
            <h3 className="m-0 mb-8 text-gray-600 text-center text-2xl font-bold">{title}</h3>
            <div className="max-w-2xl mx-auto max-md:max-w-full">
                {data.map((item: ChartDataItem, index: number) => {
                    const percentage = maxValue > 0 ? ((item.value || 0) / maxValue) * 100 : 0;
                    const itemPercentage = total > 0 ? ((item.value || 0) / total) * 100 : 0;

                    return (
                        <div key={index} className="mb-5 bg-gray-50 p-4 rounded-lg border border-gray-200 max-md:p-2.5">
                            <div className="flex justify-between items-center mb-2 max-md:flex-col max-md:items-start max-md:gap-1">
                                <div className="font-semibold text-gray-600 text-sm">{item.label}</div>
                                <div className="font-semibold text-blue-600 text-xs bg-blue-50 px-2 py-1 rounded">{itemPercentage.toFixed(1)}%</div>
                            </div>
                            <div className="relative h-10 bg-white rounded-md overflow-hidden border border-gray-200">
                                <div
                                    className="h-full transition-all duration-500 flex items-center justify-end pr-4 text-white font-semibold text-xs shadow-sm"
                                    style={{
                                        width: `${percentage}%`,
                                        background: `hsl(${(index * 137.5) % 360}, 70%, 60%)`
                                    }}
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-gray-600 text-xs bg-white/90 px-1.5 py-0.5 rounded">{item.value?.toLocaleString() || 0}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default BarChart;
