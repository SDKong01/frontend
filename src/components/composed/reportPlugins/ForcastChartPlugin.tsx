import type { API, BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';
import { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import Plot from 'react-plotly.js';
import type { Subset } from '@/types/monza/subsets';
import { fetchForcastChartData } from '@/services/senna/mlFlow';

interface ForcastChartData {
    type: 'bar' | 'line' | 'pie';
    labels?: string[];
    values?: number[];
    subset?: Pick<Subset, 'name' | 'physical_name'>;
}

interface ForcastChartConfig {
    openDatasetDialog?: (mode: 'table' | 'chart' | 'stats', onSelect: (subset: Subset) => void) => void;
}

export default class ForcastChartPlugin implements BlockTool {
    private data: ForcastChartData;
    private wrapper: HTMLElement;
    private api: API;
    private config?: ForcastChartConfig;

    static get toolbox() {
        return {
            title: 'Forcast Chart',
            icon: '<svg width="18" height="18"><text x="0" y="14">📊</text></svg>',
        };
    }

    constructor({ data, api, config }: BlockToolConstructorOptions<ForcastChartData, ForcastChartConfig>) {
        this.api = api;
        this.config = config;
        this.data = data || { type: 'line' };
        this.wrapper = document.createElement('div');
    }

    render() {
        const root = ReactDOM.createRoot(this.wrapper);
        root.render(<PlotEditor data={this.data} config={this.config} />);
        return this.wrapper;
    }

    save() {
        return this.data;
    }
}

/* React component that handles chart type + renders Plotly chart; data is populated from dataset selection */
const PlotEditor = ({ data, config }: { data: ForcastChartData; config?: ForcastChartConfig }) => {
    // ✅ Default chart type set to 'bar'
    const [chartType, setChartType] = useState<ForcastChartData['type']>(data.type || 'line');
    const [labels, setLabels] = useState<string[]>(data.labels || []);
    const [values, setValues] = useState<number[]>(data.values || []);
    const [subset, setSubset] = useState<ForcastChartData['subset']>(data.subset);
    const [loading, setLoading] = useState<boolean>(false);
    const [dataLoaded, setDataLoaded] = useState<boolean>(false);

    // Keep EditorJS data in sync
    data.type = chartType;
    data.labels = labels;
    data.values = values;
    data.subset = subset;

    useEffect(() => {
        if (!subset && config?.openDatasetDialog) {
            // Prompt dataset selection on first render
            config.openDatasetDialog('chart', async (s) => {
                setSubset({ name: s.name, physical_name: s.physical_name });
                await loadData(s);
            });
        }
    }, []);

    const loadData = async (subset: Subset) => {
        setLoading(true);
        setDataLoaded(false);
        try {
            const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || 'default';
            const result = await fetchForcastChartData('clickhouse', DEFAULT_SCHEMA, subset.physical_name);

            // Handle empty result
            if (!result || result.length === 0) {
                setLabels([]);
                setValues([]);
                setDataLoaded(true);
                return;
            }

            // Extract chart data (actual + forecast)
            const actualData = result?.[0]?.charts?.original_data ?? [];
            const forecastData = result?.[0]?.charts?.autoregX ?? [];

            // Build actual values
            const actualX = actualData.map((d: any) => d["Calendar Date"]);
            const actualY = actualData.map((d: any) => d["sales_revenue (USA · SUV)"]);

            // Build forecast values
            const forecastX = forecastData.map((d: any) => d["Calendar Date"]);
            const forecastY = forecastData.map((d: any) => d["sales_revenue (USA · SUV)"]);

            // Generate best/worst case (+10% / -10%)
            const bestY = forecastY.map((y: number) => y * 1.01);
            const worstY = forecastY.map((y: number) => y * 0.99);

            // Store in component state for chart rendering
            setLabels([...actualX, ...forecastX]);
            setValues([...actualY, ...forecastY]);

            // Store a richer object for plotting
            (data as any)._plotSeries = { actualX, actualY, forecastX, forecastY, bestY, worstY };

        } finally {
            setLoading(false);
            setDataLoaded(true);
        }
    };

    // ✅ Custom multi-series chart setup
    const plotSeries = (data as any)._plotSeries;

    const plotData =
        plotSeries
            ? [
                {
                    x: plotSeries.actualX,
                    y: plotSeries.actualY,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: 'Actual_sales_revenue (USA · SUV)',
                    line: { color: '#3b82f6', width: 2 },
                    marker: {
                        symbol: 'circle',
                        size: 10,
                        color: 'white',                // inner fill (covers line)
                        line: { color: '#3b82f6', width: 2 }, // border matches line color
                    },
                },
                {
                    x: plotSeries.forecastX,
                    y: plotSeries.forecastY,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: 'forecast',
                    line: { color: '#22c55e', width: 2 },
                    marker: { color: '#22c55e', size: 8 },
                },
                {
                    x: plotSeries.forecastX,
                    y: plotSeries.bestY,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: 'Best case scenario',
                    line: { color: '#f59e0b', width: 2 },
                    marker: { color: '#f59e0b', size: 8 },
                },
                {
                    x: plotSeries.forecastX,
                    y: plotSeries.worstY,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: 'Worst case scenario',
                    line: { color: '#ef4444', width: 2 },
                    marker: { color: '#ef4444', size: 8 },
                },
            ]
            : [];

    return (
        <div className="p-4 border rounded-md bg-white">
            <div className="flex justify-between items-center mb-3">
                {config?.openDatasetDialog && (
                    <button
                        onClick={() =>
                            config.openDatasetDialog?.('chart', async (s) => {
                                setSubset({ name: s.name, physical_name: s.physical_name });
                                await loadData(s);
                            })
                        }
                        className="px-2 py-1 text-xs rounded border bg-gray-50 hover:bg-gray-100 cursor-pointer"
                    >
                        Change dataset
                    </button>
                )}
            </div>

            {!subset && <div className="text-sm text-gray-500">Please select a dataset…</div>}
            {loading && <div className="text-sm text-gray-500">Loading dataset…</div>}

            {/* ✅ Show chart only when data is loaded */}
            {dataLoaded && plotData.length > 0 && !loading && (
                <div id="forecastChart">
                    <Plot
                        data={plotData as any}
                        layout={{
                            height: 400,
                            margin: { t: 40, b: 50, l: 50, r: 30 },
                            legend: {
                                orientation: 'h',
                                x: 0.5,
                                xanchor: 'center',
                                y: 1.15,
                                // yanchor: 'bottom',
                                font: { size: 10, color: '#1f2937', family: 'Arial, sans-serif' },
                                tracegroupgap: 15,       
                                borderwidth: 0,
                            },
                            paper_bgcolor: 'white',
                            plot_bgcolor: 'white',
                            xaxis: {
                                title: { text: '' },
                                // tickangle: -45,
                                linecolor: "#444444",
                            },
                            yaxis: {
                                title: { text: '' },
                                tickformat: '~s',
                                // tickangle: 0,           
                                linecolor: "#444444",
                                color: "#3b82f6",
                            },
                        }}
                        config={{ displayModeBar: false, responsive: true }}
                        style={{ width: '100%' }}
                    />
                </div>
            )}
        </div>
    );
};

