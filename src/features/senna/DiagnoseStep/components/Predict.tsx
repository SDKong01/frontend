"use client";
import UniversalChart, { ChartDataPoint } from "@/components/composed/UniversalChart";
import { useMockLoading } from "@/hooks/useMockLoading";

export const Predict = () => {
    const loading = useMockLoading();
    // Static data matching the image
    const totalRecords = 1557;
    const predictedChurners = 106;
    const churnRate = 6.81;
    const totalRecordsPercentage = 9.35;
    const predictedChurnersPercentage = 6.81;
    const churnRatePercentage = 9.35;

    // Chart data for horizontal bar chart
    const chartData: ChartDataPoint[] = [
        {
            x: "0",
            y: predictedChurners,
            category: "Predicted Churners"
        },
        {
            x: "1",
            y: churnRate,
            category: "Churn Rate"
        }
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Generating predictions...</span>
            </div>
        );
    }

    return (
        <div className="w-full pb-32">
            {/* Main Content */}
            <div className="space-y-8">
                {/* Detect data imbalances section */}
                <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Generate churn predictions for your customers
                    </h2>
                </div>

                {/* Key Metrics Overview section */}
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Key Metrics Overview
                        </h2>
                    </div>

                    {/* Metrics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="p-4 flex flex-col items-center gap-2">
                            <h4 className="text-sm font-semibold text-black-800 mb-1">Total Customers</h4>
                            <p className="text-2xl font-bold text-black-900">{totalRecords.toLocaleString()}</p>
                            <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">{totalRecordsPercentage}%</p>
                        </div>
                        <div className="p-4 flex flex-col items-center gap-2">
                            <h4 className="text-sm font-semibold text-black-800 mb-1">Predicted Churners</h4>
                            <p className="text-2xl font-bold text-black-900">{predictedChurners.toLocaleString()}</p>
                            <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">{predictedChurnersPercentage}%</p>
                        </div>
                        <div className="p-4 flex flex-col items-center gap-2">
                            <h4 className="text-sm font-semibold text-black-800 mb-1">Churn Rate</h4>
                            <p className="text-2xl font-bold text-black-900">{churnRate.toLocaleString()}</p>
                            <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">{churnRatePercentage}%</p>
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="mt-6">
                        <UniversalChart
                            data={chartData}
                            config={{
                                type: 'line',
                                xAxisTitle: 'is_churn',
                                yAxisTitle: 'count',
                                showPercentages: true,
                                colors: ['#42A5F5', '#EF5350'], // Blue for Non-Churned (0), Red for Churned (1)
                                orientation: 'vertical',
                                showLegend: false,
                                backgroundColor: 'white',
                                gridColor: '#f0f0f0',
                                height: 400,
                                showTitle: false,
                                sortOrder: 'none'
                            }}
                            style={{ width: "100%", height: "400px" }}
                        />
                    </div>
                </div>
            </div>

            {/* Footer - Copyright */}
            <div className="mt-12 text-center text-gray-500 text-sm">
                Copyright © 2025 KAINAMTM
            </div>
        </div>
    );
};

