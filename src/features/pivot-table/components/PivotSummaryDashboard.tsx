/**
 * Pivot Summary Dashboard Component
 * Displays key metrics, insights, and visualizations from pivot table data
 */

import React from 'react';
import { PivotSummary, MetricValue, Insight, Challenge, TopNItem } from '@/types/monza/pivotSummary';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Minus, AlertTriangle, TrendingUp, TrendingDown, Info, AlertCircle, DollarSign, Target, Percent, ChevronDown, ChevronRight } from 'lucide-react';

interface PivotSummaryDashboardProps {
    summary: PivotSummary;
    className?: string;
    showInsights?: boolean;
    showChallenges?: boolean;
    showTopN?: boolean;
    showComparisons?: boolean;
}

/**
 * Metric Card Component
 */
const MetricCard: React.FC<{ metric: MetricValue; index: number }> = ({ metric, index }) => {
    const getTrendIcon = () => {
        if (!metric.trend) return null;
        
        switch (metric.trend) {
            case 'up':
                return <TrendingUp className="w-4 h-4" />;
            case 'down':
                return <TrendingDown className="w-4 h-4" />;
            case 'stable':
                return <Minus className="w-4 h-4" />;
        }
    };

    const getTrendColor = () => {
        if (!metric.trend) return 'text-gray-600 bg-gray-50';
        
        switch (metric.trend) {
            case 'up':
                return 'text-green-600 bg-green-50';
            case 'down':
                return 'text-red-600 bg-red-50';
            case 'stable':
                return 'text-gray-600 bg-gray-50';
        }
    };

    const getMetricIcon = () => {
        const label = metric.label.toLowerCase();
        if (label.includes('total') || label.includes('sum')) {
            return <DollarSign className="w-5 h-5" />;
        }
        if (label.includes('average') || label.includes('avg')) {
            return <Target className="w-5 h-5" />;
        }
        if (label.includes('percent') || label.includes('%')) {
            return <Percent className="w-5 h-5" />;
        }
        return <TrendingUp className="w-5 h-5" />;
    };

    const getBgColor = () => {
        const colors = [
            'bg-gradient-to-br from-blue-50 to-blue-100/50',
            'bg-gradient-to-br from-purple-50 to-purple-100/50',
            'bg-gradient-to-br from-green-50 to-green-100/50',
            'bg-gradient-to-br from-orange-50 to-orange-100/50',
        ];
        return colors[index % colors.length];
    };

    const getIconColor = () => {
        const colors = [
            'text-blue-600',
            'text-purple-600',
            'text-green-600',
            'text-orange-600',
        ];
        return colors[index % colors.length];
    };

    return (
        <Card className={`relative overflow-hidden border-0 shadow-sm hover:shadow-md transition-all ${getBgColor()}`}>
            <CardContent >
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                            <div className={`p-2 rounded-lg bg-white/80 ${getIconColor()}`}>
                                {getMetricIcon()}
                            </div>
                            <p className="text-sm font-medium text-gray-700 uppercase tracking-wide">{metric.label}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-3xl font-bold text-gray-900">{metric.formattedValue}</p>
                            {metric.changePercent !== undefined && (
                                <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-sm font-semibold ${getTrendColor()}`}>
                                    {getTrendIcon()}
                                    <span>{metric.changePercent >= 0 ? '+' : ''}{metric.changePercent.toFixed(1)}% vs target</span>
                                </div>
                            )}
                        </div>
                        {metric.previousValue !== undefined && metric.changePercent !== undefined && (
                            <p className="text-xs text-gray-600 mt-2 flex items-center gap-1">
                                {metric.trend === 'up' && '↑'}
                                {metric.trend === 'down' && '↓'}
                                {metric.trend === 'up' ? 'Exceeding' : metric.trend === 'down' ? 'Below' : 'Meeting'} target
                            </p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

/**
 * Insight Card Component
 */
const InsightCard: React.FC<{ insight: Insight }> = ({ insight }) => {
    const getIcon = () => {
        switch (insight.type) {
            case 'positive':
                return <TrendingUp className="w-5 h-5 text-green-500" />;
            case 'negative':
                return <TrendingDown className="w-5 h-5 text-red-500" />;
            case 'warning':
                return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
            case 'neutral':
                return <Info className="w-5 h-5 text-blue-500" />;
        }
    };

    const getBorderColor = () => {
        switch (insight.type) {
            case 'positive':
                return 'border-l-4 border-green-500';
            case 'negative':
                return 'border-l-4 border-red-500';
            case 'warning':
                return 'border-l-4 border-yellow-500';
            case 'neutral':
                return 'border-l-4 border-blue-500';
        }
    };

    return (
        <div className={`p-4 bg-white rounded-lg shadow-sm ${getBorderColor()}`}>
            <div className="flex items-start gap-3">
                <div className="mt-1">{getIcon()}</div>
                <div className="flex-1">
                    <h4 className="font-semibold text-sm mb-1">{insight.title}</h4>
                    <p className="text-sm text-gray-600">{insight.description}</p>
                    {insight.formattedValue && (
                        <p className="text-sm font-medium mt-2">{insight.formattedValue}</p>
                    )}
                </div>
            </div>
        </div>
    );
};

/**
 * Challenge Card Component
 */
const ChallengeCard: React.FC<{ challenge: Challenge }> = ({ challenge }) => {
    const getSeverityColor = () => {
        switch (challenge.severity) {
            case 'critical':
                return 'bg-red-50 border-red-200';
            case 'warning':
                return 'bg-yellow-50 border-yellow-200';
            case 'info':
                return 'bg-blue-50 border-blue-200';
        }
    };

    const getSeverityIcon = () => {
        switch (challenge.severity) {
            case 'critical':
                return <AlertCircle className="w-5 h-5 text-red-600" />;
            case 'warning':
                return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
            case 'info':
                return <Info className="w-5 h-5 text-blue-600" />;
        }
    };

    return (
        <div className={`p-4 rounded-lg border ${getSeverityColor()}`}>
            <div className="flex items-start gap-3">
                <div className="mt-1">{getSeverityIcon()}</div>
                <div className="flex-1">
                    <h4 className="font-semibold text-sm mb-1">{challenge.title}</h4>
                    <p className="text-sm text-gray-700 mb-2">{challenge.description}</p>
                    {challenge.impact && (
                        <p className="text-xs text-gray-600 mb-1">
                            <span className="font-medium">Impact:</span> {challenge.impact}
                        </p>
                    )}
                    {challenge.recommendation && (
                        <p className="text-xs text-gray-600">
                            <span className="font-medium">Recommendation:</span> {challenge.recommendation}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

/**
 * Top N List Item with RECURSIVE drill-down support
 */
const TopNListItem: React.FC<{ 
    item: TopNItem; 
    expandedItems?: Set<string>;
    onToggle?: (key: string) => void;
}> = ({ item, expandedItems, onToggle }) => {
    const indentation = (item.level || 0) * 16;
    const itemKey = item.rowKey || item.columnKey || item.label;
    const isExpanded = expandedItems?.has(itemKey);
    
    return (
        <div>
            {/* Parent Item */}
            <div 
                className="flex items-center justify-between py-2 hover:bg-gray-50 rounded transition-colors"
                style={{ paddingLeft: `${indentation}px` }}
            >
                <div className="flex items-center gap-2 flex-1">
                    {/* Expand/Collapse Button */}
                    {item.hasChildren ? (
                        <button
                            onClick={() => onToggle?.(itemKey)}
                            className="p-0.5 hover:bg-gray-200 rounded transition-colors flex-shrink-0"
                        >
                            {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-gray-600" />
                            ) : (
                                <ChevronRight className="w-4 h-4 text-gray-600" />
                            )}
                        </button>
                    ) : (
                        <div className="w-5" />
                    )}
                    
                    {/* Rank */}
                    <span className="text-sm font-bold text-gray-400 w-6 flex-shrink-0">
                        #{item.rank}
                    </span>
                    
                    {/* Label with hierarchy indicator */}
                    <div className="flex items-center gap-1 flex-1 min-w-0">
                        {(item.level || 0) > 0 && (
                            <span className="text-gray-400 text-xs">└</span>
                        )}
                        <span className="text-sm font-medium truncate">
                            {item.label.toString().split(' > ').slice(-1)[0] || item.label}
                        </span>
                    </div>
                </div>
                
                {/* Value and Percentage */}
                <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-sm font-semibold whitespace-nowrap">
                        {item.formattedValue}
                    </span>
                    <div className="w-20">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-blue-500 rounded-full transition-all"
                                style={{ width: `${Math.min(item.percentOfTotal, 100)}%` }}
                            />
                        </div>
                        <span className="text-xs text-gray-500">
                            {item.percentOfTotal.toFixed(1)}%
                        </span>
                    </div>
                </div>
            </div>
            
            {/* Recursive Children Items */}
            {isExpanded && item.children && item.children.length > 0 && (
                <div className="border-l-2 border-gray-200 ml-2">
                    {item.children.map((child) => (
                        <TopNListItem 
                            key={child.rowKey || child.columnKey || child.label}
                            item={child}
                            expandedItems={expandedItems}
                            onToggle={onToggle}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

/**
 * Top N List Component with selector and drill-down
 */
const TopNList: React.FC<{ items: TopNItem[]; title: string; onTopNChange?: (n: number) => void; currentTopN?: number }> = ({ 
    items, 
    title,
    onTopNChange,
    currentTopN = 10
}) => {
    const [expandedItems, setExpandedItems] = React.useState<Set<string>>(new Set());
    
    const handleToggle = (key: string) => {
        const newExpanded = new Set(expandedItems);
        if (newExpanded.has(key)) {
            newExpanded.delete(key);
        } else {
            newExpanded.add(key);
        }
        setExpandedItems(newExpanded);
    };
    
    const handleExpandAll = () => {
        const allKeys: string[] = [];
        
        // Recursively collect all keys that have children
        const collectKeys = (items: TopNItem[]) => {
            items.forEach(item => {
                if (item.hasChildren) {
                    allKeys.push(item.rowKey || item.columnKey || item.label);
                    if (item.children) {
                        collectKeys(item.children);
                    }
                }
            });
        };
        
        collectKeys(items);
        setExpandedItems(new Set(allKeys));
    };
    
    const handleCollapseAll = () => {
        setExpandedItems(new Set());
    };
    
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{title}</CardTitle>
                    <div className="flex items-center gap-2">
                        {/* Expand/Collapse All */}
                        {items.some(i => i.hasChildren) && (
                            <>
                                <button
                                    onClick={handleExpandAll}
                                    className="text-xs text-blue-600 hover:underline"
                                >
                                    Expand All
                                </button>
                                <span className="text-gray-300">|</span>
                                <button
                                    onClick={handleCollapseAll}
                                    className="text-xs text-blue-600 hover:underline"
                                >
                                    Collapse All
                                </button>
                                <span className="text-gray-300 mx-1">|</span>
                            </>
                        )}
                        
                        {/* Top N Selector */}
                        <select 
                            value={currentTopN}
                            onChange={(e) => onTopNChange?.(Number(e.target.value))}
                            className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value={5}>Top 5</option>
                            <option value={10}>Top 10</option>
                            <option value={20}>Top 20</option>
                            <option value={50}>Top 50</option>
                        </select>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-1">
                    {items.map((item) => (
                        <TopNListItem
                            key={item.rowKey || item.columnKey || item.label}
                            item={item}
                            expandedItems={expandedItems}
                            onToggle={handleToggle}
                        />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

/**
 * Comparison Bar Component
 */
const ComparisonBar: React.FC<{ comparison: any }> = ({ comparison }) => {
    const getBarColor = () => {
        if (comparison.trend === 'up') return 'bg-green-500';
        if (comparison.trend === 'down') return 'bg-red-500';
        return 'bg-gray-500';
    };

    const maxValue = Math.max(comparison.currentValue, comparison.previousValue);
    const currentPercent = (comparison.currentValue / maxValue) * 100;
    const previousPercent = (comparison.previousValue / maxValue) * 100;

    // Extract column names from comparison label
    // Format: "columnName1 vs columnName2" 
    const parts = comparison.label.split(' vs ');
    const previousLabel = parts[0] || 'Previous';
    const currentLabel = parts[1] || 'Current';

    // Check if bar is too small to show number inside (less than 20%)
    const showCurrentValueOutside = currentPercent < 20;
    const showPreviousValueOutside = previousPercent < 20;

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
                <span className="text-base font-semibold text-gray-900">{comparison.label}</span>
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold ${
                    comparison.trend === 'up' ? 'text-green-700 bg-green-100' : 
                    comparison.trend === 'down' ? 'text-red-700 bg-red-100' : 
                    'text-gray-700 bg-gray-100'
                }`}>
                    {comparison.percentChange >= 0 ? '+' : ''}{comparison.percentChange.toFixed(1)}%
                </span>
            </div>
            <div className="space-y-3">
                {/* Current Value Bar */}
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700 w-24 flex-shrink-0">{currentLabel}:</span>
                    <div className="flex-1 flex items-center gap-2">
                        <div className="flex-1 h-10 bg-gray-100 rounded-lg shadow-inner relative">
                            <div 
                                className={`h-full ${getBarColor()} rounded-lg flex items-center ${showCurrentValueOutside ? 'justify-start' : 'justify-end'} px-3 transition-all duration-300`}
                                style={{ width: `${Math.max(currentPercent, 3)}%` }}
                            >
                                {!showCurrentValueOutside && (
                                    <span className="text-sm text-white font-bold whitespace-nowrap">
                                        {comparison.currentValue.toLocaleString()}
                                    </span>
                                )}
                            </div>
                        </div>
                        {showCurrentValueOutside && (
                            <span className="text-sm font-bold text-gray-900 whitespace-nowrap">
                                {comparison.currentValue.toLocaleString()}
                            </span>
                        )}
                    </div>
                </div>

                {/* Previous Value Bar */}
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">{previousLabel}:</span>
                    <div className="flex-1 flex items-center gap-2">
                        <div className="flex-1 h-10 bg-gray-100 rounded-lg shadow-inner relative">
                            <div 
                                className={`h-full bg-gray-400 rounded-lg flex items-center ${showPreviousValueOutside ? 'justify-start' : 'justify-end'} px-3 transition-all duration-300`}
                                style={{ width: `${Math.max(previousPercent, 3)}%` }}
                            >
                                {!showPreviousValueOutside && (
                                    <span className="text-sm text-white font-bold whitespace-nowrap">
                                        {comparison.previousValue.toLocaleString()}
                                    </span>
                                )}
                            </div>
                        </div>
                        {showPreviousValueOutside && (
                            <span className="text-sm font-bold text-gray-900 whitespace-nowrap">
                                {comparison.previousValue.toLocaleString()}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * Main Dashboard Component
 */
export const PivotSummaryDashboard: React.FC<PivotSummaryDashboardProps> = ({
    summary,
    className = '',
    showInsights = true,
    showChallenges = true,
    showTopN = true,
    showComparisons = true
}) => {
    const [topNRows, setTopNRows] = React.useState(5);
    const [topNColumns, setTopNColumns] = React.useState(5);

    if (!summary) {
        return null;
    }

    // Filter out row and column count metrics
    const filteredMetrics = summary.keyMetrics.filter(metric => {
        const label = metric.label.toLowerCase();
        return !label.includes('total rows') && 
               !label.includes('total columns') &&
               !label.includes('row count') &&
               !label.includes('column count');
    });

    // Get top N items based on selected value
    const displayedTopRows = summary.topRows.slice(0, topNRows);
    const displayedTopColumns = summary.topColumns.slice(0, topNColumns);
    return (
        <div className={`space-y-6 ${className}`}>
            {/* Key Metrics Section */}
            <div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredMetrics.slice(0, 8).map((metric, index) => (
                        <MetricCard key={index} metric={metric} index={index} />
                    ))}
                </div>
            </div>

            {/* Comparisons Section */}
            {showComparisons && summary.comparisons.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Period Comparisons</CardTitle>
                        <CardDescription>Comparing current vs previous period</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {summary.comparisons.map((comparison, index) => (
                            <ComparisonBar key={index} comparison={comparison} />
                        ))}
                    </CardContent>
                </Card>
            )}

            {/* Insights and Challenges Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Key Highlights Section */}
                {showInsights && summary.insights.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Key Highlights</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {summary.insights.slice(0, 5).map((insight) => (
                                <InsightCard key={insight.id} insight={insight} />
                            ))}
                        </CardContent>
                    </Card>
                )}

                {/* Challenges Section */}
                {showChallenges && summary.challenges.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Challenges</CardTitle>
                            <CardDescription>Issues requiring attention</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {summary.challenges.slice(0, 5).map((challenge) => (
                                <ChallengeCard key={challenge.id} challenge={challenge} />
                            ))}
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Top N Rankings */}
            {showTopN && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {summary.topRows.length > 0 && (
                        <TopNList 
                            items={displayedTopRows} 
                            title={`Top Performing ${summary.rowDimensionName || 'Rows'}`}
                            currentTopN={topNRows}
                            onTopNChange={setTopNRows}
                        />
                    )}
                    {summary.topColumns.length > 0 && (
                        <TopNList 
                            items={displayedTopColumns} 
                            title={`Top Performing ${summary.columnDimensionName || 'Columns'}`}
                            currentTopN={topNColumns}
                            onTopNChange={setTopNColumns}
                        />
                    )}
                </div>
            )}
        </div>
    );
};

export default PivotSummaryDashboard;

