import React from 'react';
import { ChartDataItem, ChartProps } from '@/types/monza/customPivotTable';

const PieChart = ({ data, title }: ChartProps) => {
    if (!data || data.length === 0) return <div>No data for chart</div>;

    const total = data.reduce((sum: number, item: ChartDataItem) => sum + (item.value || 0), 0);

    return (
        <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm mt-5">
            <h3 className="m-0 mb-8 text-gray-600 text-center text-2xl font-bold">{title}</h3>
            <div className="flex items-center gap-10 justify-center flex-wrap max-md:flex-col max-md:gap-5">
                <div className="relative w-[350px] h-[350px] flex items-center justify-center bg-gray-50 rounded-full border-8 border-gray-200 shadow-sm max-md:w-64 max-md:h-64">
                    <svg width="350" height="350" viewBox="0 0 350 350">
                        <circle cx="175" cy="175" r="150" fill="none" stroke="#e9ecef" strokeWidth="8" />
                        {data.map((item: ChartDataItem, index: number) => {
                            const percentage = total > 0 ? ((item.value || 0) / total) * 100 : 0;
                            const angle = (percentage / 100) * 360;
                            const startAngle = data.slice(0, index).reduce((sum: number, prevItem: ChartDataItem) =>
                                sum + ((prevItem.value || 0) / total) * 360, 0
                            );

                            // Convert angles to radians
                            const startRad = (startAngle - 90) * Math.PI / 180;
                            const endRad = (startAngle + angle - 90) * Math.PI / 180;

                            // Calculate arc coordinates
                            const x1 = 175 + 150 * Math.cos(startRad);
                            const y1 = 175 + 150 * Math.sin(startRad);
                            const x2 = 175 + 150 * Math.cos(endRad);
                            const y2 = 175 + 150 * Math.sin(endRad);

                            // Determine if arc is large (more than 180 degrees)
                            const largeArcFlag = angle > 180 ? 1 : 0;

                            // Create the path for the pie slice
                            const pathData = [
                                `M 175 175`,
                                `L ${x1} ${y1}`,
                                `A 150 150 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                                'Z'
                            ].join(' ');

                            // Calculate label position (middle of the slice)
                            const midAngle = startAngle + angle / 2;
                            const midRad = (midAngle - 90) * Math.PI / 180;
                            const labelRadius = 100; // Distance from center for label
                            const labelX = 175 + labelRadius * Math.cos(midRad);
                            const labelY = 175 + labelRadius * Math.sin(midRad);

                            return (
                                <g key={index}>
                                    <path
                                        d={pathData}
                                        fill={`hsl(${(index * 137.5) % 360}, 70%, 60%)`}
                                        stroke="#fff"
                                        strokeWidth="2"
                                        className="transition-all duration-300 cursor-pointer hover:brightness-110 hover:scale-105 hover:cursor-pointer"
                                    >
                                        <title>{item.label}: {item.value?.toLocaleString() || 0}</title>
                                    </path>
                                    {/* Only show percentage labels for slices >= 4% to prevent clutter */}
                                    {percentage >= 4 && (
                                        <>
                                            {/* Label background for better readability */}
                                            <circle
                                                cx={labelX}
                                                cy={labelY}
                                                r="20"
                                                fill="rgba(255, 255, 255, 0.9)"
                                                stroke="rgba(0, 0, 0, 0.1)"
                                                strokeWidth="1"
                                            />
                                            {/* Percentage label only */}
                                            <text
                                                x={labelX}
                                                y={labelY}
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                                className="font-sans"
                                                fontSize="11"
                                                fontWeight="700"
                                                fill="#007bff"
                                            >
                                                {percentage.toFixed(1)}%
                                            </text>
                                        </>
                                    )}
                                </g>
                            );
                        })}
                    </svg>
                </div>
                <div className="flex flex-col gap-3 min-w-[250px] max-md:min-w-[200px]">
                    {data.map((item, index) => {
                        const percentage = total > 0 ? ((item.value || 0) / total) * 100 : 0;
                        return (
                            <div key={index} className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg transition-all duration-200 hover:bg-gray-200 hover:translate-x-1">
                                <div className="w-5 h-5 rounded border-2 border-white shadow-sm" style={{
                                    background: `hsl(${(index * 137.5) % 360}, 70%, 60%)`
                                }}></div>
                                <div className="flex-1">
                                    <div className="font-semibold text-gray-600 text-sm mb-0.5">{item.label}</div>
                                    <div className="text-xs text-gray-500 font-medium">
                                        {item.value?.toLocaleString() || 0} ({percentage.toFixed(1)}%)
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default PieChart;
