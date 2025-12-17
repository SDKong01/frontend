/**
 * Number Formatting Utility Module
 * Similar to Excel formatting options
 */

export type NumberFormatType = 
  | 'general'
  | 'number'
  | 'currency'
  | 'accounting'
  | 'percentage'
  | 'scientific'
  | 'fraction'
  | 'date'
  | 'time'
  | 'custom';

export interface NumberFormatConfig {
  type: NumberFormatType;
  decimalPlaces: number;
  useThousandsSeparator: boolean;
  currencySymbol?: string;
  currencyCode?: string;
  locale: string;
  negativeStyle: 'minus' | 'parentheses' | 'red';
  prefix?: string;
  suffix?: string;
  fractionType?: 'up-to-1' | 'up-to-2' | 'up-to-3' | 'halves' | 'quarters' | 'eighths' | 'sixteenths' | 'tenths' | 'hundredths';
  dateFormat?: string;
  timeFormat?: string;
}

export const DEFAULT_FORMAT_CONFIG: NumberFormatConfig = {
  type: 'general',
  decimalPlaces: 0,
  useThousandsSeparator: false,
  locale: 'en-US',
  negativeStyle: 'minus',
};

/**
 * Format a number based on the specified configuration
 */
export const formatNumber = (
  value: string | number | undefined,
  config: Partial<NumberFormatConfig> = {}
): string | number => {
  // Merge with defaults
  const formatConfig: NumberFormatConfig = { ...DEFAULT_FORMAT_CONFIG, ...config };

  // Handle non-numeric values
  if (value === undefined || value === null || value === '') {
    return '';
  }

  // Convert to number
  const numValue = typeof value === 'number' ? value : parseFloat(String(value));

  // Handle NaN
  if (isNaN(numValue)) {
    return String(value);
  }

  // Check if value is actually a date/time string
  if (typeof value === 'string' && (isDateString(value) || isTimeString(value))) {
    const detectedType = isDateString(value) ? 'date' : 'time';
    if (!formatConfig.type || formatConfig.type === 'general') {
      formatConfig.type = detectedType;
    }
    
    if (formatConfig.type === 'date') {
      return formatAsDate(value, formatConfig);
    } else if (formatConfig.type === 'time') {
      return formatAsTime(value, formatConfig);
    }
  }

  // Apply format based on type
  switch (formatConfig.type) {
    case 'general':
      return formatGeneral(numValue, formatConfig);
    
    case 'number':
      return formatAsNumber(numValue, formatConfig);
    
    case 'currency':
      return formatAsCurrency(numValue, formatConfig);
    
    case 'accounting':
      return formatAsAccounting(numValue, formatConfig);
    
    case 'percentage':
      return formatAsPercentage(numValue, formatConfig);
    
    case 'scientific':
      return formatAsScientific(numValue, formatConfig);
    
    case 'fraction':
      return formatAsFraction(numValue, formatConfig);
    
    case 'date':
      // Only format as date if value is a valid date string
      if (typeof value === 'string' && isDateString(value)) {
        return formatAsDate(value, formatConfig);
      }
      // If not a valid date, format as number instead
      return formatAsNumber(numValue, formatConfig);
    
    case 'time':
      // Only format as time if value is a valid time string
      if (typeof value === 'string' && isTimeString(value)) {
        return formatAsTime(value, formatConfig);
      }
      // If not a valid time, format as number instead
      return formatAsNumber(numValue, formatConfig);
    
    case 'custom':
      return formatCustom(numValue, formatConfig);
    
    default:
      return formatGeneral(numValue, formatConfig);
  }
};

/**
 * General format - automatic formatting based on value
 */
function formatGeneral(value: number, config: NumberFormatConfig): string {
  // For very large or very small numbers, use scientific notation
//   if (Math.abs(value) >= 1e10 || (Math.abs(value) < 1e-6 && value !== 0)) {
//     return formatAsScientific(value, config);
//   }

  // For regular numbers, use standard formatting
  return formatAsNumber(value, { ...config});
}

/**
 * Number format with specific decimal places
 */
function formatAsNumber(value: number, config: NumberFormatConfig): string {
  const formatter = new Intl.NumberFormat(config.locale, {
    style: 'decimal',
    minimumFractionDigits: config.decimalPlaces,
    maximumFractionDigits: config.decimalPlaces,
    useGrouping: config.useThousandsSeparator,
  });

  let formatted = formatter.format(Math.abs(value));

  // Apply prefix/suffix
  if (config.prefix) formatted = config.prefix + formatted;
  if (config.suffix) formatted = formatted + config.suffix;

  // Handle negative numbers
  if (value < 0) {
    formatted = applyNegativeStyle(formatted, config.negativeStyle);
  }

  return formatted;
}

/**
 * Currency format
 */
function formatAsCurrency(value: number, config: NumberFormatConfig): string {
  // Use currencyCode if provided, otherwise derive from symbol
  const currencyCode = config.currencyCode || getCurrencyCode(config.currencySymbol || '');
  
  const formatter = new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: config.decimalPlaces,
    maximumFractionDigits: config.decimalPlaces,
    useGrouping: config.useThousandsSeparator,
  });

  let formatted = formatter.format(Math.abs(value));

  // Handle negative numbers
  if (value < 0) {
    formatted = applyNegativeStyle(formatted, config.negativeStyle);
  }

  return formatted;
}

/**
 * Accounting format (aligns currency symbols and uses parentheses for negatives)
 */
function formatAsAccounting(value: number, config: NumberFormatConfig): string {
  // Use currencyCode if provided, otherwise derive from symbol
  const currencyCode = config.currencyCode || getCurrencyCode(config.currencySymbol || '');
  
  const formatter = new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: config.decimalPlaces,
    maximumFractionDigits: config.decimalPlaces,
    useGrouping: config.useThousandsSeparator,
  });

  const formatted = formatter.format(Math.abs(value));

  // Accounting format always uses parentheses for negatives
  if (value < 0) {
    return `(${formatted})`;
  }

  return ` ${formatted} `;
}

/**
 * Percentage format
 */
function formatAsPercentage(value: number, config: NumberFormatConfig): string {
  const percentValue = value * 100;
  const formatter = new Intl.NumberFormat(config.locale, {
    style: 'decimal',
    minimumFractionDigits: config.decimalPlaces,
    maximumFractionDigits: config.decimalPlaces,
    useGrouping: config.useThousandsSeparator,
  });

  let formatted = formatter.format(Math.abs(percentValue)) + '%';

  // Handle negative numbers
  if (value < 0) {
    formatted = applyNegativeStyle(formatted, config.negativeStyle);
  }

  return formatted;
}

/**
 * Scientific notation format
 */
function formatAsScientific(value: number, config: NumberFormatConfig): string {
  if (value === 0) return '0.00E+00';

  const exponent = Math.floor(Math.log10(Math.abs(value)));
  const mantissa = value / Math.pow(10, exponent);

  const formatter = new Intl.NumberFormat(config.locale, {
    minimumFractionDigits: config.decimalPlaces,
    maximumFractionDigits: config.decimalPlaces,
  });

  const formattedMantissa = formatter.format(Math.abs(mantissa));
  const sign = value < 0 ? '-' : '';
  const expSign = exponent >= 0 ? '+' : '';

  return `${sign}${formattedMantissa}E${expSign}${exponent}`;
}

/**
 * Fraction format with Excel-like options
 */
function formatAsFraction(value: number, config: NumberFormatConfig): string {
  const sign = value < 0 ? '-' : '';
  const absValue = Math.abs(value);
  const whole = Math.floor(absValue);
  const decimal = absValue - whole;

  if (decimal === 0 || decimal < 0.001) {
    return `${sign}${whole}`;
  }

  const fractionType = config.fractionType || 'up-to-1';
  let numerator: number;
  let denominator: number;

  switch (fractionType) {
    case 'halves':
      denominator = 2;
      numerator = Math.round(decimal * denominator);
      break;
    case 'quarters':
      denominator = 4;
      numerator = Math.round(decimal * denominator);
      break;
    case 'eighths':
      denominator = 8;
      numerator = Math.round(decimal * denominator);
      break;
    case 'sixteenths':
      denominator = 16;
      numerator = Math.round(decimal * denominator);
      break;
    case 'tenths':
      denominator = 10;
      numerator = Math.round(decimal * denominator);
      break;
    case 'hundredths':
      denominator = 100;
      numerator = Math.round(decimal * denominator);
      break;
    case 'up-to-1':
      // Find best fraction with denominator up to 9
      ({ numerator, denominator } = findBestFraction(decimal, 9));
      break;
    case 'up-to-2':
      // Find best fraction with denominator up to 99
      ({ numerator, denominator } = findBestFraction(decimal, 99));
      break;
    case 'up-to-3':
      // Find best fraction with denominator up to 999
      ({ numerator, denominator } = findBestFraction(decimal, 999));
      break;
    default:
      ({ numerator, denominator } = findBestFraction(decimal, 9));
  }

  // Simplify the fraction
  const gcd = findGCD(numerator, denominator);
  numerator = numerator / gcd;
  denominator = denominator / gcd;

  // If numerator equals denominator, add to whole
  if (numerator === denominator) {
    return `${sign}${whole + 1}`;
  }

  // If numerator is 0, return just whole
  if (numerator === 0) {
    return `${sign}${whole}`;
  }

  if (whole === 0) {
    return `${sign}${numerator}/${denominator}`;
  }

  return `${sign}${whole} ${numerator}/${denominator}`;
}

/**
 * Find the best fraction representation within a maximum denominator
 */
function findBestFraction(decimal: number, maxDenominator: number): { numerator: number; denominator: number } {
  let bestNumerator = 0;
  let bestDenominator = 1;
  let bestError = Math.abs(decimal);

  for (let denom = 1; denom <= maxDenominator; denom++) {
    const numer = Math.round(decimal * denom);
    const error = Math.abs(decimal - numer / denom);

    if (error < bestError) {
      bestError = error;
      bestNumerator = numer;
      bestDenominator = denom;
    }

    // If we found an exact match, stop
    if (error < 0.0001) {
      break;
    }
  }

  return { numerator: bestNumerator, denominator: bestDenominator };
}

/**
 * Custom format with prefix and suffix
 */
function formatCustom(value: number, config: NumberFormatConfig): string {
  let formatted = formatAsNumber(value, config);
  
  if (config.prefix) {
    formatted = config.prefix + formatted;
  }
  
  if (config.suffix) {
    formatted = formatted + config.suffix;
  }

  return formatted;
}

/**
 * Apply negative number styling
 */
function applyNegativeStyle(formattedValue: string, style: 'minus' | 'parentheses' | 'red'): string {
  switch (style) {
    case 'minus':
      return `-${formattedValue}`;
    case 'parentheses':
      return `(${formattedValue})`;
    case 'red':
      return `-${formattedValue}`; // CSS will handle the red color
    default:
      return `-${formattedValue}`;
  }
}

/**
 * Get currency code from symbol
 */
function getCurrencyCode(symbol: string): string {
  const currencyMap: Record<string, string> = {
    '$': 'USD',
    '€': 'EUR',
    '£': 'GBP',
    '¥': 'JPY',
    '₹': 'INR',
    '¢': 'USD',
    '₽': 'RUB',
    '₩': 'KRW',
    'C$': 'CAD',
    'A$': 'AUD',
    'R$': 'BRL',
    'R': 'ZAR',
    'S$': 'SGD',
    'HK$': 'HKD',
    'kr': 'NOK',
    'zł': 'PLN',
    '฿': 'THB',
    'Rp': 'IDR',
    'RM': 'MYR',
    '₱': 'PHP',
    'NZ$': 'NZD',
    '₺': 'TRY',
    'د.إ': 'AED',
    '﷼': 'SAR',
    '₪': 'ILS',
    'Kč': 'CZK',
    'Ft': 'HUF',
    'CHF': 'CHF',
  };

  return currencyMap[symbol] || 'USD';
}

/**
 * Find greatest common divisor (for fraction simplification)
 */
function findGCD(a: number, b: number): number {
  return b === 0 ? a : findGCD(b, a % b);
}

/**
 * Check if a string is a valid date
 */
export function isDateString(value: string | number | undefined): boolean {
  if (typeof value !== 'string') return false;
  
  // Common date patterns
  const datePatterns = [
    /^\d{4}-\d{2}-\d{2}$/,  // YYYY-MM-DD
    /^\d{2}\/\d{2}\/\d{4}$/, // MM/DD/YYYY or DD/MM/YYYY
    /^\d{2}-\d{2}-\d{4}$/,   // DD-MM-YYYY
    /^\d{1,2}\/\d{1,2}\/\d{2,4}$/, // M/D/YYYY
    /^\d{4}\/\d{2}\/\d{2}$/,  // YYYY/MM/DD
    /^[A-Za-z]+,?\s+[A-Za-z]+\s+\d{1,2},?\s+\d{4}$/, // Wednesday, March 14, 2012
    /^\d{2}-[A-Za-z]{3}$/,  // 14-Mar
    /^\d{1,2}\/\d{1,2}\/\d{2}$/,  // 3/14/12
  ];
  
  const matchesPattern = datePatterns.some(pattern => pattern.test(value));
  if (!matchesPattern) return false;
  
  // Try parsing as date
  const date = new Date(value);
  return !isNaN(date.getTime());
}

/**
 * Check if a string is a valid time
 */
export function isTimeString(value: string | number | undefined): boolean {
  if (typeof value !== 'string') return false;
  
  // Common time patterns
  const timePatterns = [
    /^\d{1,2}:\d{2}:\d{2}$/,       // HH:MM:SS or H:M:S
    /^\d{1,2}:\d{2}$/,              // HH:MM or H:M
    /^\d{1,2}:\d{2}:\d{2}\s*[AP]M$/i, // HH:MM:SS AM/PM
    /^\d{1,2}:\d{2}\s*[AP]M$/i,     // HH:MM AM/PM
    /^\d{2}:\d{2}:\d{2}$/,          // HH:MM:SS (24 hour)
  ];
  
  return timePatterns.some(pattern => pattern.test(value));
}

/**
 * Format as date
 */
function formatAsDate(value: string | number | undefined, config: NumberFormatConfig): string {
  if (!value) return '';
  
  const date = new Date(value);
  if (isNaN(date.getTime())) return String(value);
  
  const format = config.dateFormat || 'MM/DD/YYYY';
  
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                      'July', 'August', 'September', 'October', 'November', 'December'];
  const monthNamesShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                           'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  let formatted = format;
  
  // Replace format tokens
  formatted = formatted.replace(/YYYY/g, String(year));
  formatted = formatted.replace(/YY/g, String(year).slice(-2));
  formatted = formatted.replace(/MMMM/g, monthNames[month - 1]);
  formatted = formatted.replace(/MMM/g, monthNamesShort[month - 1]);
  formatted = formatted.replace(/MM/g, String(month).padStart(2, '0'));
  formatted = formatted.replace(/M/g, String(month));
  formatted = formatted.replace(/DD/g, String(day).padStart(2, '0'));
  formatted = formatted.replace(/D/g, String(day));
  formatted = formatted.replace(/dddd/g, dayNames[date.getDay()]);
  formatted = formatted.replace(/ddd/g, dayNames[date.getDay()].slice(0, 3));
  
  return formatted;
}

/**
 * Format as time
 */
function formatAsTime(value: string | number | undefined, config: NumberFormatConfig): string {
  if (!value) return '';
  
  let date: Date;
  
  // If it's a time string like "13:30", create a date with today's date
  if (typeof value === 'string' && /^\d{1,2}:\d{2}(:\d{2})?(\s*[AP]M)?$/i.test(value)) {
    date = new Date(`2000-01-01T${value.replace(/\s*[AP]M$/i, '')}`);
  } else {
    date = new Date(value);
  }
  
  if (isNaN(date.getTime())) return String(value);
  
  const format = config.timeFormat || 'HH:MM:SS';
  
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  
  let formatted = format;
  const is12Hour = format.includes('h') || format.includes('a') || format.includes('A');
  
  if (is12Hour) {
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    
    formatted = formatted.replace(/hh/g, String(hours12).padStart(2, '0'));
    formatted = formatted.replace(/h/g, String(hours12));
    formatted = formatted.replace(/mm/g, String(minutes).padStart(2, '0'));
    formatted = formatted.replace(/m/g, String(minutes));
    formatted = formatted.replace(/ss/g, String(seconds).padStart(2, '0'));
    formatted = formatted.replace(/s/g, String(seconds));
    formatted = formatted.replace(/A/g, period);
    formatted = formatted.replace(/a/g, period.toLowerCase());
  } else {
    formatted = formatted.replace(/HH/g, String(hours).padStart(2, '0'));
    formatted = formatted.replace(/H/g, String(hours));
    formatted = formatted.replace(/MM/g, String(minutes).padStart(2, '0'));
    formatted = formatted.replace(/M/g, String(minutes));
    formatted = formatted.replace(/SS/g, String(seconds).padStart(2, '0'));
    formatted = formatted.replace(/S/g, String(seconds));
  }
  
  return formatted;
}

/**
 * Preset format configurations (Excel-like)
 */
export const FORMAT_PRESETS: Record<string, Partial<NumberFormatConfig>> = {
  general: {
    type: 'general',
    decimalPlaces: 0,
    useThousandsSeparator: false,
  },
  number: {
    type: 'number',
    decimalPlaces: 2,
    useThousandsSeparator: true,
  },
  'number-0': {
    type: 'number',
    decimalPlaces: 0,
    useThousandsSeparator: true,
  },
  'number-2': {
    type: 'number',
    decimalPlaces: 2,
    useThousandsSeparator: true,
  },
  'number-4': {
    type: 'number',
    decimalPlaces: 4,
    useThousandsSeparator: true,
  },
  currency: {
    type: 'currency',
    decimalPlaces: 2,
    useThousandsSeparator: true,
    currencySymbol: '$',
  },
  'currency-eur': {
    type: 'currency',
    decimalPlaces: 2,
    useThousandsSeparator: true,
    currencySymbol: '€',
  },
  'currency-gbp': {
    type: 'currency',
    decimalPlaces: 2,
    useThousandsSeparator: true,
    currencySymbol: '£',
  },
  'currency-jpy': {
    type: 'currency',
    decimalPlaces: 0,
    useThousandsSeparator: true,
    currencySymbol: '¥',
  },
  accounting: {
    type: 'accounting',
    decimalPlaces: 2,
    useThousandsSeparator: true,
    currencySymbol: '$',
  },
  percentage: {
    type: 'percentage',
    decimalPlaces: 2,
    useThousandsSeparator: false,
  },
  'percentage-0': {
    type: 'percentage',
    decimalPlaces: 0,
    useThousandsSeparator: false,
  },
  scientific: {
    type: 'scientific',
    decimalPlaces: 2,
    useThousandsSeparator: false,
  },
  fraction: {
    type: 'fraction',
    decimalPlaces: 2,
    useThousandsSeparator: false,
  },
  date: {
    type: 'date',
    decimalPlaces: 0,
    useThousandsSeparator: false,
    dateFormat: 'MM/DD/YYYY',
  },
  'date-long': {
    type: 'date',
    decimalPlaces: 0,
    useThousandsSeparator: false,
    dateFormat: 'dddd, MMMM D, YYYY',
  },
  'date-short': {
    type: 'date',
    decimalPlaces: 0,
    useThousandsSeparator: false,
    dateFormat: 'M/D/YY',
  },
  'date-iso': {
    type: 'date',
    decimalPlaces: 0,
    useThousandsSeparator: false,
    dateFormat: 'YYYY-MM-DD',
  },
  time: {
    type: 'time',
    decimalPlaces: 0,
    useThousandsSeparator: false,
    timeFormat: 'HH:MM:SS',
  },
  'time-12': {
    type: 'time',
    decimalPlaces: 0,
    useThousandsSeparator: false,
    timeFormat: 'h:MM:SS A',
  },
  'time-short': {
    type: 'time',
    decimalPlaces: 0,
    useThousandsSeparator: false,
    timeFormat: 'HH:MM',
  },
};

/**
 * Get a list of available format options for UI
 */
export interface FormatOption {
  value: string;
  label: string;
  example: string;
}

export const getFormatOptions = (sampleValue: number = 1234.56): FormatOption[] => {
  return [
    {
      value: 'general',
      label: 'General',
      example: String(formatNumber(sampleValue, FORMAT_PRESETS.general)),
    },
    {
      value: 'number',
      label: 'Number',
      example: String(formatNumber(sampleValue, FORMAT_PRESETS.number)),
    },
    {
      value: 'number-0',
      label: 'Number (no decimals)',
      example: String(formatNumber(sampleValue, FORMAT_PRESETS['number-0'])),
    },
    {
      value: 'number-4',
      label: 'Number (4 decimals)',
      example: String(formatNumber(sampleValue, FORMAT_PRESETS['number-4'])),
    },
    {
      value: 'currency',
      label: 'Currency (USD)',
      example: String(formatNumber(sampleValue, FORMAT_PRESETS.currency)),
    },
    {
      value: 'currency-eur',
      label: 'Currency (EUR)',
      example: String(formatNumber(sampleValue, FORMAT_PRESETS['currency-eur'])),
    },
    {
      value: 'currency-gbp',
      label: 'Currency (GBP)',
      example: String(formatNumber(sampleValue, FORMAT_PRESETS['currency-gbp'])),
    },
    {
      value: 'currency-jpy',
      label: 'Currency (JPY)',
      example: String(formatNumber(sampleValue, FORMAT_PRESETS['currency-jpy'])),
    },
    {
      value: 'accounting',
      label: 'Accounting',
      example: String(formatNumber(sampleValue, FORMAT_PRESETS.accounting)),
    },
    {
      value: 'percentage',
      label: 'Percentage',
      example: String(formatNumber(0.1234, FORMAT_PRESETS.percentage)),
    },
    {
      value: 'percentage-0',
      label: 'Percentage (no decimals)',
      example: String(formatNumber(0.1234, FORMAT_PRESETS['percentage-0'])),
    },
    {
      value: 'scientific',
      label: 'Scientific',
      example: String(formatNumber(sampleValue, FORMAT_PRESETS.scientific)),
    },
    {
      value: 'fraction',
      label: 'Fraction',
      example: String(formatNumber(1.25, FORMAT_PRESETS.fraction)),
    },
  ];
};

