import React, { useState, useEffect } from 'react';
import { X, Type, Box, Palette, AlignLeft, Hash } from 'lucide-react';
import { NumberFormatType, NumberFormatConfig, formatNumber, FORMAT_PRESETS, isDateString, isTimeString } from '@/utilities/numberFormatter';
import { CellStyleConfig } from '@/types/cellFormatting';

interface Currency {
  code: string;
  name: string;
  symbol: string;
}

interface FormatCellsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentFormat: string;
  currentFormatConfig?: Partial<NumberFormatConfig>;
  currentStyleConfig?: CellStyleConfig;
  onApply: (formatKey: string, config: Partial<NumberFormatConfig>, styleConfig?: CellStyleConfig) => void;
  sampleValue?: number | string;
  showOnlyNumberTab?: boolean; // When true, only show Number tab (for global formatting)
}

const FormatCellsDialog: React.FC<FormatCellsDialogProps> = ({
  isOpen,
  onClose,
  currentFormat,
  currentFormatConfig,
  currentStyleConfig,
  onApply,
  sampleValue = 1234.56,
  showOnlyNumberTab = false
}) => {
  // Determine actual sample value for preview
  const actualSampleValue = typeof sampleValue === 'string' && (isDateString(sampleValue) || isTimeString(sampleValue))
    ? sampleValue
    : (typeof sampleValue === 'number' ? sampleValue : 1234.56);
  
  // Check if current sample value is valid for date/time formatting
  const isValidDateTimeValue = typeof sampleValue === 'string' && (isDateString(sampleValue) || isTimeString(sampleValue));
  const [activeTab, setActiveTab] = useState<'number' | 'font' | 'border' | 'fill' | 'alignment'>('number');
  
  // Number format states
  const [selectedCategory, setSelectedCategory] = useState<NumberFormatType>('number');
  const [decimalPlaces, setDecimalPlaces] = useState(2);
  const [useThousandsSeparator, setUseThousandsSeparator] = useState(true);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [negativeFormat, setNegativeFormat] = useState<'minus' | 'parentheses' | 'red'>('minus');
  const [fractionType, setFractionType] = useState<'up-to-1' | 'up-to-2' | 'up-to-3' | 'halves' | 'quarters' | 'eighths' | 'sixteenths' | 'tenths' | 'hundredths'>('up-to-1');
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [loadingCurrencies, setLoadingCurrencies] = useState(false);
  
  // Date and Time format states
  const [dateFormat, setDateFormat] = useState<string>('MM/DD/YYYY');
  const [timeFormat, setTimeFormat] = useState<string>('HH:MM:SS');
  
  // Style states - all undefined by default
  const [fontFamily, setFontFamily] = useState<string | undefined>(undefined);
  const [fontSize, setFontSize] = useState<number | undefined>(undefined);
  const [fontWeight, setFontWeight] = useState<'normal' | 'bold' | undefined>(undefined);
  const [fontStyle, setFontStyle] = useState<'normal' | 'italic' | undefined>(undefined);
  const [textDecoration, setTextDecoration] = useState<'none' | 'underline' | 'line-through' | undefined>(undefined);
  const [textColor, setTextColor] = useState<string | undefined>(undefined);
  
  const [borderStyle, setBorderStyle] = useState<'none' | 'solid' | 'dashed' | 'dotted' | undefined>(undefined);
  const [borderWidth, setBorderWidth] = useState<number | undefined>(undefined);
  const [borderColor, setBorderColor] = useState<string | undefined>(undefined);
  const [borderTop, setBorderTop] = useState<boolean | undefined>(undefined);
  const [borderRight, setBorderRight] = useState<boolean | undefined>(undefined);
  const [borderBottom, setBorderBottom] = useState<boolean | undefined>(undefined);
  const [borderLeft, setBorderLeft] = useState<boolean | undefined>(undefined);
  
  const [backgroundColor, setBackgroundColor] = useState<string | undefined>(undefined);
  
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right' | undefined>(undefined);
  const [verticalAlign, setVerticalAlign] = useState<'top' | 'middle' | 'bottom' | undefined>(undefined);

  // Fetch currencies from API
  useEffect(() => {
    const fetchCurrencies = async () => {
      setLoadingCurrencies(true);
      try {
        // Using exchangerate-api.com (free, no API key required)
        const response = await fetch('https://open.er-api.com/v6/latest/USD');
        const data = await response.json();
        
        if (data && data.rates) {
          // Create currency list from the rates
          const currencyList: Currency[] = Object.keys(data.rates).map(code => ({
            code,
            name: getCurrencyName(code),
            symbol: getCurrencySymbol(code)
          })).sort((a, b) => a.code.localeCompare(b.code));
          
          setCurrencies(currencyList);
        }
      } catch (error) {
        console.error('Error fetching currencies:', error);
        // Fallback to common currencies if API fails
        setCurrencies([
          { code: 'USD', name: 'US Dollar', symbol: '$' },
          { code: 'EUR', name: 'Euro', symbol: '€' },
          { code: 'GBP', name: 'British Pound', symbol: '£' },
          { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
          { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
          { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
          { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
          { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
          { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
          { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
        ]);
      } finally {
        setLoadingCurrencies(false);
      }
    };

    if (isOpen) {
      fetchCurrencies();
    }
  }, [isOpen]);

  // Initialize from current format and style
  useEffect(() => {
    if (isOpen) {
      // Prioritize currentFormatConfig if available, otherwise use preset
      const config = currentFormatConfig || FORMAT_PRESETS[currentFormat];
      
      // Auto-detect date or time from sample value only if it's a valid date/time string
      if (typeof sampleValue === 'string' && isDateString(sampleValue) && (!config || config.type === 'general')) {
        setSelectedCategory('date');
      } else if (typeof sampleValue === 'string' && isTimeString(sampleValue) && (!config || config.type === 'general')) {
        setSelectedCategory('time');
      } else if (config) {
        // Don't auto-select date/time if value is not valid date/time
        if ((config.type === 'date' || config.type === 'time') && !(typeof sampleValue === 'string' && (isDateString(sampleValue) || isTimeString(sampleValue)))) {
          setSelectedCategory('number');
        } else {
          setSelectedCategory(config.type || 'number');
        }
        
        setDecimalPlaces(config.decimalPlaces ?? 2);
        setUseThousandsSeparator(config.useThousandsSeparator ?? true);
        setNegativeFormat(config.negativeStyle || 'minus');
        
        if (config.fractionType) {
          setFractionType(config.fractionType);
        }
        
        if (config.dateFormat) {
          setDateFormat(config.dateFormat);
        }
        
        if (config.timeFormat) {
          setTimeFormat(config.timeFormat);
        }
        
        if (config.currencyCode) {
          setSelectedCurrency(config.currencyCode);
        } else if (config.currencySymbol) {
          // Try to find currency code from symbol
          const currency = currencies.find(c => c.symbol === config.currencySymbol);
          setSelectedCurrency(currency?.code || 'USD');
        }
      } else {
        setSelectedCategory('number');
      }
      
      // Initialize style config if available, otherwise reset to undefined
      if (currentStyleConfig) {
        if (currentStyleConfig.fontFamily !== undefined) setFontFamily(currentStyleConfig.fontFamily);
        if (currentStyleConfig.fontSize !== undefined) setFontSize(currentStyleConfig.fontSize);
        if (currentStyleConfig.fontWeight !== undefined) setFontWeight(currentStyleConfig.fontWeight);
        if (currentStyleConfig.fontStyle !== undefined) setFontStyle(currentStyleConfig.fontStyle);
        if (currentStyleConfig.textDecoration !== undefined) setTextDecoration(currentStyleConfig.textDecoration);
        if (currentStyleConfig.textColor !== undefined) setTextColor(currentStyleConfig.textColor);
        if (currentStyleConfig.borderStyle !== undefined) setBorderStyle(currentStyleConfig.borderStyle);
        if (currentStyleConfig.borderWidth !== undefined) setBorderWidth(currentStyleConfig.borderWidth);
        if (currentStyleConfig.borderColor !== undefined) setBorderColor(currentStyleConfig.borderColor);
        if (currentStyleConfig.borderTop !== undefined) setBorderTop(currentStyleConfig.borderTop);
        if (currentStyleConfig.borderRight !== undefined) setBorderRight(currentStyleConfig.borderRight);
        if (currentStyleConfig.borderBottom !== undefined) setBorderBottom(currentStyleConfig.borderBottom);
        if (currentStyleConfig.borderLeft !== undefined) setBorderLeft(currentStyleConfig.borderLeft);
        if (currentStyleConfig.backgroundColor !== undefined) setBackgroundColor(currentStyleConfig.backgroundColor);
        if (currentStyleConfig.textAlign !== undefined) setTextAlign(currentStyleConfig.textAlign);
        if (currentStyleConfig.verticalAlign !== undefined) setVerticalAlign(currentStyleConfig.verticalAlign);
      } else {
        // Reset all style states to undefined when no current style config
        setFontFamily(undefined);
        setFontSize(undefined);
        setFontWeight(undefined);
        setFontStyle(undefined);
        setTextDecoration(undefined);
        setTextColor(undefined);
        setBorderStyle(undefined);
        setBorderWidth(undefined);
        setBorderColor(undefined);
        setBorderTop(undefined);
        setBorderRight(undefined);
        setBorderBottom(undefined);
        setBorderLeft(undefined);
        setBackgroundColor(undefined);
        setTextAlign(undefined);
        setVerticalAlign(undefined);
      }
    }
  }, [isOpen, currentFormat, currentFormatConfig, currentStyleConfig, currencies]);

  if (!isOpen) return null;

  // Get current format configuration
  const getCurrentConfig = (): Partial<NumberFormatConfig> => {
    const baseConfig = {
      decimalPlaces,
      useThousandsSeparator,
      negativeStyle: negativeFormat,
      locale: 'en-US', // Add locale to ensure proper formatting
    };

    switch (selectedCategory) {
      case 'currency':
        return {
          ...baseConfig,
          type: 'currency',
          currencySymbol: currencies.find(c => c.code === selectedCurrency)?.symbol || '$',
          currencyCode: selectedCurrency,
        };
      case 'accounting':
        return {
          ...baseConfig,
          type: 'accounting',
          currencySymbol: currencies.find(c => c.code === selectedCurrency)?.symbol || '$',
          currencyCode: selectedCurrency,
        };
      case 'percentage':
        return {
          ...baseConfig,
          type: 'percentage',
        };
      case 'scientific':
        return {
          ...baseConfig,
          type: 'scientific',
        };
      case 'fraction':
        return {
          ...baseConfig,
          type: 'fraction',
          fractionType: fractionType,
          useThousandsSeparator: false, // Fractions don't use thousand separators
        };
      case 'date':
        return {
          ...baseConfig,
          type: 'date',
          dateFormat: dateFormat,
        };
      case 'time':
        return {
          ...baseConfig,
          type: 'time',
          timeFormat: timeFormat,
        };
      case 'general':
        return {
          ...baseConfig,
          type: 'general',
          decimalPlaces: 0,
          useThousandsSeparator: false,
        };
      default:
        return {
          ...baseConfig,
          type: selectedCategory,
        };
    }
  };

  // Generate format examples for negative numbers
  const getNegativeFormats = () => {
    const config = getCurrentConfig();
    const numericSampleValue = typeof actualSampleValue === 'number' ? actualSampleValue : 1234.56;
    const negativeValue = -numericSampleValue;
    
    return [
      {
        value: 'minus',
        label: formatNumber(negativeValue, { ...config, negativeStyle: 'minus' }),
      },
      {
        value: 'parentheses',
        label: formatNumber(negativeValue, { ...config, negativeStyle: 'parentheses' }),
      },
    ];
  };

  const handleApply = () => {
    const config = getCurrentConfig();
    
    // Generate a format key string
    let formatKey: string = selectedCategory;
    if (selectedCategory === 'currency') {
      formatKey = `currency-${selectedCurrency.toLowerCase()}`;
    } else if (selectedCategory === 'number') {
      formatKey = `number-${decimalPlaces}`;
    } else if (selectedCategory === 'percentage') {
      formatKey = `percentage-${decimalPlaces}`;
    } else if (selectedCategory === 'fraction') {
      formatKey = `fraction-${fractionType}`;
    } else if (selectedCategory === 'date') {
      formatKey = `date-${dateFormat.replace(/[^a-zA-Z0-9]/g, '-')}`;
    } else if (selectedCategory === 'time') {
      formatKey = `time-${timeFormat.replace(/[^a-zA-Z0-9]/g, '-')}`;
    }
    
    // Get style configuration - only include defined values
    const styleConfig: CellStyleConfig = {};
    if (fontFamily !== undefined) styleConfig.fontFamily = fontFamily;
    if (fontSize !== undefined) styleConfig.fontSize = fontSize;
    if (fontWeight !== undefined) styleConfig.fontWeight = fontWeight;
    if (fontStyle !== undefined) styleConfig.fontStyle = fontStyle;
    if (textDecoration !== undefined) styleConfig.textDecoration = textDecoration;
    if (textColor !== undefined) styleConfig.textColor = textColor;
    if (borderStyle !== undefined) styleConfig.borderStyle = borderStyle;
    if (borderWidth !== undefined) styleConfig.borderWidth = borderWidth;
    if (borderColor !== undefined) styleConfig.borderColor = borderColor;
    if (borderTop !== undefined) styleConfig.borderTop = borderTop;
    if (borderRight !== undefined) styleConfig.borderRight = borderRight;
    if (borderBottom !== undefined) styleConfig.borderBottom = borderBottom;
    if (borderLeft !== undefined) styleConfig.borderLeft = borderLeft;
    if (backgroundColor !== undefined) styleConfig.backgroundColor = backgroundColor;
    if (textAlign !== undefined) styleConfig.textAlign = textAlign;
    if (verticalAlign !== undefined) styleConfig.verticalAlign = verticalAlign;
    
    // Only pass styleConfig if it has any properties
    const hasStyleConfig = Object.keys(styleConfig).length > 0;
    onApply(formatKey, config, hasStyleConfig ? styleConfig : undefined);
    onClose();
  };

  const categories: { value: NumberFormatType; label: string; disabled?: boolean }[] = [
    { value: 'general', label: 'General' },
    { value: 'number', label: 'Number' },
    { value: 'currency', label: 'Currency' },
    { value: 'accounting', label: 'Accounting' },
    { value: 'date', label: 'Date' },
    { value: 'time', label: 'Time' },
    { value: 'percentage', label: 'Percentage' },
    { value: 'fraction', label: 'Fraction' },
    { value: 'scientific', label: 'Scientific' },
  ];

  const formattedSample = formatNumber(actualSampleValue, getCurrentConfig());

  const allTabs = [
    { id: 'number' as const, label: 'Number', icon: Hash },
    { id: 'font' as const, label: 'Font', icon: Type },
    { id: 'border' as const, label: 'Border', icon: Box },
    { id: 'fill' as const, label: 'Fill', icon: Palette },
    { id: 'alignment' as const, label: 'Alignment', icon: AlignLeft },
  ];

  // Show only Number tab for global formatting, all tabs for cell-specific
  const tabs = showOnlyNumberTab ? [allTabs[0]] : allTabs;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in duration-200">
      <div className="bg-white rounded-lg shadow-2xl w-[650px] max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">Format Cells</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs - Only show if more than one tab */}
        {!showOnlyNumberTab && (
          <div className="flex border-b border-gray-200 bg-gray-50 px-4 flex-shrink-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600 bg-white'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto min-h-0">{activeTab === 'number' && (
          <div className="flex h-full">
          {/* Left Sidebar - Categories */}
          <div className="w-40 border-r border-gray-200 bg-gray-50 overflow-y-auto">
            <div className="p-2">
              {categories.map((category) => (
                <button
                  key={category.value}
                  onClick={() => {
                    if (!category.disabled) {
                      setSelectedCategory(category.value);
                    }
                  }}
                  disabled={category.disabled}
                  className={`w-full text-left px-3 py-2 text-sm rounded transition-colors ${
                    selectedCategory === category.value
                      ? 'bg-blue-600 text-white font-semibold'
                      : category.disabled
                        ? 'text-gray-400 cursor-not-allowed bg-gray-100'
                        : 'text-gray-700 hover:bg-gray-200 cursor-pointer'
                  }`}
                  title={category.disabled ? `${category.label} format is only available for date/time values` : ''}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Content - Format Options */}
          <div className="flex-1 p-6 overflow-y-auto">
            {/* Sample Section */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Sample
              </label>
              <div className="px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg">
                <span className="text-blue-900 font-mono text-lg">
                  {formattedSample}
                </span>
              </div>
            </div>

            {/* Format-specific options */}
            {(selectedCategory === 'number' || selectedCategory === 'currency' || 
              selectedCategory === 'accounting' || selectedCategory === 'percentage' ||
              selectedCategory === 'scientific') && (
              <div className="space-y-4">
                {/* Decimal Places */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Decimal places:
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={decimalPlaces}
                      onChange={(e) => setDecimalPlaces(Math.max(0, Math.min(10, parseInt(e.target.value) || 0)))}
                      className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex gap-1">
                      <button
                        onClick={() => setDecimalPlaces(Math.min(10, decimalPlaces + 1))}
                        className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded transition-colors"
                      >
                        ▲
                      </button>
                      <button
                        onClick={() => setDecimalPlaces(Math.max(0, decimalPlaces - 1))}
                        className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded transition-colors"
                      >
                        ▼
                      </button>
                    </div>
                  </div>
                </div>

                {/* Thousands Separator */}
                {selectedCategory !== 'scientific' && (
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="thousands-separator"
                      checked={useThousandsSeparator}
                      onChange={(e) => setUseThousandsSeparator(e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="thousands-separator" className="text-sm text-gray-700">
                      Use 1000 Separator (,)
                    </label>
                  </div>
                )}

                {/* Currency Selection */}
                {(selectedCategory === 'currency' || selectedCategory === 'accounting') && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Symbol:
                    </label>
                    <select
                      value={selectedCurrency}
                      onChange={(e) => setSelectedCurrency(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={loadingCurrencies}
                    >
                      {loadingCurrencies ? (
                        <option>Loading currencies...</option>
                      ) : (
                        currencies.map((currency) => (
                          <option key={currency.code} value={currency.code}>
                            {currency.symbol} - {currency.code} ({currency.name})
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                )}

                {/* Negative Numbers */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Negative numbers:
                  </label>
                  <div className="space-y-2 bg-white border border-gray-200 rounded-md p-3 max-h-32 overflow-y-auto">
                    {getNegativeFormats().map((format) => (
                      <label
                        key={format.value}
                        className={`flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-gray-50 ${
                          negativeFormat === format.value ? 'bg-blue-50 border-2 border-blue-500' : ''
                        }`}
                      >
                        <input
                          type="radio"
                          name="negative-format"
                          value={format.value}
                          checked={negativeFormat === format.value}
                          onChange={() => setNegativeFormat(format.value as any)}
                          className="w-4 h-4 text-blue-600"
                        />
                        <span className={`font-mono text-sm ${format.value === 'red' ? 'text-red-600' : ''}`}>
                          {format.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {selectedCategory === 'general' && (
              <div className="text-sm text-gray-600">
                <p>General format cells have no specific number format.</p>
              </div>
            )}

            {selectedCategory === 'fraction' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Type:
                  </label>
                  <select
                    value={fractionType}
                    onChange={(e) => setFractionType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="up-to-1">Up to one digit (1/4)</option>
                    <option value="up-to-2">Up to two digits (21/25)</option>
                    <option value="up-to-3">Up to three digits (312/943)</option>
                    <option value="halves">As halves (1/2)</option>
                    <option value="quarters">As quarters (2/4)</option>
                    <option value="eighths">As eighths (4/8)</option>
                    <option value="sixteenths">As sixteenths (8/16)</option>
                    <option value="tenths">As tenths (3/10)</option>
                    <option value="hundredths">As hundredths (50/100)</option>
                  </select>
                </div>
              </div>
            )}

            {selectedCategory === 'date' && (
              <div className="space-y-4">
                {!isValidDateTimeValue && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <p className="text-sm text-yellow-800">
                      <strong>Note:</strong> The selected cell does not contain a valid date value. Date formatting may not display correctly.
                    </p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Type:
                  </label>
                  <select
                    value={dateFormat}
                    onChange={(e) => setDateFormat(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="M/D/YYYY">3/14/2012</option>
                    <option value="dddd, MMMM D, YYYY">Wednesday, March 14, 2012</option>
                    <option value="YYYY-MM-DD">2012-03-14</option>
                    <option value="M/D/YY">3/14/12</option>
                    <option value="MM/DD/YYYY">03/14/2012</option>
                    <option value="D-MMM">14-Mar</option>
                    <option value="D-MMM-YY">14-Mar-12</option>
                    <option value="MMM-YY">Mar-12</option>
                    <option value="MMMM D, YYYY">March 14, 2012</option>
                    <option value="M-D-YY">3-14-12</option>
                    <option value="D/M/YYYY">14/3/2012</option>
                  </select>
                </div>
              </div>
            )}

            {selectedCategory === 'time' && (
              <div className="space-y-4">
                {!isValidDateTimeValue && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <p className="text-sm text-yellow-800">
                      <strong>Note:</strong> The selected cell does not contain a valid time value. Time formatting may not display correctly.
                    </p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Type:
                  </label>
                  <select
                    value={timeFormat}
                    onChange={(e) => setTimeFormat(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="h:MM:SS A">1:30:55 PM</option>
                    <option value="h:MM A">1:30 PM</option>
                    <option value="HH:MM:SS">13:30:55</option>
                    <option value="HH:MM">13:30</option>
                    <option value="MM:SS">30:55</option>
                    <option value="h:MM:SS">37:30:55</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
        )}

        {/* Font Tab */}
        {activeTab === 'font' && (
          <div className="p-6 space-y-6 overflow-y-auto h-full">
            <div className="grid grid-cols-2 gap-6">
              {/* Font Family */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Font:
                </label>
                <select
                  value={fontFamily || ''}
                  onChange={(e) => setFontFamily(e.target.value || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white h-32"
                  size={8}
                >
                  <option value="">Default</option>
                  <option value="Arial">Arial</option>
                  <option value="Helvetica">Helvetica</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Courier New">Courier New</option>
                  <option value="Verdana">Verdana</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Trebuchet MS">Trebuchet MS</option>
                  <option value="Comic Sans MS">Comic Sans MS</option>
                </select>
              </div>

              {/* Font Size */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Size:
                </label>
                <select
                  value={fontSize || ''}
                  onChange={(e) => setFontSize(e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white h-32"
                  size={8}
                >
                  <option value="">Default</option>
                  {[8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72].map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Font Style */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-700">Effects:</label>
              <div className="flex gap-4">
                <button
                  onClick={() => setFontWeight(fontWeight === 'bold' ? undefined : 'bold')}
                  className={`px-4 py-2 border rounded-md font-bold transition-colors ${
                    fontWeight === 'bold'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  B
                </button>
                <button
                  onClick={() => setFontStyle(fontStyle === 'italic' ? undefined : 'italic')}
                  className={`px-4 py-2 border rounded-md italic transition-colors ${
                    fontStyle === 'italic'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  I
                </button>
                <button
                  onClick={() => setTextDecoration(textDecoration === 'underline' ? undefined : 'underline')}
                  className={`px-4 py-2 border rounded-md underline transition-colors ${
                    textDecoration === 'underline'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  U
                </button>
                <button
                  onClick={() => setTextDecoration(textDecoration === 'line-through' ? undefined : 'line-through')}
                  className={`px-4 py-2 border rounded-md line-through transition-colors ${
                    textDecoration === 'line-through'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  S
                </button>
              </div>
            </div>

            {/* Font Color */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Color:</label>
              <div className="flex gap-2 items-center">
                <div className="relative">
                  {textColor === undefined ? (
                    <button
                      onClick={() => setTextColor('#000000')}
                      className="w-20 h-10 border-2 border-gray-300 rounded cursor-pointer bg-white relative overflow-hidden"
                      title="No color (click to set color)"
                    >
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-full h-0.5 bg-red-500 rotate-45 origin-center"></div>
                      </div>
                    </button>
                  ) : (
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-20 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                  )}
                </div>
                {textColor !== undefined && (
                  <button
                    onClick={() => setTextColor(undefined)}
                    className="px-3 py-2 text-xs border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* Preview */}
            <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Preview:</label>
              <div
                style={{
                  ...(fontFamily && { fontFamily }),
                  ...(fontSize && { fontSize: `${fontSize}px` }),
                  ...(fontWeight && { fontWeight }),
                  ...(fontStyle && { fontStyle }),
                  ...(textDecoration && { textDecoration }),
                  ...(textColor !== undefined && { color: textColor }),
                }}
                className="text-center text-gray-900"
              >
                AaBbCcYyZz
              </div>
            </div>
          </div>
        )}

        {/* Border Tab */}
        {activeTab === 'border' && (
          <div className="p-6 space-y-6 overflow-y-auto h-full">
            {/* Presets */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Presets:</label>
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setBorderTop(undefined);
                    setBorderRight(undefined);
                    setBorderBottom(undefined);
                    setBorderLeft(undefined);
                    setBorderStyle(undefined);
                  }}
                  className="flex flex-col items-center gap-2 px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  <div className="w-16 h-16 border-2 border-dashed border-gray-300"></div>
                  <span className="text-xs">None</span>
                </button>
                <button
                  onClick={() => {
                    setBorderTop(true);
                    setBorderRight(true);
                    setBorderBottom(true);
                    setBorderLeft(true);
                    if (!borderStyle) setBorderStyle('solid');
                    if (!borderWidth) setBorderWidth(1);
                    if (borderColor === undefined) setBorderColor('#000000');
                  }}
                  className="flex flex-col items-center gap-2 px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  <div className="w-16 h-16 border-2 border-gray-800"></div>
                  <span className="text-xs">Outline</span>
                </button>
                <button
                  onClick={() => {
                    setBorderTop(true);
                    setBorderRight(true);
                    setBorderBottom(true);
                    setBorderLeft(true);
                    if (!borderStyle) setBorderStyle('solid');
                    if (!borderWidth) setBorderWidth(1);
                    if (borderColor === undefined) setBorderColor('#000000');
                  }}
                  className="flex flex-col items-center gap-2 px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  <div className="w-16 h-16 border-2 border-gray-800 grid grid-cols-2 gap-0">
                    <div className="border border-gray-800"></div>
                    <div className="border border-gray-800"></div>
                    <div className="border border-gray-800"></div>
                    <div className="border border-gray-800"></div>
                  </div>
                  <span className="text-xs">Inside</span>
                </button>
              </div>
            </div>

            {/* Border Style */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Style:</label>
              <select
                value={borderStyle || ''}
                onChange={(e) => setBorderStyle(e.target.value as any || undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">Default</option>
                <option value="none">None</option>
                <option value="solid">Solid</option>
                <option value="dashed">Dashed</option>
                <option value="dotted">Dotted</option>
              </select>
            </div>

            {/* Border Width */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Width:</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={borderWidth || 1}
                  onChange={(e) => setBorderWidth(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-600">px</span>
              </div>
            </div>

            {/* Border Color */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Color:</label>
              <div className="flex gap-2 items-center">
                <div className="relative">
                  {borderColor === undefined ? (
                    <button
                      onClick={() => setBorderColor('#000000')}
                      className="w-20 h-10 border-2 border-gray-300 rounded cursor-pointer bg-white relative overflow-hidden"
                      title="No color (click to set color)"
                    >
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-full h-0.5 bg-red-500 rotate-45 origin-center"></div>
                      </div>
                    </button>
                  ) : (
                    <input
                      type="color"
                      value={borderColor}
                      onChange={(e) => setBorderColor(e.target.value)}
                      className="w-20 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                  )}
                </div>
                {borderColor !== undefined && (
                  <button
                    onClick={() => setBorderColor(undefined)}
                    className="px-3 py-2 text-xs border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

              {/* Individual Borders */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Border:</label>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={borderTop || false}
                    onChange={(e) => {
                      setBorderTop(e.target.checked);
                      if (e.target.checked) {
                        if (!borderStyle) setBorderStyle('solid');
                        if (!borderWidth) setBorderWidth(1);
                        if (borderColor === undefined) setBorderColor('#000000');
                      }
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm">Top</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={borderRight || false}
                    onChange={(e) => {
                      setBorderRight(e.target.checked);
                      if (e.target.checked) {
                        if (!borderStyle) setBorderStyle('solid');
                        if (!borderWidth) setBorderWidth(1);
                        if (borderColor === undefined) setBorderColor('#000000');
                      }
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm">Right</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={borderBottom || false}
                    onChange={(e) => {
                      setBorderBottom(e.target.checked);
                      if (e.target.checked) {
                        if (!borderStyle) setBorderStyle('solid');
                        if (!borderWidth) setBorderWidth(1);
                        if (borderColor === undefined) setBorderColor('#000000');
                      }
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm">Bottom</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={borderLeft || false}
                    onChange={(e) => {
                      setBorderLeft(e.target.checked);
                      if (e.target.checked) {
                        if (!borderStyle) setBorderStyle('solid');
                        if (!borderWidth) setBorderWidth(1);
                        if (borderColor === undefined) setBorderColor('#000000');
                      }
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm">Left</span>
                </label>
              </div>
            </div>

            {/* Preview */}
            <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Preview:</label>
              <div className="flex justify-center">
                <div
                  className="w-32 h-32 flex items-center justify-center"
                  style={{
                    ...(borderTop && borderStyle && borderStyle !== 'none' && { 
                      borderTopStyle: borderStyle,
                      borderTopWidth: borderWidth ? `${borderWidth}px` : '1px',
                      borderTopColor: borderColor !== undefined ? borderColor : '#000000'
                    }),
                    ...(borderRight && borderStyle && borderStyle !== 'none' && { 
                      borderRightStyle: borderStyle,
                      borderRightWidth: borderWidth ? `${borderWidth}px` : '1px',
                      borderRightColor: borderColor !== undefined ? borderColor : '#000000'
                    }),
                    ...(borderBottom && borderStyle && borderStyle !== 'none' && { 
                      borderBottomStyle: borderStyle,
                      borderBottomWidth: borderWidth ? `${borderWidth}px` : '1px',
                      borderBottomColor: borderColor !== undefined ? borderColor : '#000000'
                    }),
                    ...(borderLeft && borderStyle && borderStyle !== 'none' && { 
                      borderLeftStyle: borderStyle,
                      borderLeftWidth: borderWidth ? `${borderWidth}px` : '1px',
                      borderLeftColor: borderColor !== undefined ? borderColor : '#000000'
                    }),
                  }}
                >
                  <span className="text-gray-500">Text</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Fill Tab */}
        {activeTab === 'fill' && (
          <div className="p-6 space-y-6 overflow-y-auto h-full">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Background Color:</label>
              <div className="space-y-4">
                <div className="flex gap-4 items-center">
                  <div className="relative">
                    {backgroundColor === undefined ? (
                      <button
                        onClick={() => setBackgroundColor('#FFFFFF')}
                        className="w-20 h-10 border-2 border-gray-300 rounded cursor-pointer bg-white relative overflow-hidden"
                        title="No color (click to set color)"
                      >
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-full h-0.5 bg-red-500 rotate-45 origin-center"></div>
                        </div>
                      </button>
                    ) : (
                      <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="w-20 h-10 border border-gray-300 rounded cursor-pointer"
                      />
                    )}
                  </div>
                  <button
                    onClick={() => setBackgroundColor(undefined)}
                    className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    No Color
                  </button>
                </div>

                {/* Color presets */}
                {backgroundColor !== undefined && (
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Standard Colors:</label>
                    <div className="grid grid-cols-10 gap-2">
                      {['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#00FFFF', '#FF00FF', '#C0C0C0', '#808080',
                        '#800000', '#008000', '#000080', '#808000', '#008080', '#800080', '#FFA500', '#FFC0CB', '#A52A2A', '#DEB887'].map(color => (
                        <button
                          key={color}
                          onClick={() => setBackgroundColor(color)}
                          className="w-8 h-8 rounded border border-gray-300 hover:scale-110 transition-transform"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Preview */}
            <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Sample:</label>
              <div
                className="w-full h-24 rounded border border-gray-300 flex items-center justify-center"
                style={{
                  ...(backgroundColor !== undefined && { backgroundColor })
                }}
              >
                <span className="text-lg font-medium text-gray-900">
                  Sample Text
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Alignment Tab */}
        {activeTab === 'alignment' && (
          <div className="p-6 space-y-6 overflow-y-auto h-full">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Horizontal:</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setTextAlign(textAlign === 'left' ? undefined : 'left')}
                  className={`flex-1 px-4 py-2 border rounded-md transition-colors ${
                    textAlign === 'left'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Left
                </button>
                <button
                  onClick={() => setTextAlign(textAlign === 'center' ? undefined : 'center')}
                  className={`flex-1 px-4 py-2 border rounded-md transition-colors ${
                    textAlign === 'center'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Center
                </button>
                <button
                  onClick={() => setTextAlign(textAlign === 'right' ? undefined : 'right')}
                  className={`flex-1 px-4 py-2 border rounded-md transition-colors ${
                    textAlign === 'right'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Right
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Vertical:</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setVerticalAlign(verticalAlign === 'top' ? undefined : 'top')}
                  className={`flex-1 px-4 py-2 border rounded-md transition-colors ${
                    verticalAlign === 'top'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Top
                </button>
                <button
                  onClick={() => setVerticalAlign(verticalAlign === 'middle' ? undefined : 'middle')}
                  className={`flex-1 px-4 py-2 border rounded-md transition-colors ${
                    verticalAlign === 'middle'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Middle
                </button>
                <button
                  onClick={() => setVerticalAlign(verticalAlign === 'bottom' ? undefined : 'bottom')}
                  className={`flex-1 px-4 py-2 border rounded-md transition-colors ${
                    verticalAlign === 'bottom'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Bottom
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Preview:</label>
              <div
                className="w-full h-32 border border-gray-300 rounded bg-white flex"
                style={{
                  justifyContent: textAlign === 'left' ? 'flex-start' : textAlign === 'center' ? 'center' : 'flex-end',
                  alignItems: verticalAlign === 'top' ? 'flex-start' : verticalAlign === 'middle' ? 'center' : 'flex-end',
                  padding: '8px',
                }}
              >
                <span>Text</span>
              </div>
            </div>
          </div>
        )}

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <div className="text-xs text-gray-500">
            Number is used for general display of numbers. Currency and Accounting offer specialized
            formatting for monetary value.
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="px-6 py-2 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function to get currency name
function getCurrencyName(code: string): string {
  const currencyNames: Record<string, string> = {
    USD: 'US Dollar',
    EUR: 'Euro',
    GBP: 'British Pound',
    JPY: 'Japanese Yen',
    CNY: 'Chinese Yuan',
    INR: 'Indian Rupee',
    CAD: 'Canadian Dollar',
    AUD: 'Australian Dollar',
    CHF: 'Swiss Franc',
    KRW: 'South Korean Won',
    BRL: 'Brazilian Real',
    RUB: 'Russian Ruble',
    MXN: 'Mexican Peso',
    ZAR: 'South African Rand',
    SGD: 'Singapore Dollar',
    HKD: 'Hong Kong Dollar',
    NOK: 'Norwegian Krone',
    SEK: 'Swedish Krona',
    DKK: 'Danish Krone',
    PLN: 'Polish Zloty',
    THB: 'Thai Baht',
    IDR: 'Indonesian Rupiah',
    MYR: 'Malaysian Ringgit',
    PHP: 'Philippine Peso',
    NZD: 'New Zealand Dollar',
    TRY: 'Turkish Lira',
    AED: 'UAE Dirham',
    SAR: 'Saudi Riyal',
    ILS: 'Israeli Shekel',
    CZK: 'Czech Koruna',
    HUF: 'Hungarian Forint',
  };
  
  return currencyNames[code] || code;
}

// Helper function to get currency symbol
function getCurrencySymbol(code: string): string {
  const currencySymbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    CNY: '¥',
    INR: '₹',
    CAD: 'C$',
    AUD: 'A$',
    CHF: 'CHF',
    KRW: '₩',
    BRL: 'R$',
    RUB: '₽',
    MXN: '$',
    ZAR: 'R',
    SGD: 'S$',
    HKD: 'HK$',
    NOK: 'kr',
    SEK: 'kr',
    DKK: 'kr',
    PLN: 'zł',
    THB: '฿',
    IDR: 'Rp',
    MYR: 'RM',
    PHP: '₱',
    NZD: 'NZ$',
    TRY: '₺',
    AED: 'د.إ',
    SAR: '﷼',
    ILS: '₪',
    CZK: 'Kč',
    HUF: 'Ft',
  };
  
  return currencySymbols[code] || code;
}

export default FormatCellsDialog;

