import type { API, BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';
import { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import Plot from 'react-plotly.js';
import type { Subset } from '@/types/monza/subsets';
import { fetchData } from '@/services/senna/mlFlow';
import {v4 as uuid} from 'uuid';

interface PlotlyChartData {
    chartId?: string;
    type: 'bar' | 'line' | 'pie';
    labels?: string[];
    values?: number[];
    subset?: Pick<Subset, 'name' | 'physical_name'>;
}

interface PlotlyChartConfig {
    openDatasetDialog?: (mode: 'table' | 'chart' | 'stats', onSelect: (subset: Subset) => void) => void;
}

export default class PlotlyChartPlugin implements BlockTool {
    private data: PlotlyChartData;
    private wrapper: HTMLElement;
    private api: API;
    private config?: PlotlyChartConfig;

    static get toolbox() {
        return {
            title: 'Plotly Chart',
            icon: '<svg width="18" height="18"><text x="0" y="14">📊</text></svg>',
        };
    }

    constructor({ data, api, config }: BlockToolConstructorOptions) {
    this.api = api;
    this.config = config;

    // Assign unique chartId if missing
    this.data = {
        chartId: data?.chartId || `plotly_${uuid()}`,
        ...data
    };

    this.wrapper = document.createElement("div");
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
const PlotEditor = ({ data, config }: { data: PlotlyChartData; config?: PlotlyChartConfig }) => {
    // ✅ Default chart type set to 'bar'
    const [chartType, setChartType] = useState<PlotlyChartData['type']>(data.type || 'line');
    const [labels, setLabels] = useState<string[]>(data.labels || []);
    const [values, setValues] = useState<number[]>(data.values || []);
    const [subset, setSubset] = useState<PlotlyChartData['subset']>(data.subset);
    const [loading, setLoading] = useState<boolean>(false);
    const [dataLoaded, setDataLoaded] = useState<boolean>(false);

    const plotType = chartType === 'line' ? 'scatter' : chartType;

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

    const loadData = async (s: Subset) => {
        setLoading(true);
        setDataLoaded(false);
        try {
            const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || 'default';
            const result = await fetchData('clickhouse', DEFAULT_SCHEMA, s.physical_name);

            // ✅ Safely extract rows
            const rows: any[] =  result ?? [];
            if (!Array.isArray(rows) || rows.length === 0) {
                setLabels([]);
                setValues([]);
                setDataLoaded(true);
                return;
            }

            const columns = Object.keys(rows[0]);

            const inferType = (key: string): 'number' | 'date' | 'string' => {
                let numCount = 0, dateCount = 0, strCount = 0;
                const sample = rows.slice(0, Math.min(50, rows.length));
                for (const r of sample) {
                    const v = r[key];
                    if (typeof v === 'number' && Number.isFinite(v)) { numCount++; continue; }
                    if (typeof v === 'string') {
                        const t = Date.parse(v);
                        if (!Number.isNaN(t) || /^\d{4}[-/](0?[1-9]|1[0-2])/.test(v)) dateCount++; else strCount++;
                    } else if (v instanceof Date) dateCount++; else strCount++;
                }
                if (numCount >= dateCount && numCount >= strCount) return 'number';
                if (dateCount >= numCount && dateCount >= strCount) return 'date';
                return 'string';
            };

            const typed = columns.map(c => ({ key: c, type: inferType(c) }));
            const xKey = typed.find(c => c.type === 'date')?.key ?? typed.find(c => c.type === 'string')?.key ?? typed[0].key;
            const yKey = typed.find(c => c.type === 'number' && c.key !== xKey)?.key ?? typed.find(c => c.key !== xKey)?.key ?? typed[0].key;

            const newLabels: string[] = [];
            const newValues: number[] = [];
            for (const r of rows) {
                newLabels.push(String(r[xKey]));
                const yv = r[yKey];
                const yNum = typeof yv === 'number' ? yv : typeof yv === 'string' ? Number(yv.replace(/[, ]/g, '')) : Number(yv);
                newValues.push(Number.isFinite(yNum) ? yNum : 0);
            }

            setLabels(newLabels);
            setValues(newValues);
        } finally {
            setLoading(false);
            setDataLoaded(true);
        }
    };

    const plotData =
        chartType === 'pie'
            ? [{ type: 'pie', labels, values }]
            : [
                {
                    type: plotType,
                    x: labels,
                    y: values,
                    mode: chartType === 'line' ? 'lines+markers' : undefined,
                    marker: { color: '#3b82f6' },
                },
            ];

    return (
        <div className="p-4 border rounded-md bg-white">
                <div className="flex justify-between items-center mb-3">
                    <select
                        value={chartType}
                        onChange={(e) => setChartType(e.target.value as any)}
                        className="border rounded-md p-1 text-sm"
                    >
                        <option value="bar">Bar</option>
                        <option value="line">Line</option>
                        <option value="pie">Pie</option>
                    </select>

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

            {/* ✅ Show chart only when data is loaded and available */}
            {dataLoaded && labels.length > 0 && values.length > 0 && !loading && (
                 <div id={data.chartId}>
                    <Plot
                        data={plotData as any}
                        layout={{
                            height: 350,
                            margin: { t: 20, b: 40, l: 40, r: 20 },
                            paper_bgcolor: 'white',
                            plot_bgcolor: 'white',
                        }}
                        config={{ displayModeBar: false, responsive: true }}
                        style={{ width: '100%' }}
                    />
                </div>
            )}
        </div>
    );
};

