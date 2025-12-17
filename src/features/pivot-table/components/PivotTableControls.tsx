import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Filter, Hash } from 'lucide-react';
import FormatCellsDialog from '@/components/dialogs/FormatCellsDialog';
import { NumberFormatConfig } from '@/utilities/numberFormatter';

interface PivotTableControlsProps {
    showComparison: boolean;
    setShowComparison: (show: boolean) => void;
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    showFilters: boolean;
    setShowFilters: (show: boolean) => void;
    selectedFilters: Array<{ name: string, caption: string }>;
    filterValues: Record<string, { values: Array<unknown> }>;
    onOpenFilter?: (field: {name: string, caption: string}) => void;
    onResetFilters?: () => void;
    showFilterButton?: boolean;
    numberFormat?: string;
    setNumberFormat?: (format: string) => void;
    numberFormatConfig?: Partial<NumberFormatConfig>;
    setNumberFormatConfig?: (config: Partial<NumberFormatConfig>) => void;
}

const PivotTableControls: React.FC<PivotTableControlsProps> = ({
    showComparison,
    setShowComparison,
    searchTerm,
    setSearchTerm,
    showFilters,
    setShowFilters,
    selectedFilters,
    filterValues,
    onOpenFilter,
    onResetFilters,
    showFilterButton = true,
    numberFormat = 'general',
    setNumberFormat,
    numberFormatConfig,
    setNumberFormatConfig
}) => {
    const [showFormatDialog, setShowFormatDialog] = useState(false);

    const resetAllFilters = () => {
        if (onResetFilters) {
            onResetFilters();
        }
    };

    // Check if any filters are applied
    const hasActiveFilters = Object.values(filterValues).some(filter => filter.values.length > 0);
    const activeFilterCount = Object.values(filterValues).reduce((count, filter) => count + filter.values.length, 0);

    const handleFormatApply = (formatKey: string, config: Partial<NumberFormatConfig>) => {
        if (setNumberFormat) {
            setNumberFormat(formatKey);
        }
        if (setNumberFormatConfig) {
            setNumberFormatConfig(config);
        }
    };

    const getFormatLabel = () => {
        if (!numberFormat || numberFormat === 'general') return 'General';
        
        // Use the config type if available for more accurate label
        if (numberFormatConfig && numberFormatConfig.type) {
            const type = numberFormatConfig.type;
            if (type === 'currency' && numberFormatConfig.currencyCode) {
                return `Currency (${numberFormatConfig.currencyCode})`;
            }
            if (type === 'accounting' && numberFormatConfig.currencyCode) {
                return `Accounting (${numberFormatConfig.currencyCode})`;
            }
            if (type === 'number') {
                return `Number (${numberFormatConfig.decimalPlaces || 2} dec)`;
            }
            if (type === 'percentage') {
                return `Percentage (${numberFormatConfig.decimalPlaces || 2} dec)`;
            }
            if (type === 'fraction' && numberFormatConfig.fractionType) {
                const fractionLabels: Record<string, string> = {
                    'up-to-1': '1 digit',
                    'up-to-2': '2 digits',
                    'up-to-3': '3 digits',
                    'halves': 'halves',
                    'quarters': 'quarters',
                    'eighths': 'eighths',
                    'sixteenths': 'sixteenths',
                    'tenths': 'tenths',
                    'hundredths': 'hundredths',
                };
                return `Fraction (${fractionLabels[numberFormatConfig.fractionType] || 'custom'})`;
            }
            return type.charAt(0).toUpperCase() + type.slice(1);
        }
        
        // Fallback to parsing the format string
        if (numberFormat.startsWith('currency-')) {
            const currency = numberFormat.split('-')[1]?.toUpperCase();
            return `Currency (${currency || 'USD'})`;
        }
        if (numberFormat.startsWith('number-')) {
            const decimals = numberFormat.split('-')[1];
            return `Number (${decimals} dec)`;
        }
        if (numberFormat.startsWith('fraction-')) {
            const fractionType = numberFormat.split('-')[1];
            return `Fraction (${fractionType})`;
        }
        return numberFormat.charAt(0).toUpperCase() + numberFormat.slice(1);
    };

    return (
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 shadow-sm">
            {/* Main controls row */}
            <div className="flex justify-between items-center px-6 py-5 max-md:px-5 max-md:py-4 max-md:flex-col max-md:gap-4">
                {/* Left side - Search and Filter */}
                <div className="flex items-center gap-4 max-md:w-full max-md:justify-between">
                    <div className="relative">
                        <Input
                            type="text"
                            placeholder="Search table data..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-72 max-md:w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-sm"
                        />
                        <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>

                {/* Right side - Format, Filters, and Comparison */}
                <div className="flex items-center gap-4 max-md:w-full max-md:justify-center">
                    {/* Number Format Button */}
                    {setNumberFormat && (
                        <button
                            onClick={() => setShowFormatDialog(true)}
                            className="flex cursor-pointer items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl border-2 border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 hover:shadow-md shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            <Hash className="w-4 h-4 text-gray-600" />
                            <span className="text-gray-700">
                                {/* {getFormatLabel()} */}
                                Formatting
                                </span>
                        </button>
                    )}

                    {showFilterButton && (
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`relative cursor-pointer flex items-center gap-3 px-5 py-3 text-sm font-semibold rounded-xl border-2 transition-all duration-300 shadow-sm ${hasActiveFilters
                                ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700 hover:shadow-md'
                                : 'text-gray-700 bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-md'
                                } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
                        >
                            <Filter className={`w-4 h-4 ${hasActiveFilters ? 'text-white' : 'text-gray-600'}`} />
                            <span>Filters</span>
                            {hasActiveFilters && (
                                <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                                    {activeFilterCount}
                                </div>
                            )}
                        </button>
                    )}
                    <button
                        onClick={() => setShowComparison(!showComparison)}
                        className={`flex cursor-pointer items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl border-2 transition-all duration-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 max-md:w-full max-md:justify-center ${showComparison
                            ? 'bg-green-600 text-white border-green-600 hover:bg-green-700 hover:shadow-md focus:ring-green-500'
                            : 'text-gray-700 bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-md focus:ring-blue-500'
                            }`}
                    >
                        <svg className={`w-4 h-4 ${showComparison ? 'text-white' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <span>{showComparison ? 'Hide Comparison' : 'Show Comparison'}</span>
                    </button>
                </div>
            </div>

            {/* Comparison Legend */}
            {showComparison && (
                <div className="px-6 pb-5 max-md:px-5 animate-in slide-in-from-top-2 fade-in duration-300">
                    <div className="bg-gradient-to-r from-white to-gray-50 px-6 py-4 rounded-xl border-2 border-gray-200 shadow-lg max-md:flex-wrap max-md:justify-center">
                        <div className="flex items-center gap-6 max-md:flex-wrap max-md:justify-center max-md:gap-4">
                            <div className="flex items-center gap-2">
                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                                <span className="font-semibold text-gray-800 text-sm">Comparison Legend:</span>
                            </div>
                            <div className="flex items-center gap-4 max-md:flex-wrap max-md:justify-center max-md:gap-3">
                                <div className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-green-100 text-green-800 border-2 border-green-200 shadow-sm">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <span>Increased</span>
                                </div>
                                <div className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-red-100 text-red-800 border-2 border-red-200 shadow-sm">
                                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                    <span>Decreased</span>
                                </div>
                                <div className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-gray-100 text-gray-800 border-2 border-gray-200 shadow-sm">
                                    <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                                    <span>No Change</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Filter Options */}
            {showFilterButton && showFilters && (
                <div className="px-6 pb-5 max-md:px-5 animate-in slide-in-from-top-2 fade-in duration-300">
                    <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl border-2 border-blue-200 shadow-lg p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <Filter className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Filter Options</h3>
                                    {selectedFilters.length > 0 && (
                                        <p className="text-sm text-gray-600">
                                            {selectedFilters.length} filter{selectedFilters.length !== 1 ? 's' : ''} available
                                        </p>
                                    )}
                                </div>
                            </div>
                            {hasActiveFilters && (
                                <button
                                    onClick={resetAllFilters}
                                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 border-2 border-red-200 hover:border-red-300 rounded-lg transition-all duration-200 shadow-sm"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    Reset All
                                </button>
                            )}
                        </div>

                        {selectedFilters.length > 0 && onOpenFilter ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {selectedFilters.map((field, index) => {
                                    const isActive = filterValues[field.name] && filterValues[field.name].values.length > 0;
                                    return (
                                        <button
                                            key={index}
                                            onClick={() => onOpenFilter(field)}
                                            className={`relative flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-300 text-left group shadow-sm ${isActive
                                                ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700 shadow-lg'
                                                : 'bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300 hover:shadow-md'
                                                }`}
                                        >
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${isActive ? 'bg-white/20' : 'bg-blue-100 group-hover:bg-blue-200'
                                                }`}>
                                                <Filter className={`w-4 h-4 ${isActive ? 'text-white' : 'text-blue-600'}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`font-semibold text-sm truncate ${isActive ? 'text-white' : 'text-gray-900'}`}>
                                                    {field.caption}
                                                </p>
                                                <p className={`text-xs truncate ${isActive ? 'text-blue-100' : 'text-gray-500'}`}>
                                                    Click to configure
                                                </p>
                                            </div>
                                            {isActive && (
                                                <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow-lg">
                                                    {filterValues[field.name].values.length}
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Filter className="w-10 h-10 text-gray-400" />
                                </div>
                                <h4 className="text-lg font-semibold text-gray-900 mb-2">No filters available</h4>
                                <p className="text-sm text-gray-500 max-w-sm mx-auto">
                                    Add filters from the dimension panel to see filter options here
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Global Format Dialog - Number tab only */}
            {setNumberFormat && (
                <FormatCellsDialog
                    isOpen={showFormatDialog}
                    onClose={() => setShowFormatDialog(false)}
                    currentFormat={numberFormat}
                    currentFormatConfig={numberFormatConfig}
                    onApply={handleFormatApply}
                    sampleValue={1234.56}
                    showOnlyNumberTab={true}
                />
            )}
        </div>
    );
};

export default PivotTableControls;
