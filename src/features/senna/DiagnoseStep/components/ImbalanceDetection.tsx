"use client";
import { useState } from "react";
import { Check, Trash2 } from "lucide-react";
import UniversalChart, { ChartDataPoint } from "@/components/composed/UniversalChart";
import { Button } from "@/components/ui/button";
import { MultiSelectPills, MultiSelectOption } from "@/components/ui/MultiSelectPills";

const BALANCING_METHODS: MultiSelectOption[] = [
    { value: "automatic", label: "Automatic" },
    { value: "smote", label: "SMOTE" },
    { value: "clustered-smote", label: "Clustered-Based SMOTE" },
    { value: "undersampling", label: "Undersampling" },
    { value: "oversampling", label: "Oversampling" },
];

export const ImbalanceDetection = () => {
    const [selectedMethods, setSelectedMethods] = useState<string[]>([
        "automatic",
        "smote",
        "clustered-smote"
    ]);

    // Static data matching the image
    const totalRecords = 58301;
    const nonChurned = 52848;
    const churned = 5453;
    const totalRecordsPercentage = 9.35;
    const nonChurnedPercentage = 90.6;
    const churnedPercentage = 9.35;

    // Chart data for horizontal bar chart
    const chartData: ChartDataPoint[] = [
        {
            x: "0",
            y: nonChurned,
            category: "Non-Churned"
        },
        {
            x: "1",
            y: churned,
            category: "Churned"
        }
    ];

    return (
        <div className="w-full pb-32">
            {/* Main Content */}
            <div className="space-y-8">
                {/* Detect data imbalances section */}
                <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Detect data imbalances and adjust if needed
                    </h2>
                    <p className="text-sm text-gray-600 mb-4">Select balancing method</p>

                    <div className="flex items-center gap-3 flex-wrap">
                        <MultiSelectPills
                            options={BALANCING_METHODS}
                            selected={selectedMethods}
                            onChange={setSelectedMethods}
                            className="flex-1"
                        />
                        <Button
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center gap-2"
                        >
                            <Check className="w-4 h-4" />
                            Confirm
                        </Button>
                    </div>
                </div>

                {/* Overall Churn Distribution section */}
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Overall Churn Distribution
                        </h2>
                        <button className="hover:bg-gray-100 p-2 rounded-full">
                            <Trash2 className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>

                    {/* Metrics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="p-4 flex flex-col items-center gap-2">
                            <h4 className="text-sm font-semibold text-black-800 mb-1">Total Records</h4>
                            <p className="text-2xl font-bold text-black-900">{totalRecords.toLocaleString()}</p>
                            <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">{totalRecordsPercentage}%</p>
                        </div>
                        <div className="p-4 flex flex-col items-center gap-2">
                            <h4 className="text-sm font-semibold text-black-800 mb-1">Non-Churned (0)</h4>
                            <p className="text-2xl font-bold text-black-900">{nonChurned.toLocaleString()}</p>
                            <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">{nonChurnedPercentage}%</p>
                        </div>
                        <div className="p-4 flex flex-col items-center gap-2">
                            <h4 className="text-sm font-semibold text-black-800 mb-1">Churned (1)</h4>
                            <p className="text-2xl font-bold text-black-900">{churned.toLocaleString()}</p>
                            <p className="text-xs text-[#15803D] bg-[#F0FDF4] p-2 rounded-md w-fit">{churnedPercentage}%</p>
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="mt-6">
                        <UniversalChart
                            data={chartData}
                            config={{
                                type: 'bar',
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

