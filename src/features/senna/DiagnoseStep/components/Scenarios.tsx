"use client";
import { useState } from "react";
import { Play, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import UniversalChart, { ChartDataPoint } from "@/components/composed/UniversalChart";
import { useMockLoading } from "@/hooks/useMockLoading";

export const Scenarios = () => {
    const loading = useMockLoading();
    const [scenarioName, setScenarioName] = useState("My Retention Campaign");
    const [churnReductionStrategy, setChurnReductionStrategy] = useState("renewal-nudge");
    const [targetDriver, setTargetDriver] = useState("days_since_last_renewal");
    const [campaignSuccessRate, setCampaignSuccessRate] = useState([60]);
    const [targetUserGroup, setTargetUserGroup] = useState("high-risk");
    const [hasRunSimulation, setHasRunSimulation] = useState(false);
    const [isCampaignDetailsExpanded, setIsCampaignDetailsExpanded] = useState(true);

    const handleRunSimulation = () => {
        console.log("Running simulation with:", {
            scenarioName,
            churnReductionStrategy,
            targetDriver,
            campaignSuccessRate: campaignSuccessRate[0],
            targetUserGroup,
        });
        setHasRunSimulation(true);
        // TODO: Implement simulation logic
    };

    // Simulation results (placeholder - will be populated from API)
    const simulationResults = hasRunSimulation
        ? {
            riskBeforeNudge: 93.87,
            riskAfterNudge: 37.85,
            absoluteReduction: 56.02,
            relativeReduction: 59.7,
            usersReached: 123,
            totalUsers: 205,
            usersPercentage: 6.0,
            expectedUsersRetained: 114,
        }
        : null;

    // Chart data for Impact Analysis
    const chartData: ChartDataPoint[] = simulationResults
        ? [
            { x: "Risk Before Nudge", y: simulationResults.riskBeforeNudge },
            { x: "Risk After Nudge", y: simulationResults.riskAfterNudge },
        ]
        : [];

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading scenarios...</span>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8 pb-32">
            {/* Header */}
            <div>
                <p className="text-sm text-gray-600">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                </p>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: Scenario Configuration */}
                <div className="space-y-6">
                    <h3 className="text-lg font-bold text-gray-900">Scenario Configuration</h3>

                    <div className="space-y-4">
                        {/* Scenario Name */}
                        <div className="space-y-2">
                            <Label htmlFor="scenario-name" className="text-sm font-medium text-gray-700">
                                Scenario Name
                            </Label>
                            <Input
                                id="scenario-name"
                                placeholder="Select"
                                value={scenarioName}
                                onChange={(e) => setScenarioName(e.target.value)}
                                className="w-full bg-white"
                            />
                        </div>

                        {/* Churn Reduction Strategy */}
                        <div className="space-y-2">
                            <Label htmlFor="churn-strategy" className="text-sm font-medium text-gray-700">
                                Churn Reduction Strategy
                            </Label>
                            <Select value={churnReductionStrategy} onValueChange={setChurnReductionStrategy}>
                                <SelectTrigger id="churn-strategy" className="w-full">
                                    <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="renewal-nudge">Renewal Nudge</SelectItem>
                                    <SelectItem value="discount-offer">Discount Offer</SelectItem>
                                    <SelectItem value="retention-campaign">Retention Campaign</SelectItem>
                                    <SelectItem value="personalized-outreach">Personalized Outreach</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Target Driver */}
                        <div className="space-y-2">
                            <Label htmlFor="target-driver" className="text-sm font-medium text-gray-700">
                                Target Driver
                            </Label>
                            <Select value={targetDriver} onValueChange={setTargetDriver}>
                                <SelectTrigger id="target-driver" className="w-full">
                                    <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="days_since_last_renewal">days_since_last_renewal</SelectItem>
                                    <SelectItem value="last_purchase_date">last_purchase_date</SelectItem>
                                    <SelectItem value="account_age">account_age</SelectItem>
                                    <SelectItem value="engagement_score">engagement_score</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Campaign Success Rate */}
                        <div className="space-y-2">
                            <Label htmlFor="success-rate" className="text-sm font-medium text-gray-700">
                                Campaign Success Rate (%)
                            </Label>
                            <Input
                                id="success-rate"
                                type="number"
                                value={campaignSuccessRate[0]}
                                onChange={(e) => {
                                    const value = Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
                                    setCampaignSuccessRate([value]);
                                }}
                                className="w-full mb-2 bg-white"
                                min={0}
                                max={100}
                            />
                            <Slider
                                value={campaignSuccessRate}
                                onValueChange={setCampaignSuccessRate}
                                min={0}
                                max={100}
                                step={1}
                                className="w-full"
                            />
                        </div>

                        {/* Target User Group */}
                        <div className="space-y-2">
                            <Label htmlFor="user-group" className="text-sm font-medium text-gray-700">
                                Target User Group
                            </Label>
                            <Select value={targetUserGroup} onValueChange={setTargetUserGroup}>
                                <SelectTrigger id="user-group" className="w-full">
                                    <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="high-risk">High-risk users</SelectItem>
                                    <SelectItem value="medium-risk">Medium-risk users</SelectItem>
                                    <SelectItem value="low-risk">Low-risk users</SelectItem>
                                    <SelectItem value="custom">Custom Group</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Run Simulation Button */}
                        <div className="flex justify-end">
                            <Button
                                onClick={handleRunSimulation}
                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center justify-center gap-2 mt-6 w-max"
                            >
                                <Play className="w-4 h-4" />
                                Run Simulation
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Impact Analysis */}
                <div className="space-y-6">
                    <h3 className="text-lg font-bold text-gray-900">Impact Analysis</h3>

                    {!hasRunSimulation ? (
                        <>
                            {/* Info Message */}
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                <p className="text-sm text-gray-700">
                                    Configure your scenario and click <strong>Run Simulation</strong> to see the projected impact
                                </p>
                            </div>

                            {/* Chart Title */}
                            <div>
                                <h4 className="text-base font-semibold text-gray-800">
                                    Impact of "{scenarioName || "Renewal Nudge"}" on High-Risk Users
                                </h4>
                            </div>

                            {/* Empty Chart */}
                            <div className="bg-white rounded-lg border border-gray-200 p-6 min-h-[400px]">
                                <div className="flex items-center justify-center h-[350px] text-gray-400">
                                    <p className="text-sm">No simulation data available. Run simulation to view impact analysis.</p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Metrics Cards */}
                            <div className="grid grid-cols-3 gap-4">
                                {/* Risk Before Nudge */}
                                <div className="bg-white rounded-lg border border-gray-200 p-4">
                                    <p className="text-xs text-gray-600 mb-2">Risk Before Nudge</p>
                                    <p className="text-2xl font-bold text-gray-900">{simulationResults?.riskBeforeNudge}%</p>
                                </div>

                                {/* Risk After Nudge */}
                                <div className="bg-white rounded-lg border border-gray-200 p-4">
                                    <p className="text-xs text-gray-600 mb-2">Risk After Nudge</p>
                                    <p className="text-2xl font-bold text-gray-900">{simulationResults?.riskAfterNudge}%</p>
                                    <p className="text-sm text-green-600 font-medium mt-1">
                                        -{simulationResults?.absoluteReduction}pp
                                    </p>
                                </div>

                                {/* Relative Reduction */}
                                <div className="bg-white rounded-lg border border-gray-200 p-4">
                                    <p className="text-xs text-gray-600 mb-2">Relative Reduction</p>
                                    <p className="text-2xl font-bold text-gray-900">{simulationResults?.relativeReduction}%</p>
                                </div>
                            </div>

                            {/* Chart Title */}
                            <div>
                                <h4 className="text-base font-semibold text-gray-800">
                                    Impact of "{churnReductionStrategy === "renewal-nudge" ? "Renewal Nudge" : scenarioName}" on High-Risk Users
                                </h4>
                            </div>

                            {/* Chart */}
                            <div className="bg-white rounded-lg border border-gray-200 p-6 min-h-[400px]">
                                {chartData.length > 0 && (
                                    <UniversalChart
                                        data={chartData}
                                        config={{
                                            type: "stacked-bar",
                                            stackedBarData: [
                                                {
                                                    x: chartData.map((d) => d.x),
                                                    y: chartData.map((d) => d.y),
                                                    type: "bar" as const,
                                                    marker: { color: ["#EF4444", "#3B82F6"] }, // Red for Before, Blue for After
                                                },
                                            ],
                                            xAxisTitle: "",
                                            yAxisTitle: "Average Predicted Churn Rate (%)",
                                            showLegend: false,
                                            backgroundColor: "white",
                                            gridColor: "#f0f0f0",
                                            height: 350,
                                            showTitle: false,
                                        }}
                                        style={{ width: "100%", height: "350px" }}
                                        displayModeBar={false}
                                    />
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Campaign Details Section - Appears after simulation */}
            {hasRunSimulation && simulationResults && (
                <div className="mt-8">
                    <div className="bg-white rounded-[16px] border border-gray-200 overflow-hidden">
                        <button
                            onClick={() => setIsCampaignDetailsExpanded(!isCampaignDetailsExpanded)}
                            className="w-full bg-[#14532D] px-6 py-4 flex items-center justify-between transition-colors cursor-pointer"
                        >
                            <span className="font-semibold text-lg text-white">Campaign Details</span>
                            {isCampaignDetailsExpanded ? (
                                <ChevronDown className="w-5 h-5 text-white rotate-180" />
                            ) : (
                                <ChevronDown className="w-5 h-5 text-white" />
                            )}
                        </button>

                        {isCampaignDetailsExpanded && (
                            <div className="p-6 bg-white">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                    {/* Column 1 */}
                                    <div className="space-y-0">
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Strategy:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {churnReductionStrategy === "renewal-nudge" ? "Renewal Nudge" : churnReductionStrategy}
                                            </span>
                                        </div>
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Campaign Success Rate:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {campaignSuccessRate[0]}% ({simulationResults.usersReached} users reached)
                                            </span>
                                        </div>
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Absolute Reduction:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {simulationResults.absoluteReduction}pp
                                            </span>
                                        </div>
                                    </div>

                                    {/* Column 2 */}
                                    <div className="space-y-0">
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Target:</span>
                                            <span className="text-sm font-medium text-gray-900">{targetDriver}</span>
                                        </div>
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Baseline Risk:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {simulationResults.riskBeforeNudge} %
                                            </span>
                                        </div>
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Relative Reduction:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {simulationResults.relativeReduction}% fewer churners
                                            </span>
                                        </div>
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Cost per User:</span>
                                            <span className="text-sm font-medium text-gray-500">$X (to be configured)</span>
                                        </div>
                                    </div>

                                    {/* Column 3 */}
                                    <div className="space-y-0">
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Target Group:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                High-risk users ({simulationResults.totalUsers} users, {simulationResults.usersPercentage}% of total)
                                            </span>
                                        </div>
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Risk After Nudge:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {simulationResults.riskAfterNudge}%
                                            </span>
                                        </div>
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Expected Users Retained:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {simulationResults.expectedUsersRetained} additional users
                                            </span>
                                        </div>
                                        <div className="flex py-3 border-b border-gray-200 flex-col">
                                            <span className="text-[16px] font-semibold text-green-700">Total Campaign Cost:</span>
                                            <span className="text-sm font-medium text-gray-500">$X (to be configured)</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

