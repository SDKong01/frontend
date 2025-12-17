import type { API, BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

interface AddNumbersData {
    num1: number;
    num2: number;
}

interface AddNumbersConfig {
    onEdit: (data: AddNumbersData, onSave: (newData: AddNumbersData) => void) => void;
}

export default class AddNumbersPlugin implements BlockTool {
    private data: AddNumbersData;
    private wrapper: HTMLElement;
    private api: API;
    private config?: AddNumbersConfig; // optional, matches EditorJS types

    static get toolbox() {
        return {
            title: 'Add Numbers',
            icon: '<svg width="18" height="18"><text x="0" y="14">➕</text></svg>',
        };
    }

    constructor({ data, api, config }: BlockToolConstructorOptions<AddNumbersData, AddNumbersConfig>) {
        this.data = data || { num1: 0, num2: 0 };
        this.api = api;
        this.config = config;
        this.wrapper = document.createElement('div');
    }

    render() {
        this.wrapper.classList.add(
            'p-2',
            'border',
            'rounded-md',
            'cursor-pointer',
            'hover:bg-gray-50'
        );
        this._updateView();

        this.wrapper.addEventListener('click', () => {
            // guard against missing config
            this.config?.onEdit(this.data, (newData) => {
                this.data = newData;
                this._updateView();
            });
        });

        return this.wrapper;
    }

    private _updateView() {
        const sum = this.data.num1 + this.data.num2;
        this.wrapper.innerHTML = `${!Number.isNaN(sum) ? `<div class="text-center text-lg font-semibold">Result of adding those two numbers: ${sum}</div>` : '<div class="text-center text-lg font-semibold">Please click here for addition</div>'}`;
    }

    save() {
        return this.data;
    }
}
