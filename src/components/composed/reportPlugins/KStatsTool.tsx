import type { API, BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';
import type { Subset } from '@/types/monza/subsets';
import { fetchStats } from '@/services/senna/mlFlow';

interface KStatsData {
  subset?: Pick<Subset, 'name' | 'physical_name'>;
  stats?: Record<string, any>[];
}

interface KToolConfig {
  openDatasetDialog: (mode: 'table' | 'chart' | 'stats', onSelect: (subset: Subset) => void) => void;
}

export default class KStatsTool implements BlockTool {
  private data: KStatsData;
  private api: API;
  private wrapper: HTMLElement;
  private config: KToolConfig;

  static get toolbox() {
    return {
      title: 'Statistics',
      icon: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 14V10M7 14V6M11 14V8M15 14V12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    };
  }

  constructor({ data, api, config }: BlockToolConstructorOptions<KStatsData, KToolConfig>) {
    this.api = api;
    this.data = data || {};
    this.config = config!;
    this.wrapper = document.createElement('div');
  }

  render() {
    this.wrapper.className = 'p-4 border rounded-md bg-white';
    if (!this.data.subset) {
      this.wrapper.innerHTML = `<button class="px-3 py-2 text-sm rounded border bg-blue-50 text-blue-700 border-blue-400">Select dataset for statistics</button>`;
      this.wrapper.querySelector('button')?.addEventListener('click', () => {
        this.config.openDatasetDialog('stats', (subset) => this.loadStats(subset));
      });
      setTimeout(() => this.config.openDatasetDialog('stats', (subset) => this.loadStats(subset)), 0);
      return this.wrapper;
    }

    const stats = this.data.stats || [];
    const columns = stats.length > 0 ? Object.keys(stats[0]) : [];

    const headerRow = columns.map(c => `<th style="background:#111827;color:#ffffff !important;padding:8px 10px;font-weight:600;border-right:1px solid #0f172a;text-transform:capitalize">${c.replace(/_/g,' ')}</th>`).join('');
    const bodyRows = stats.map((row, idx) => {
      const bg = idx % 2 === 0 ? '#f8fafc' : '#ffffff';
      const tds = columns.map(c => `<td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;border-right:1px solid #e5e7eb">${row[c] ?? ''}</td>`).join('');
      return `<tr style="background:${bg}">${tds}</tr>`;
    }).join('');

    this.wrapper.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <div style="font-size:13px;color:#6b7280">Dataset</div>
        <div style="font-size:13px;color:#111827;font-weight:600">${this.data.subset?.name}</div>
      </div>
      <div style="border:1px solid #e5e7eb;border-radius:10px;overflow:hidden">
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead>
            <tr>${headerRow}</tr>
          </thead>
          <tbody>
            ${bodyRows}
          </tbody>
        </table>
      </div>
    `;
    return this.wrapper;
  }

  private async loadStats(subset: Subset) {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || 'default';
    this.data.subset = { name: subset.name, physical_name: subset.physical_name };
    try {
      const result = await fetchStats('clickhouse', DEFAULT_SCHEMA, subset.physical_name);
      const rows: any[] = (result as any) ?? [];
      this.data.stats = rows;
      this.render();
    } catch (e) {
      console.error('Failed to load dataset stats', e);
    }
  }

  save() {
    return this.data;
  }
}


