/**
 * Quick Summary Widget - Compact version for displaying alongside pivot table
 */

import React from 'react';
import { PivotSummary } from '@/types/monza/pivotSummary';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, Target } from 'lucide-react';

interface QuickSummaryWidgetProps {
    summary: PivotSummary;
    compact?: boolean;
    className?: string;
}

export const QuickSummaryWidget: React.FC<QuickSummaryWidgetProps> = ({
    summary,
    compact = false,
    className = ''
}) => {
    if (!summary) {
        return null;
    }

    // Filter out row/column counts
    const filteredMetrics = summary.keyMetrics.filter(metric => {
        const label = metric.label.toLowerCase();
        return !label.includes('total rows') && 
               !label.includes('total columns') &&
               !label.includes('row count') &&
               !label.includes('column count');
    });

    const primaryMetrics = filteredMetrics.slice(0, compact ? 2 : 4);
    const topInsight = summary.insights.find(i => i.priority === 'high') || summary.insights[0];
    const topChallenge = summary.challenges.find(c => c.severity === 'critical') || summary.challenges[0];

    const getMetricIcon = (label: string) => {
        const lowerLabel = label.toLowerCase();
        if (lowerLabel.includes('total') || lowerLabel.includes('sum')) {
            return <DollarSign className="w-4 h-4" />;
        }
        if (lowerLabel.includes('average') || lowerLabel.includes('avg')) {
            return <Target className="w-4 h-4" />;
        }
        return <TrendingUp className="w-4 h-4" />;
    };

    const getBgGradient = (index: number) => {
        const gradients = [
            'from-blue-50 to-blue-100/50',
            'from-purple-50 to-purple-100/50',
            'from-green-50 to-green-100/50',
            'from-orange-50 to-orange-100/50',
        ];
        return gradients[index % gradients.length];
    };

    const getIconColor = (index: number) => {
        const colors = [
            'text-blue-600',
            'text-purple-600',
            'text-green-600',
            'text-orange-600',
        ];
        return colors[index % colors.length];
    };

    return (
        <div className={`space-y-3 ${className}`}>
            {/* Quick Metrics */}
            <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-4'} gap-3`}>
                {primaryMetrics.map((metric, index) => (
                    <Card key={index} className={`bg-gradient-to-br ${getBgGradient(index)} border-0 shadow-sm hover:shadow-md transition-all`}>
                        <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                                <div className={`p-1.5 rounded-lg bg-white/80 ${getIconColor(index)}`}>
                                    {getMetricIcon(metric.label)}
                                </div>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">{metric.label}</p>
                                <p className="text-2xl font-bold text-gray-900">{metric.formattedValue}</p>
                                {metric.changePercent !== undefined && (
                                    <div className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-semibold ${
                                        metric.trend === 'up' ? 'text-green-600 bg-green-100' : 
                                        metric.trend === 'down' ? 'text-red-600 bg-red-100' : 
                                        'text-gray-600 bg-gray-100'
                                    }`}>
                                        {metric.trend === 'up' && <TrendingUp className="w-3 h-3" />}
                                        {metric.trend === 'down' && <TrendingDown className="w-3 h-3" />}
                                        <span>{metric.changePercent >= 0 ? '+' : ''}{metric.changePercent.toFixed(1)}%</span>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {!compact && (
                <>
                    {/* Top Insight */}
                    {topInsight && (
                        <Card className="bg-green-50 border-green-200 border shadow-sm">
                            <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-green-100">
                                        <TrendingUp className="w-4 h-4 text-green-600" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-green-900">{topInsight.title}</p>
                                        <p className="text-xs text-green-700 mt-1">{topInsight.description}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Top Challenge */}
                    {topChallenge && (
                        <Card className="bg-yellow-50 border-yellow-200 border shadow-sm">
                            <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-yellow-100">
                                        <TrendingDown className="w-4 h-4 text-yellow-600" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-yellow-900">{topChallenge.title}</p>
                                        <p className="text-xs text-yellow-700 mt-1">{topChallenge.description}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </>
            )}
        </div>
    );
};

export default QuickSummaryWidget;

