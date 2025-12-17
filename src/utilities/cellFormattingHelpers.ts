import { CellFormattingCollection } from '@/types/cellFormatting';

/**
 * Helper functions for cell formatting - ready for API integration
 */

/**
 * Convert cell formatting to JSON for API saving
 */
export const exportCellFormatting = (
  formatting: CellFormattingCollection,
  reportId?: string,
  tableId?: string
): string => {
  const data: CellFormattingCollection = {
    ...formatting,
    reportId,
    tableId,
    updatedAt: new Date().toISOString(),
  };
  
  return JSON.stringify(data, null, 2);
};

/**
 * Parse cell formatting from API response
 */
export const importCellFormatting = (jsonString: string): CellFormattingCollection => {
  try {
    const data = JSON.parse(jsonString);
    return data as CellFormattingCollection;
  } catch (error) {
    console.error('Error parsing cell formatting:', error);
    return {
      formats: {},
      globalFormat: undefined,
    };
  }
};

/**
 * Prepare cell formatting for API POST/PUT request
 */
export const prepareCellFormattingForAPI = (
  formatting: CellFormattingCollection,
  reportId: string,
  tableId?: string
): Record<string, unknown> => {
  return {
    reportId,
    tableId,
    formats: Object.values(formatting.formats).map(format => ({
      cellKey: format.cellKey,
      formatConfig: format.formatConfig,
      formatKey: format.formatKey,
    })),
    globalFormat: formatting.globalFormat,
    updatedAt: new Date().toISOString(),
  };
};

/**
 * Example API save function (to be implemented with your actual API)
 */
export const saveCellFormattingToAPI = async (
  formatting: CellFormattingCollection,
  reportId: string,
  apiEndpoint: string
): Promise<boolean> => {
  try {
    const data = prepareCellFormattingForAPI(formatting, reportId);
    
    const response = await fetch(apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    return response.ok;
  } catch (error) {
    console.error('Error saving cell formatting:', error);
    return false;
  }
};

/**
 * Example API load function (to be implemented with your actual API)
 */
export const loadCellFormattingFromAPI = async (
  reportId: string,
  apiEndpoint: string
): Promise<CellFormattingCollection | null> => {
  try {
    const response = await fetch(`${apiEndpoint}/${reportId}`);
    
    if (response.ok) {
      const data = await response.json();
      
      // Convert array back to object format
      const formats: Record<string, any> = {};
      if (data.formats && Array.isArray(data.formats)) {
        data.formats.forEach((format: any) => {
          formats[format.cellKey] = format;
        });
      }
      
      return {
        reportId: data.reportId,
        tableId: data.tableId,
        formats,
        globalFormat: data.globalFormat,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error loading cell formatting:', error);
    return null;
  }
};

/**
 * Get summary of applied formats
 */
export const getCellFormattingSummary = (
  formatting: CellFormattingCollection
): {
  totalCells: number;
  formatTypes: Record<string, number>;
  hasGlobalFormat: boolean;
} => {
  const formatTypes: Record<string, number> = {};
  
  Object.values(formatting.formats).forEach(format => {
    const type = format.formatConfig.type || 'unknown';
    formatTypes[type] = (formatTypes[type] || 0) + 1;
  });
  
  return {
    totalCells: Object.keys(formatting.formats).length,
    formatTypes,
    hasGlobalFormat: !!formatting.globalFormat,
  };
};

