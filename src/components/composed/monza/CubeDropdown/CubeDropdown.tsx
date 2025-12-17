import React from 'react';
import { CubeMetadata } from '@/types/monza/dynamicXmlaService';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Package, RefreshCw } from 'lucide-react';

interface CubeDropdownProps {
    cubes: CubeMetadata[];
    selectedCube: string;
    showDropdown: boolean;
    onCubeSelect: (cubeName: string) => void;
    onToggleDropdown: () => void;
    onRefresh: () => void;
    isLoading: boolean;
}

const CubeDropdown: React.FC<CubeDropdownProps> = ({
    cubes,
    selectedCube,
    showDropdown,
    onCubeSelect,
    onToggleDropdown,
    onRefresh,
    isLoading
}) => {
    const CubeIcon = "/icons/cube.svg";
    return (
        <div className="flex items-center space-x-2">
            <div className="relative cube-dropdown-container">
                <button
                    onClick={onToggleDropdown}
                    className="flex items-center space-x-3 bg-green-100 text-green-800 rounded-lg px-4 py-2 text-sm font-medium border-0 focus:outline-none focus:ring-2 focus:ring-green-300 cursor-pointer hover:bg-green-200 transition-colors"
                >
                    <Image src={CubeIcon} alt="Cube Icon" className="w-4 h-4 text-green-600" width={16} height={16} />
                    <span className="text-sm font-medium">
                        {selectedCube || 'Select Cube'} {!isLoading && ' - Imported from OLAP server'}
                    </span>
                    <svg className={`w-4 h-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                {showDropdown && (
                    <div className="absolute top-full left-0 mt-1 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                        <div className="p-2">
                            {isLoading ? (
                                <div className="p-4 text-center text-gray-500 text-sm">
                                    Loading cubes...
                                </div>
                            ) : (
                                <>
                                    {
                                        cubes.length > 0 ? (
                                            cubes.map((cube, index) => (
                                                <div
                                                    key={index}
                                                    onClick={() => {
                                                        onCubeSelect(cube.name);
                                                    }}
                                                    className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${selectedCube === cube.name
                                                        ? 'bg-gray-100 border border-gray-200'
                                                        : 'hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <div className="flex-shrink-0">
                                                        {selectedCube === cube.name ? (
                                                            <svg className="w-5 h-5 text-gray-900" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                            </svg>
                                                        ) : (
                                                            <Package className="w-3 h-3 text-teal-600" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-medium text-gray-900 text-sm">
                                                            {cube.name}
                                                        </div>
                                                        <div className="text-xs text-gray-500 mt-1">
                                                            {cube.lastDataUpdate ? `Updated ${cube.lastDataUpdate.toLocaleDateString()}` : 'Imported from OLAP server on 8/28/2025'}
                                                        </div>
                                                        <div className="flex items-center space-x-2 mt-2">
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                                {cube.dimensions?.length || 0}D
                                                            </span>
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                                {cube.measures?.length || 0}M
                                                            </span>
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                                                {cube.calculatedMembers?.length || 0}CM
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-4 text-center text-gray-500 text-sm">
                                                No cubes available
                                            </div>
                                        )
                                    }
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
            <Button variant="outline" size="sm" onClick={onRefresh} className="bg-green-50 text-green-600 hover:bg-green-100 h-9 w-9 p-0 cursor-pointer">
                <RefreshCw className="w-3 h-3" />
            </Button>
        </div>
    );
};

export default CubeDropdown;
