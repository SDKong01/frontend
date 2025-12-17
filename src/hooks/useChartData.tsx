import { useEffect, useState } from 'react';

interface ChartLayout {
    xaxis: {
        title?: {
            text: string;
            font: {
                color: string;
                family: string;
            };
        };
        showgrid?: boolean;
        zeroline?: boolean;
        tickfont?: {
            family: string;
            size: number;
            color: string;
        };
        fixedrange?: boolean;
        linecolor?: string;
        range?: number[];
    };
    yaxis: {
        title?: {
            text: string;
            font: {
                color: string;
                family: string;
            };
        };
        showline?: boolean;
        showgrid?: boolean;
        tickfont?: {
            family: string;
            size: number;
            color: string;
        };
        fixedrange?: boolean;
        linecolor?: string;
        range?: number[];
    };
    shapes?: any[];
    showlegend?: boolean;
    legend?: {
        font: {
            color: string;
            family: string;
        };
    };
    margin: {
        l: number;
        r: number;
        t: number;
        b: number;
    };
}

interface UseChartDataOptions {
    targetColumn: string;
    xAxisLabel?: string;
    yAxisLabel?: string;
    fontFamily?: string;
    fontColor?: string;
    xRange?: number[];
    yRange?: number[];
}

/**
 * Custom hook para generar layouts de gráficas de Plotly
 * @param options - Opciones de configuración del chart
 * @returns Layout configurado para Plotly
 */
export const useChartLayout = (options: UseChartDataOptions): ChartLayout => {
    const {
        targetColumn,
        xAxisLabel = 'Calendar Date',
        yAxisLabel,
        fontFamily = 'Work Sans',
        fontColor = '#12111C5C',
        xRange,
        yRange
    } = options;

    return {
        xaxis: {
            title: {
                text: xAxisLabel,
                font: {
                    color: fontColor,
                    family: fontFamily,
                }
            },
            showgrid: false,
            zeroline: false,
            ...(xRange && { range: xRange })
        },
        yaxis: {
            title: {
                text: yAxisLabel || targetColumn,
                font: {
                    color: fontColor,
                    family: fontFamily,
                }
            },
            showline: false,
            ...(yRange && { range: yRange })
        },
        shapes: [],
        showlegend: true,
        legend: {
            font: {
                color: '#0D0D1275',
                family: fontFamily
            }
        },
        margin: {
            l: 70,
            r: 10,
            t: 20,
            b: 60
        }
    };
};

/**
 * Parser genérico para datos de ACF
 */
export const parseACFData = (rawData: any[]): Record<string, any>[] => {
    if (!rawData || rawData.length === 0) return [];
    
    return [{
        x: rawData.map((_, index) => index),
        y: rawData,
        type: 'bar',
        marker: {
            color: '#1352BF'
        },
        name: 'ACF'
    }];
};

/**
 * Parser genérico para datos de PACF
 */
export const parsePACFData = (rawData: any[]): Record<string, any>[] => {
    if (!rawData || rawData.length === 0) return [];
    
    return [{
        x: rawData.map((_, index) => index),
        y: rawData,
        type: 'bar',
        marker: {
            color: '#1352BF'
        },
        name: 'PACF'
    }];
};

/**
 * Parser genérico para datos STL (Seasonality, Trend, Residual)
 */
export const parseSTLData = (rawData: any, type: 'seasonality' | 'trend' | 'residual'): Record<string, any>[] => {
    if (!rawData || !rawData[type]) return [];
    
    const data = rawData[type];
    const dates = rawData.dates || Object.keys(data);
    const values = Array.isArray(data) ? data : Object.values(data);
    
    return [{
        x: dates,
        y: values,
        type: 'scatter',
        mode: 'lines',
        line: {
            color: type === 'seasonality' ? '#10B981' : type === 'trend' ? '#1352BF' : '#EF4444',
            width: 2
        },
        name: type.charAt(0).toUpperCase() + type.slice(1)
    }];
};

interface UseSeasonalityChartsOptions {
    acfData?: any[];
    pacfData?: any[];
    stlData?: any;
    targetColumn: string;
}

interface SeasonalityChartsData {
    seasonality: Record<string, any>[];
    trend: Record<string, any>[];
    residual: Record<string, any>[];
    acf: Record<string, any>[];
    pacf: Record<string, any>[];
}

/**
 * Hook especializado para manejar todos los charts de seasonality
 */
export const useSeasonalityCharts = (options: UseSeasonalityChartsOptions): SeasonalityChartsData => {
    const { acfData, pacfData, stlData, targetColumn } = options;
    
    const [chartsData, setChartsData] = useState<SeasonalityChartsData>({
        seasonality: [],
        trend: [],
        residual: [],
        acf: [],
        pacf: []
    });

    useEffect(() => {
        const processData = () => {
            const newChartsData: SeasonalityChartsData = {
                seasonality: stlData ? parseSTLData(stlData, 'seasonality') : [],
                trend: stlData ? parseSTLData(stlData, 'trend') : [],
                residual: stlData ? parseSTLData(stlData, 'residual') : [],
                acf: acfData ? parseACFData(acfData) : [],
                pacf: pacfData ? parsePACFData(pacfData) : []
            };
            
            setChartsData(newChartsData);
        };

        processData();
    }, [acfData, pacfData, stlData]);

    return chartsData;
};

/**
 * Hook genérico para transformar datos raw a formato Plotly
 */
export const useChartData = <T,>(
    rawData: T | null,
    parser: (data: T) => Record<string, any>[]
): Record<string, any>[] | null => {
    const [chartData, setChartData] = useState<Record<string, any>[] | null>(null);

    useEffect(() => {
        if (rawData) {
            try {
                const parsed = parser(rawData);
                setChartData(parsed);
            } catch (error) {
                console.error('Error parsing chart data:', error);
                setChartData(null);
            }
        } else {
            setChartData(null);
        }
    }, [rawData, parser]);

    return chartData;
};

export default useChartLayout;
