import { useMemo } from 'react';
import { PivotDataResult } from '@/types/monza/customPivotTable';

export const useChartData = (pivotData: PivotDataResult) => {
    return useMemo(() => {
        if (!pivotData.hierarchicalData || pivotData.hierarchicalData.length === 0) {
            return [];
        }

        // For charts, we'll use the top-level rows (level 0)
        const topLevelData = pivotData.hierarchicalData.filter(item => item.level === 0);

        return topLevelData.map(item => ({
            label: item.value,
            value: Object.values(item.totals || {}).reduce((sum: number, val: unknown) => {
                const numVal = typeof val === 'number' ? val : (val as { value?: number })?.value || 0;
                return sum + numVal;
            }, 0)
        }));
    }, [pivotData.hierarchicalData]);
};
