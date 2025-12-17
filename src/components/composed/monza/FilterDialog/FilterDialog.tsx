import React, { useState, useEffect } from 'react';
import { X, Search, ChevronRight } from 'lucide-react';
import { HierarchicalValue, FilterValue } from '@/types/monza';

interface FilterDialogProps {
    isOpen: boolean;
    onClose: () => void;
    dimensionName: string;
    availableValues: FilterValue[];
    selectedValues: HierarchicalValue[];
    onApply: (selectedValues: HierarchicalValue[]) => void;
    onLoadValues: (dimensionName: string, parentMember?: string) => Promise<FilterValue[]>;
    cubeInfo?: {
        dimensionLevels: Array<{ name: string; levels: Array<{ name: string }> }>;
    };
}

const FilterDialog: React.FC<FilterDialogProps> = ({
    isOpen,
    onClose,
    dimensionName,
    availableValues,
    selectedValues,
    onApply,
    onLoadValues,
    cubeInfo
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [localSelectedValues, setLocalSelectedValues] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectAll, setSelectAll] = useState(false);
    const [drillDownPath, setDrillDownPath] = useState<string[]>([]);
    const [currentLevelValues, setCurrentLevelValues] = useState<FilterValue[]>(availableValues);

    // Get maximum level for current dimension
    const getMaxLevel = (): number => {
        if (!cubeInfo?.dimensionLevels) return 10; // Default fallback
        
        const dimension = cubeInfo.dimensionLevels.find(dim => dim.name === dimensionName);
        return dimension?.levels?.length || 10;
    };

    // Helper function to convert hierarchical structure to string array
    const convertHierarchyToStrings = (nodes: HierarchicalValue[], prefix: string = ''): string[] => {
        let paths: string[] = [];

        nodes.forEach(node => {
            const currentPath = prefix ? `${prefix}->${node.key}` : (node.key || '');

            // Add current node path
            paths.push(currentPath);

            // Recurse for children if any
            if (node.children && node.children.length > 0) {
                paths = paths.concat(convertHierarchyToStrings(node.children, currentPath));
            }
        });

        return paths;
    };

    // Reset drill-down path and load values when dimension changes
    useEffect(() => {
        if (isOpen) {
            setDrillDownPath([]);
            setSearchTerm(''); // Reset search term
            setCurrentLevelValues(availableValues);
            // Always load values when dialog opens or dimension changes
            loadValues();
        }

    }, [isOpen, dimensionName]);

    // Initialize localSelectedValues from selectedValues
    useEffect(() => {
        if (isOpen) {
            const stringValues = convertHierarchyToStrings(selectedValues);
            const mergedUnique = [...new Set([...stringValues, ...localSelectedValues])];
            setLocalSelectedValues(mergedUnique);   
        }

    }, [isOpen, selectedValues]);


    // Helper function to check if a parent should be selected based on its children
    const shouldParentBeSelected = (parentPath: string): boolean => {
        return localSelectedValues.some(selected => 
            selected.startsWith(parentPath + '->') && selected !== parentPath
        );
    };

    // Helper function to get all parent paths for a given selection
    const getParentPaths = (selection: string): string[] => {
        const parts = selection.split('->');
        const parents: string[] = [];
        for (let i = 1; i < parts.length; i++) {
            parents.push(parts.slice(0, i).join('->'));
        }
        return parents;
    };

    const loadValues = async (parentMember?: string) => {
        setIsLoading(true);
        try {
            const values = await onLoadValues(dimensionName, parentMember);
            setCurrentLevelValues(values);
        } catch (error) {
            console.error('Error loading values:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDrillDown = async (member: FilterValue) => {
        const newPath = [...drillDownPath, member.key];

        setDrillDownPath(newPath);
        // Pass the full path as parent member for proper hierarchy
        await loadValues(member.value.join('->'));
    };

    const handleDrillUp = async (level: number) => {
        const newPath = drillDownPath.slice(0, level);

        setDrillDownPath(newPath);
        const parentMember = level === 0 ? undefined : newPath.join('->');
        await loadValues(parentMember);
    };

    const filteredAvailableValues = currentLevelValues.filter(item =>
        item.key.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Update selectAll state based on current selections
    useEffect(() => {
        if (filteredAvailableValues.length > 0) {
            const allCurrentValues = filteredAvailableValues.map(item => item.value.join('->'));
            const allSelected = allCurrentValues.every(value => localSelectedValues.includes(value));
            setSelectAll(allSelected);
        } else {
            setSelectAll(false);
        }
    }, [localSelectedValues, filteredAvailableValues]);

    const handleToggleValue = (item: FilterValue) => {
        const value = item.value.join('->');
        const isSelected = localSelectedValues.includes(value);
        

        
        if (isSelected) {
            // Remove the item and all its children
            const newSelectedValues = localSelectedValues.filter(selected => 
                !selected.startsWith(value + '->') && selected !== value
            );
            
            // Also remove parent selections that no longer have children
            const finalValues = newSelectedValues.filter(selected => {
                const parentPaths = getParentPaths(selected);
                return !parentPaths.some(parentPath => 
                    !shouldParentBeSelected(parentPath) && 
                    localSelectedValues.some(other => other.startsWith(parentPath + '->'))
                );
            });
            

            setLocalSelectedValues(finalValues);
        } else {
            // Add the item
            const newSelectedValues = [...localSelectedValues, value];
            
            // Add parent selections if they have children
            const parentPaths = getParentPaths(value);
            const parentsToAdd = parentPaths.filter(parentPath => 
                !localSelectedValues.includes(parentPath) && shouldParentBeSelected(parentPath)
            );
            
            setLocalSelectedValues([...newSelectedValues, ...parentsToAdd]);
        }
    };

    const handleSelectAll = () => {

        if (selectAll) {
            // Unselect all current filtered values
            const currentValues = filteredAvailableValues.map(item => item.value.join('->'));

            setLocalSelectedValues(localSelectedValues.filter(selected => !currentValues.includes(selected)));
        } else {
            // Select all current filtered values
            const currentValues = filteredAvailableValues.map(item => item.value.join('->'));
            const newSelections = [...new Set([...localSelectedValues, ...currentValues])];

            setLocalSelectedValues(newSelections);
        }
    };

    const handleRemoveValue = (value: string) => {
        setLocalSelectedValues(localSelectedValues.filter(selected => selected !== value));
    };

    const handleClearAll = () => {
        setLocalSelectedValues([]);
    };
    // Convert string array to hierarchical structure
    const convertToStringHierarchy = (paths: string[]): HierarchicalValue[] => {
        const result: HierarchicalValue[] = [];

        paths.forEach(path => {
            const parts = path.split('->');

            // Find or create the root node
            let rootNode = result.find(node => node.key === parts[0]);
            if (!rootNode) {
                rootNode = { key: parts[0], children: [] };
                result.push(rootNode);
            }

            // Build the hierarchy for this path
            let currentLevel = rootNode.children || [];

            for (let i = 1; i < parts.length; i++) {
                const part = parts[i];
                let existingNode = currentLevel.find(node => node.key === part);

                if (!existingNode) {
                    existingNode = { key: part, children: [] };
                    currentLevel.push(existingNode);
                }

                // Move to the next level
                currentLevel = existingNode.children || [];
            }
        });

        return result;
    };

    const handleApply = () => {
        const hierarchicalValues = convertToStringHierarchy(localSelectedValues);

        onApply(hierarchicalValues);
        onClose();
    };

    const handleCancel = () => {
        const stringValues = convertHierarchyToStrings(selectedValues);
        setLocalSelectedValues(stringValues);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] max-h-[800px] flex flex-col overflow-hidden border border-gray-200">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-900">Filter: {dimensionName}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Search Bar and Drill-down Breadcrumb */}
                <div className="p-6 border-b border-gray-100 space-y-4 flex-shrink-0 bg-white">
                    {/* Drill-down Breadcrumb */}
                    {drillDownPath.length > 0 && (
                        <div className="flex items-center space-x-2 text-sm overflow-x-auto bg-gray-50 p-3 rounded-lg">
                            <button
                                onClick={() => handleDrillUp(0)}
                                className="text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                            >
                                {dimensionName}
                            </button>
                            {drillDownPath.map((path, index) => (
                                <React.Fragment key={index}>
                                    <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                    <button
                                        onClick={() => handleDrillUp(index + 1)}
                                        className="text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                                    >
                                        {path}
                                    </button>
                                </React.Fragment>
                            ))}
                        </div>
                    )}

                    {/* Search Bar */}
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search items..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-gray-50 focus:bg-white"
                        />
                        <Search className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex min-h-0 bg-gray-50">
                    {/* Left Panel - Available Items */}
                    <div className="flex-1 p-6 border-r border-gray-100 flex flex-col min-h-0 bg-white">
                        <div className="flex items-center space-x-2 mb-4">
                            <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-3 h-3 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900">Available Items</h3>
                        </div>

                        <div className="flex-1 overflow-y-auto border border-gray-200 rounded-xl min-h-0 bg-white shadow-sm">
                            {isLoading ? (
                                <div className="p-8 text-center text-gray-500">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-3"></div>
                                    <p className="text-sm font-medium">Loading values...</p>
                                </div>
                            ) : filteredAvailableValues.length > 0 ? (
                                <div className="p-4">
                                    {/* Select All checkbox */}
                                    <label className="flex items-center p-3 hover:bg-gray-50 rounded-lg cursor-pointer sticky top-0 bg-white z-10 border-b border-gray-100">
                                        <input
                                            type="checkbox"
                                            checked={selectAll}
                                            onChange={handleSelectAll}
                                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-3 w-4 h-4"
                                        />
                                        <span className="text-sm font-semibold text-gray-900">(Select All)</span>
                                    </label>

                                    {/* Individual items with checkboxes */}
                                    <div className="space-y-1 mt-2">
                                        {filteredAvailableValues.map((item, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center p-3 hover:bg-blue-50 rounded-lg group transition-colors"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={localSelectedValues.includes(item.value.join('->')) || 
                                                            shouldParentBeSelected(item.value.join('->'))}
                                                    onChange={() => handleToggleValue(item)}
                                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-3 flex-shrink-0 w-4 h-4"
                                                />
                                                <span className="text-sm text-gray-900 flex-1 truncate pr-2 font-medium" title={item.key}>
                                                    {item.key}
                                                </span>
                                                {drillDownPath.length < getMaxLevel() - 1 && (
                                                    <button
                                                        onClick={() => handleDrillDown(item)}
                                                        className="p-2 hover:bg-blue-100 rounded-lg transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"
                                                        title={`Drill down to ${item.key}`}
                                                    >
                                                        <ChevronRight className="w-4 h-4 text-blue-500" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="p-8 text-center text-gray-500">
                                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <p className="text-sm font-medium">No items available</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Panel - Selections */}
                    <div className="flex-1 p-6 flex flex-col min-h-0 bg-white">
                        <div className="flex items-center justify-between mb-4 flex-shrink-0">
                            <div className="flex items-center space-x-2">
                                <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                                    <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Selections</h3>
                            </div>
                            <button
                                onClick={handleClearAll}
                                disabled={localSelectedValues.length === 0}
                                className="text-gray-400 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
                            >
                                Clear
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto border border-gray-200 rounded-xl min-h-0 bg-white shadow-sm">
                            <div className="p-4">
                                {localSelectedValues.length === 0 ? (
                                    <div className="text-center text-gray-500 py-8">
                                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                                            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                        <p className="text-sm font-medium">No selections</p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {localSelectedValues.map((value, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg group hover:bg-blue-100 transition-colors"
                                            >
                                                <span className="text-sm text-blue-900 flex-1 truncate pr-2 font-medium" title={value}>
                                                    {value}
                                                </span>
                                                <button
                                                    onClick={() => handleRemoveValue(value)}
                                                    className="text-blue-400 hover:text-red-600 transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100"
                                                    title="Remove selection"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer with action buttons */}
                <div className="p-6 border-t border-gray-100 flex-shrink-0 bg-gray-50">
                    <div className="flex items-center justify-end space-x-3">
                        <button
                            onClick={handleCancel}
                            className="px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-colors text-sm font-medium shadow-sm"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleApply}
                            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm hover:shadow-md"
                        >
                            Apply
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FilterDialog;
