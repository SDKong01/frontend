import { NumberFormatConfig } from '@/utilities/numberFormatter';

/**
 * Cell identifier for tracking specific cell formatting
 */
export interface CellIdentifier {
  rowKey: string;      // Unique identifier for the row
  columnKey: string;   // Unique identifier for the column
  cellKey: string;     // Combined key: `${rowKey}-${columnKey}`
}

/**
 * Cell style configuration (Font, Border, Fill, Alignment)
 */
export interface CellStyleConfig {
  // Font
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline' | 'line-through';
  textColor?: string;
  
  // Border
  borderStyle?: 'none' | 'solid' | 'dashed' | 'dotted';
  borderWidth?: number;
  borderColor?: string;
  borderTop?: boolean;
  borderRight?: boolean;
  borderBottom?: boolean;
  borderLeft?: boolean;
  
  // Fill
  backgroundColor?: string;
  
  // Alignment
  textAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
}

/**
 * Cell-specific format configuration
 */
export interface CellFormat {
  cellKey: string;                              // Cell identifier
  formatConfig: Partial<NumberFormatConfig>;    // Format configuration
  formatKey: string;                            // Format preset key (e.g., "currency-usd")
  styleConfig?: CellStyleConfig;                // Style configuration (font, border, fill, etc.)
  appliedAt?: string;                           // Timestamp when format was applied
}

/**
 * Collection of cell formats for a report/table
 * This structure can be easily saved to an API
 */
export interface CellFormattingCollection {
  reportId?: string;                            // Optional report identifier for API saving
  tableId?: string;                             // Optional table identifier
  formats: Record<string, CellFormat>;          // Key: cellKey, Value: CellFormat
  globalFormat?: {                              // Default format for all cells
    formatConfig: Partial<NumberFormatConfig>;
    formatKey: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Cell size configuration
 */
export interface CellSize {
  width?: number;  // Width in pixels
  height?: number; // Height in pixels
}

/**
 * Collection of cell sizes for rows and columns
 */
export interface CellSizingCollection {
  rowHeights: Record<string, number>;    // Key: rowKey, Value: height in pixels
  columnWidths: Record<string, number>;  // Key: columnKey, Value: width in pixels
}

/**
 * Context menu state
 */
export interface ContextMenuState {
  isOpen: boolean;
  x: number;
  y: number;
  cellIdentifier: CellIdentifier | null;
}

