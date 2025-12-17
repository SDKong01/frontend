import type { API, BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';
import type { Subset } from '@/types/monza/subsets';
import { fetchData } from '@/services/senna/mlFlow';

interface KTableData {
  subset?: Pick<Subset, 'name' | 'physical_name'>;
  rows?: any[];
  columns?: string[];
}

interface ToolConfig {
  openDatasetDialog: (mode: 'table' | 'chart' | 'stats', onSelect: (subset: Subset) => void) => void;
}

export default class TableTool implements BlockTool {
  private data: KTableData;
  private api: API;
  private wrapper: HTMLElement;
  private config: ToolConfig;

  static get toolbox() {
    return {
      title: 'Table',
      icon: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="3" width="14" height="12" rx="2" stroke="currentColor" /><path d="M2 8h14M6 3v12M12 3v12" stroke="currentColor"/></svg>',
    };
  }

  constructor({ data, api, config }: BlockToolConstructorOptions<KTableData, ToolConfig>) {
    this.api = api;
    this.data = data || {};
    this.config = config!;
    this.wrapper = document.createElement('div');
  }

  render() {
    this.wrapper.className = 'p-3 border rounded-md bg-white';
    if (!this.data.subset) {
      this.wrapper.innerHTML = `<button class="px-3 py-2 text-sm rounded border bg-blue-50 text-blue-700 border-blue-400">Select dataset for table</button>`;
      this.wrapper.querySelector('button')?.addEventListener('click', () => {
        this.config.openDatasetDialog('table', (subset) => this.loadData(subset));
      });
      // Auto-open once
      setTimeout(() => this.config.openDatasetDialog('table', (subset) => this.loadData(subset)), 0);
      return this.wrapper;
    }

    // Render simple table
    const { columns = [], rows = [] } = this.data;
    const header = `<thead><tr>${columns.map(c => `<th class="text-left px-2 py-1 border-b bg-gray-50">${c}</th>`).join('')}</tr></thead>`;
    const body = `<tbody>${rows.slice(0, 20).map((r) => `<tr>${columns.map(c => `<td class="px-2 py-1 border-b">${r[c]}</td>`).join('')}</tr>`).join('')}</tbody>`;
    this.wrapper.innerHTML = `
      <div class="text-sm text-gray-600 mb-2">Dataset: <b>${this.data.subset?.name}</b> • Showing ${Math.min(rows.length, 20)} of ${rows.length} rows</div>
      <div class="overflow-auto"><table class="min-w-full text-sm">${header}${body}</table></div>
    `;
    return this.wrapper;
  }

  private async loadData(subset: Subset) {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || 'default';
    this.data.subset = { name: subset.name, physical_name: subset.physical_name };
    try {
      const result = await fetchData('clickhouse', DEFAULT_SCHEMA, subset.physical_name);
      const rows: any[] = (result as any) ?? [];
      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
      this.data.rows = rows;
      this.data.columns = columns;
      this.render();
    } catch (e) {
      console.error('Failed to load dataset rows', e);
    }
  }

  save() {
    return this.data;
  }
}