/**
 * ToolSectionManager - Groups EditorJS tools into two sections:
 * - Basic tools: everything except Kainam items
 * - Kainam: table, plotlyChart (chart), addNumbers
 */

/**
 * Injects section headers into the EditorJS inline toolbar
 */
export function setupToolSections(editorInstance: any) {
    if (!editorInstance) return;

    // Observe DOM and organize tools immediately when the popover appears
    const toolMenuObserver = new MutationObserver(() => {
        const toolMenu = document.querySelector('.ce-popover__items') as HTMLElement | null;
        if (!toolMenu) return;

        // Avoid re-processing the same menu while it's open
        if (!toolMenu.getAttribute('data-kainam-processed')) {
            const rect = toolMenu.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0 && toolMenu.children.length > 0) {
                organizeToolMenuIntoSections(toolMenu);
                toolMenu.setAttribute('data-kainam-processed', 'true');
            }
        }
    });

    toolMenuObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
    });

    // Initial attempt if popover is already present
    const existing = document.querySelector('.ce-popover__items') as HTMLElement | null;
    if (existing && existing.children.length > 0) {
        organizeToolMenuIntoSections(existing);
        existing.setAttribute('data-kainam-processed', 'true');
    }
}

/**
 * Organizes the tool menu into sections
 */
function organizeToolMenuIntoSections(menuElement: HTMLElement) {
    // Don't manipulate if menu is not visible or if it's being interacted with
    if (!menuElement || menuElement.style.display === 'none') return;
    
    // Remove existing section headers to avoid duplicates
    const existingHeaders = menuElement.querySelectorAll('.tool-section-header');
    existingHeaders.forEach(header => {
        // Only remove if it's our custom header
        if (header.getAttribute('data-section-name')) {
            header.remove();
        }
    });

    // Try multiple selectors for tool items - be more specific
    let toolItems = Array.from(menuElement.querySelectorAll('.ce-popover__item')) as HTMLElement[];
    if (toolItems.length === 0) {
        toolItems = Array.from(menuElement.querySelectorAll('[data-item-name]')) as HTMLElement[];
    }
    if (toolItems.length === 0) {
        // Try to find any clickable items in the popover
        toolItems = Array.from(menuElement.querySelectorAll('button, [role="button"], .ce-tool')) as HTMLElement[];
    }
    if (toolItems.length === 0) {
        // Don't use toolbar buttons - those are for inline tools, not block tools
        return;
    }
    
    // Make sure we have actual tool items, not just any elements
    toolItems = toolItems.filter(item => {
        const text = item.textContent?.trim() || '';
        const hasDataName = item.hasAttribute('data-item-name');
        // Include items that have text or data-item-name attribute
        return (text.length > 0 || hasDataName) && !item.classList.contains('tool-section-header');
    });
    
    if (toolItems.length === 0) return;

    // SAFER grouping: only insert headers before first matching item; do not reorder or replace nodes.
    const kainamKeys = ['table', 'plotlyChart', 'addNumbers', 'stats'];

    const findItemByKey = (key: string): HTMLElement | undefined => {
        return toolItems.find(el => {
            const name = (el.getAttribute('data-item-name') || '').toLowerCase();
            const text = (el.textContent || '').toLowerCase();
            if (key === 'plotlyChart') {
                return name === 'plotlychart' || text.includes('plotly') || text === 'chart';
            }
            if (key === 'addNumbers') {
                return name === 'addnumbers' || text.includes('add numbers');
            }
            if (key === 'stats') {
                return name === 'stats' || text.includes('stats') || text.includes('statistics');
            }
            return name === key || text.includes(key);
        });
    };

    const insertHeaderBefore = (title: string, refEl: HTMLElement | undefined) => {
        if (!refEl) return;
        // Avoid duplicate headers
        const prev = refEl.previousElementSibling as HTMLElement | null;
        if (prev && prev.classList.contains('tool-section-header')) return;
        const header = document.createElement('div');
        header.className = 'tool-section-header';
        header.setAttribute('data-section-name', title);
        header.style.cssText = `
            padding: 8px 12px;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            color: #8b8b8b;
            letter-spacing: 0.5px;
            margin-top: 8px;
            margin-bottom: 4px;
            border-top: 1px solid #e5e5e5;
            padding-top: 12px;
            user-select: none;
            pointer-events: none;
        `;
        header.textContent = title;
        refEl.parentNode?.insertBefore(header, refEl);
    };

    // Insert "Kainam" header before first Kainam tool
    const firstKainam = kainamKeys.map(findItemByKey).find(Boolean);
    insertHeaderBefore('Kainam', firstKainam as HTMLElement | undefined);

    // Insert "Basic tools" header at the very top (before first item) if not present
    const firstItem = toolItems[0];
    if (firstItem) {
        const firstPrev = firstItem.previousElementSibling as HTMLElement | null;
        const hasHeader = firstPrev && firstPrev.classList.contains('tool-section-header');
        if (!hasHeader) {
            const header = document.createElement('div');
            header.className = 'tool-section-header';
            header.setAttribute('data-section-name', 'Basic tools');
            header.style.cssText = `
                padding: 8px 12px;
                font-size: 11px;
                font-weight: 600;
                text-transform: uppercase;
                color: #8b8b8b;
                letter-spacing: 0.5px;
                margin-top: 0;
                margin-bottom: 4px;
                border-top: none;
                padding-top: 8px;
                user-select: none;
                pointer-events: none;
            `;
            header.textContent = 'Basic tools';
            firstItem.parentNode?.insertBefore(header, firstItem);
        }
    }
}


