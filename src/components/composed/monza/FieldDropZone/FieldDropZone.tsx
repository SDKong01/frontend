import React from 'react';
import { FieldInfo } from '@/types/monza/dynamicXmlaService';
import { FilterValues } from '@/types/monza/utils';
import clsx from 'clsx';
import Image from 'next/image';
import { Label } from '@/components/ui/label';

interface FieldDropZoneProps {
    title: string;
    icon: React.ReactNode;
    fields: FieldInfo[];
    fieldType: 'filters' | 'values' | 'rows' | 'columns';
    placeholder: string;
    draggedFieldType: string | null;
    draggedFieldIndex: number | null;
    draggedFieldSource: string | null;
    dragOverIndex: number | null;
    dragOverArea: string | null;
    onDragOver: (e: React.DragEvent<HTMLDivElement>, targetArea: string, targetIndex?: number) => void;
    onDrop: (e: React.DragEvent<HTMLDivElement>, targetArea: string, targetIndex?: number) => void;
    onDragStart: (e: React.DragEvent<HTMLDivElement>, field: FieldInfo, sourceArea?: string, sourceIndex?: number) => void;
    onDragEnd: () => void;
    onRemoveField: (fieldName: string, area: string) => void;
    onOrderField: (field: FieldInfo, currentIndex: number, fieldType: string) => void;
    canDropField: (fieldType: string, targetArea: string, fieldData: FieldInfo | null, sourceArea?: string) => boolean;
    filterValues?: FilterValues;
    onOpenFilter?: (field: FieldInfo) => void;
}

const FieldDropZone: React.FC<FieldDropZoneProps> = ({
    title,
    fields,
    fieldType,
    placeholder,
    draggedFieldType,
    draggedFieldIndex,
    draggedFieldSource,
    dragOverIndex,
    dragOverArea,
    onDragOver,
    onDrop,
    onDragStart,
    onDragEnd,
    onRemoveField,
    onOrderField,
    canDropField,
    filterValues,
    onOpenFilter
}) => {
    const CubeIcon = "/icons/cube.svg";
    const getFieldIcon = (field: FieldInfo) => {
        if (field.type === 'measure') {
            return (
                <div className={clsx('w-5 h-5 bg-green-100 rounded-lg flex items-center justify-center')}>
                    <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                </div>
            );
        }

        if (field.type === 'member') {
            return (
                <div className={clsx('w-5 h-5 bg-purple-100 rounded-lg flex items-center justify-center')}>
                    <svg className="w-3 h-3 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                </div>
            );
        }

        return (
            <div className={clsx('w-5 h-5 bg-blue-100 rounded-lg flex items-center justify-center')}>
                <Image src={CubeIcon} alt="Cube Icon" className="w-4 h-4 text-blue-600" width={16} height={16} />
            </div>
        );
    };

    const handleOrderClick = (field: FieldInfo, currentIndex: number) => {
        onOrderField(field, currentIndex, fieldType);
    };

    // Check if this field section is currently being dragged over
    const isDragOver = dragOverArea === fieldType;
    const canDrop = draggedFieldType && canDropField(draggedFieldType, fieldType, null);
    
    // Get field type requirements for this section
    const getAllowedFieldTypes = () => {
        switch (fieldType) {
            case 'filters':
            case 'rows':
            case 'columns':
                return ['dimension'];
            case 'values':
                return ['measure', 'member'];
            default:
                return ['dimension', 'measure', 'member'];
        }
    };

    const allowedFieldTypes = getAllowedFieldTypes();
    const isCompatibleField = draggedFieldType ? allowedFieldTypes.includes(draggedFieldType) : false;
    const isIncompatibleField = draggedFieldType ? !allowedFieldTypes.includes(draggedFieldType) : false;
    const getRequirementLabel = () => {
        if (fieldType === 'values') {
            return 'Measures or members';
        }
        if (fieldType === 'filters' || fieldType === 'rows' || fieldType === 'columns') {
            return 'Dimensions';
        }
        return 'Any field type';
    };

    return (
        <div className="space-y-3">
            {/* Label outside the section */}
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">{title}</Label>
                </div>
                {draggedFieldType && (
                    <div className={clsx(
                        'px-3 py-1 rounded-full text-xs font-medium',
                        {
                            'bg-green-100 text-green-800 border border-green-200': isCompatibleField,
                            'bg-red-100 text-red-800 border border-red-200': isIncompatibleField,
                            'bg-gray-100 text-gray-600 border border-gray-200': !isCompatibleField && !isIncompatibleField
                        }
                    )}>
                        {getRequirementLabel()}
                    </div>
                )}
            </div>
            
            {/* Drop zone content */}
            <div
                className={clsx(
                    'field-drop-zone field-section border-2 border-dashed border-gray-200 rounded-xl p-6 bg-gray-50 hover:bg-gray-50 transition-all duration-300 ease-in-out min-h-[80px] relative',
                    {
                        // When dragging over with compatible field
                        'drag-over min-h-48 shadow-2xl border-green-500 bg-gradient-to-br from-green-50 to-green-100 ring-4 ring-green-300 ring-opacity-60 border-4': isDragOver && canDrop,
                        // When dragging over with incompatible field
                        'drag-over min-h-48 shadow-2xl border-red-500 bg-gradient-to-br from-red-50 to-red-100 ring-4 ring-red-300 ring-opacity-60 border-4': isDragOver && isIncompatibleField,
                        // When dragging compatible field (not over this zone)
                        'border-green-300 bg-green-50 ring-2 ring-green-200': draggedFieldType && isCompatibleField && !isDragOver,
                        // When dragging incompatible field (not over this zone)
                        'border-red-300 bg-red-50 ring-2 ring-red-200': draggedFieldType && isIncompatibleField && !isDragOver,
                        // Cursor states
                        'cursor-copy': canDrop,
                        'cursor-not-allowed': isIncompatibleField,
                        'cursor-default': !canDrop && !isIncompatibleField
                    },
                )}
                onDragOver={(e) => onDragOver(e, fieldType)}
                onDrop={(e) => onDrop(e, fieldType)}
            >
                {/* Drag overlay for compatible fields */}
                {isDragOver && canDrop && (
                    <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-green-100 bg-opacity-95 backdrop-blur-md rounded-xl flex items-center justify-center z-10 animate-in fade-in-0 zoom-in-95 duration-300 border-2 border-green-300 shadow-2xl">
                        <div className="text-center px-6">
                            <h3 className="text-3xl font-black text-green-800 mb-3 drop-shadow-sm">Drop to Add</h3>
                            <p className="text-green-700 text-lg font-semibold mb-2">Release to add the field here</p>
                        </div>
                    </div>
                )}
                
                {/* Drag overlay for incompatible fields */}
                {isDragOver && isIncompatibleField && (
                    <div className="absolute inset-0 bg-gradient-to-br from-red-50 to-red-100 bg-opacity-95 backdrop-blur-md rounded-xl flex items-center justify-center z-10 animate-in fade-in-0 zoom-in-95 duration-300 border-2 border-red-300 shadow-2xl">
                        <div className="text-center px-6">
                            <h3 className="text-3xl font-black text-red-800 mb-3 drop-shadow-sm">Cannot Drop Here</h3>
                            <p className="text-red-700 text-lg font-semibold mb-2">
                                This section only accepts {getRequirementLabel()}
                            </p>
                        </div>
                    </div>
                )}
                <div className={clsx(
                    'field-content flex gap-3',
                    {
                        'flex-col': fieldType === 'rows' || fieldType === 'columns',
                        'flex-wrap': fieldType !== 'rows' && fieldType !== 'columns'
                    }
                )}>
                {fields.length > 0 ? (
                    fields.map((field, index) => (
                        <div
                            key={index}
                            className={clsx(
                                'field-item draggable-field group flex items-center space-x-3 transition-all duration-200 cursor-grab',
                                {
                                    // Base styling for different field types
                                    'bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 hover:bg-blue-100': fieldType === 'filters' || fieldType === 'values',
                                    'bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 hover:bg-blue-100 w-full': fieldType === 'rows' || fieldType === 'columns',
                                    'bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 hover:bg-gray-100': !['filters', 'values', 'rows', 'columns'].includes(fieldType),
                                    
                                    // Drag states
                                    'dragging opacity-50': draggedFieldIndex === index && draggedFieldSource === fieldType,
                                    'ring-2 ring-blue-300': dragOverIndex === index && dragOverArea === fieldType,
                                    
                                    // Drag over effects
                                    'ring-1 ring-green-300 bg-green-50': isDragOver && canDrop && (fieldType === 'rows' || fieldType === 'columns'),
                                    'scale-105': isDragOver && canDrop && fieldType !== 'rows' && fieldType !== 'columns'
                                }
                            )}
                            draggable={true}
                            onDragStart={(e) => onDragStart(e, field, fieldType, index)}
                            onDragEnd={onDragEnd}
                            onDragOver={(e) => onDragOver(e, fieldType, index)}
                            onDrop={(e) => onDrop(e, fieldType, index)}
                            title={`Drag to move ${field.caption} to another section or reorder within this section`}
                        >
                            {/* Order Icon - Only for rows and columns */}
                            {(fieldType === 'rows' || fieldType === 'columns') && (
                                <button
                                    className="drag-handle p-1 hover:bg-blue-200 rounded transition-colors cursor-pointer"
                                    onClick={() => handleOrderClick(field, index)}
                                    title="Move field up/down"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-500"><path d="m21 16-4 4-4-4"></path><path d="M17 20V4"></path><path d="m3 8 4-4 4 4"></path><path d="M7 4v16"></path></svg>
                                </button>
                            )}

                            {/* Field Icon */}
                            {getFieldIcon(field)}

                            {/* Field Name with click handler for filters */}
                            <div 
                                className={clsx(
                                    "flex-1 flex flex-col gap-1",
                                    {
                                        "cursor-pointer": fieldType === 'filters' && onOpenFilter
                                    }
                                )}
                                onClick={() => {
                                    if (fieldType === 'filters' && onOpenFilter) {
                                        onOpenFilter(field);
                                    }
                                }}
                            >
                                <span className="font-semibold text-gray-900">{field.caption}</span>
                                {/* Show filter values count if in filters area */}
                                {fieldType === 'filters' && filterValues && filterValues[field.name]?.values?.length > 0 && (
                                    <span className="text-xs text-blue-600">
                                        {filterValues[field.name].values.length} value{filterValues[field.name].values.length !== 1 ? 's' : ''} selected
                                    </span>
                                )}
                            </div>

                            {/* Remove Button */}
                            <button
                                className="opacity-0 cursor-pointer group-hover:opacity-100 text-gray-400 hover:text-red-500 p-1 rounded hover:bg-red-100 transition-all"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onRemoveField(field.name, fieldType);
                                }}
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                        ))
                ) : (
                    <div className="flex flex-col items-center justify-center">
                        <p className="text-gray-500 text-sm italic">{placeholder}</p>
                    </div>
                )}
                </div>
            </div>
        </div>
    );
};

export default FieldDropZone;
