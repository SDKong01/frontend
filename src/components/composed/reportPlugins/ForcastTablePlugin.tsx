import type { API, BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';
import type { Subset } from '@/types/monza/subsets';
import { fetchForcastChartData } from '@/services/senna/mlFlow';

interface ForecastData {
  subset?: Pick<Subset, 'name' | 'physical_name'>;
  stats?: Record<string, any>[];
}

interface KToolConfig {
  openDatasetDialog: (
    mode: 'table' | 'chart' | 'stats' | 'forcastChart' | 'forcastTable',
    onSelect: (subset: Subset) => void
  ) => void;
}

export default class ForecastTablePlugin implements BlockTool {
  private data: ForecastData;
  private api: API;
  private wrapper: HTMLElement;
  private config: KToolConfig;

  static get toolbox() {
    return {
      title: 'Forecast Table',
    icon: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="3" width="14" height="12" rx="2" stroke="currentColor" /><path d="M2 8h14M6 3v12M12 3v12" stroke="currentColor"/></svg>',
    };
  }

  constructor({ data, api, config }: BlockToolConstructorOptions<ForecastData, KToolConfig>) {
    this.api = api;
    this.data = data || {};
    this.config = config!;
    this.wrapper = document.createElement('div');
  }

  render() {
    this.wrapper.className = 'p-4 border rounded-md bg-white shadow-sm';
    this.wrapper.innerHTML = '';

    if (!this.data.subset) {
      this.wrapper.innerHTML = `
        <button class="px-3 py-2 text-sm rounded border bg-blue-50 text-blue-700 border-blue-400 hover:bg-blue-100">
          Select dataset for forecast table
        </button>
      `;
      this.wrapper.querySelector('button')?.addEventListener('click', () => {
        this.config.openDatasetDialog('forcastTable', (subset) => this.loadData(subset));
      });
      // Auto-open once
      setTimeout(() => this.config.openDatasetDialog('table', (subset) => this.loadData(subset)), 0);
      return this.wrapper;
    }

    const stats = this.data.stats || [];

    const headerRow = `
      <tr>
        <th style="background:#d6fce8;color:#15803d;padding:12px 14px;font-weight:600;font-size:13px;border-right:1px solid #334155;text-align:left">Calendar Date</th>
        <th style="background:#d6fce8;color:#15803d;padding:12px 14px;font-weight:600;font-size:13px;border-right:1px solid #334155;text-align:right">Forecast</th>
        <th style="background:#d6fce8;color:#15803d;padding:12px 14px;font-weight:600;font-size:13px;border-right:1px solid #334155;text-align:right">Best Case Scenario</th>
        <th style="background:#d6fce8;color:#15803d;padding:12px 14px;font-weight:600;font-size:13px;text-align:right">Worst Case Scenario</th>
      </tr>
    `;

    const bodyRows = stats
      .map((row, idx) => {
        const bg = idx % 2 === 0 ? '#F9FAFB' : '#FFFFFF';
        const calendarDate = this.formatDate(row['Calendar Date']);
        const forecast = this.formatNumber(row['forecast']);
        const bestCase = this.formatNumber(row['best_case']);
        const worstCase = this.formatNumber(row['worst_case']);

        return `
          <tr style="background:${bg}">
            <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;border-right:1px solid #F3F4F6;text-align:left;color:#111827;font-size:13px">${calendarDate}</td>
            <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;border-right:1px solid #F3F4F6;text-align:right;color:#111827;font-size:13px">${forecast}</td>
            <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;border-right:1px solid #F3F4F6;text-align:right;color:#16a34a;font-size:13px">${bestCase}</td>
            <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;text-align:right;color:#dc2626;font-size:13px">${worstCase}</td>
          </tr>
        `;
      })
      .join('');

    this.wrapper.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <div style="font-size:13px;color:#6b7280">Dataset</div>
        <div style="font-size:13px;color:#111827;font-weight:600">${this.data.subset?.name}</div>
      </div>

      <div style="border:1px solid #E5E7EB;border-radius:10px;overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;font-size:13px;min-width:700px">
          <thead>${headerRow}</thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    `;

    return this.wrapper;
  }

  /** Format "2024-01" → "Jan 2024" */
  private formatDate(dateStr: string) {
    if (!dateStr) return '';
    try {
      const [year, month] = dateStr.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1);
      return date.toLocaleString('en-US', { month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  }

  /** Format 5309156.94 → 5,309,156.94 */
  private formatNumber(num: any) {
    const n = parseFloat(num);
    if (isNaN(n)) return num ?? '';
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  private async loadData(subset: Subset) {
    try {
      const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || 'default';
      const result = await fetchForcastChartData('clickhouse', DEFAULT_SCHEMA, subset.physical_name);

      const charts = result?.[0]?.charts ?? {};
      const forecastData = charts.autoregX ?? [];

      // Map data for table
      const rows = forecastData.map((item: any) => {
        const y = item['sales_revenue (USA · SUV)'];
        return {
          'Calendar Date': item['Calendar Date'],
          forecast: y,
          best_case: y * 1.1,   // +10% for best case
          worst_case: y * 0.9,  // -10% for worst case
        };
      });

      this.data = { subset, stats: rows };
      this.render();
    } catch (e) {
      console.error('❌ Failed to load forecast data', e);
      this.wrapper.innerHTML = `<div style="color:#dc2626;font-size:13px">⚠️ Failed to load forecast data.</div>`;
    }
  }

  save() {
    return this.data;
  }
}
