import { QueryOptimizerAnalysis, QueryBreakdown, TimeoutRecommendations } from '@/types/monza/utils';

/**
 * Query optimization utilities for XMLA MDX queries
 * Helps reduce query complexity to avoid timeout issues
 */

export class QueryOptimizer {
    /**
     * Analyzes an MDX query and provides optimization suggestions
     * @param mdxQuery - The MDX query to analyze
     * @returns Analysis results with suggestions
     */
    static analyzeQuery(mdxQuery: string): QueryOptimizerAnalysis {
        const analysis: QueryOptimizerAnalysis = {
            complexity: 'low',
            suggestions: [],
            estimatedTime: 'fast',
            warnings: []
        };

        // Check for common performance issues
        const issues: string[] = [];

        // Check for large member sets
        if (mdxQuery.includes('.Members')) {
            issues.push('Using .Members can be slow for large hierarchies');
            analysis.suggestions.push('Consider using .Children or specific member selections instead of .Members');
        }

        // Check for crossjoins
        if (mdxQuery.includes('CROSSJOIN') || mdxQuery.includes('*')) {
            issues.push('Crossjoins can create large result sets');
            analysis.suggestions.push('Consider using NON EMPTY or adding filters to reduce result size');
        }

        // Check for complex calculated members
        if (mdxQuery.includes('WITH MEMBER') || mdxQuery.includes('WITH SET')) {
            issues.push('Calculated members and sets can impact performance');
            analysis.suggestions.push('Consider pre-calculating complex measures if possible');
        }

        // Check for multiple measures
        const measureCount = (mdxQuery.match(/\[Measures\]\./g) || []).length;
        if (measureCount > 3) {
            issues.push(`Query uses ${measureCount} measures which can slow execution`);
            analysis.suggestions.push('Consider breaking query into smaller parts with fewer measures');
        }

        // Check for deep hierarchies
        if (mdxQuery.includes('].Children') || mdxQuery.includes('].Members')) {
            issues.push('Deep hierarchy traversal can be slow');
            analysis.suggestions.push('Consider adding level filters or using specific member paths');
        }

        // Determine complexity level
        if (issues.length > 3) {
            analysis.complexity = 'high';
            analysis.estimatedTime = 'slow (2-5 minutes)';
        } else if (issues.length > 1) {
            analysis.complexity = 'medium';
            analysis.estimatedTime = 'moderate (30-60 seconds)';
        }

        analysis.warnings = issues;
        return analysis;
    }

    /**
     * Suggests optimized versions of common query patterns
     * @param mdxQuery - The original MDX query
     * @returns Optimized version of the query
     */
    static optimizeQuery(mdxQuery: string): string {
        let optimized = mdxQuery;

        // Add NON EMPTY to reduce result size
        if (!optimized.includes('NON EMPTY') && !optimized.includes('NONEMPTY')) {
            // Add NON EMPTY before the first ON COLUMNS
            optimized = optimized.replace(
                /ON COLUMNS/,
                'NON EMPTY ON COLUMNS'
            );
        }

        // Replace .Members with .Children for better performance
        optimized = optimized.replace(/\.Members/g, '.Children');

        // Add timeout hint in comments
        if (!optimized.includes('--')) {
            optimized = `-- Optimized query with timeout considerations\n${optimized}`;
        }

        return optimized;
    }

    /**
     * Breaks down a complex query into smaller parts
     * @param mdxQuery - The complex MDX query
     * @returns Array of simpler queries
     */
    static breakDownQuery(mdxQuery: string): QueryBreakdown[] {
        const queries: QueryBreakdown[] = [];

        // Extract measures
        const measureMatches = mdxQuery.match(/\[Measures\]\.\[([^\]]+)\]/g) || [];
        const measures = measureMatches.map((m: string) => m.replace(/\[Measures\]\.\[([^\]]+)\]/, '$1'));

        // Extract dimensions
        const dimensionMatches = mdxQuery.match(/\[([^\]]+)\]\./g) || [];
        const dimensions = [...new Set(dimensionMatches.map((d: string) => d.replace(/\[([^\]]+)\]\./, '$1')))];

        // Create individual queries for each measure
        measures.forEach((measure: string) => {
            const simpleQuery = `
SELECT
    {[Measures].[${measure}]} ON COLUMNS,
    NON EMPTY [${dimensions[0] || 'Vehicle'}].[${dimensions[0] || 'Vehicle'}].Children ON ROWS
FROM [Vehicle Sales]`;
            queries.push({
                name: `${measure} by ${dimensions[0] || 'Vehicle'}`,
                query: simpleQuery.trim(),
                description: `Simple query for ${measure} measure`
            });
        });

        return queries;
    }

    /**
     * Provides timeout handling recommendations
     * @returns Recommendations for handling timeouts
     */
    static getTimeoutRecommendations(): TimeoutRecommendations {
        return {
            immediate: [
                'Use NON EMPTY in your queries to reduce result size',
                'Add specific filters instead of using .Members',
                'Break complex queries into smaller parts',
                'Use .Children instead of .Members for hierarchies'
            ],
            medium: [
                'Consider implementing query caching',
                'Use query parameters to limit data scope',
                'Implement progressive loading for large datasets',
                'Add timeout handling in your application'
            ],
            long: [
                'Optimize your cube design and aggregations',
                'Consider using pre-calculated measures',
                'Implement query result caching at the server level',
                'Use query hints if your XMLA server supports them'
            ]
        };
    }
}

export default QueryOptimizer; 