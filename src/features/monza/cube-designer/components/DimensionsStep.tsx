import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useCubeDesign } from "@/hooks/monza/useCubeDesign";
import { DatabaseColumn } from "@/types/database";
import { CubeDefinition } from "@/types/monza/monza";
import { motion } from "framer-motion";
import { ArrowRight, BarChart3, Edit, Eye, Info, Plus, Trash } from "lucide-react";
import React from "react";


export interface DimensionsStepProps {
    cubeDefinition: CubeDefinition; 
    setCubeDefinition: React.Dispatch<React.SetStateAction<CubeDefinition>>; 
    sourceColumns: DatabaseColumn[]; 
    editingDimension: string | null; 
    setEditingDimension: React.Dispatch<React.SetStateAction<string | null>>;
    dimensionErrors?: {
        [dimensionId: string]: {
            name?: string;
            levels?: {
                [levelIndex: number]: {
                    name?: string;
                    column?: string;
                };
            };
        };
    };
}

export const DimensionsStep: React.FC<DimensionsStepProps> = ({
    cubeDefinition,
    setCubeDefinition,
    sourceColumns,
    editingDimension,
    setEditingDimension,
    dimensionErrors = {},
}) => {
    // hook powers all logic
    const {
        addDimension,
        updateDimension,
        deleteDimension,
        addLevelToDimension,
        updateLevel,
        deleteLevel,
        handleDropOnDimension,
        handleDragOver,
    } = useCubeDesign({
        cubeDefinition,
        setCubeDefinition,
        setEditingDimension,
    });


    // Column preview handler
    const openColumnPreview = (column: string, title: string) => {
        alert(`🔎 Preview: ${title}\nColumn: ${column}`);
    };

    return (
        <motion.div key="dimensions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-semibold text-gray-900">Dimensions & Hierarchies</h2>
                    {cubeDefinition.cubeName && (
                        <div className="mt-2">
                            <p className="text-sm text-gray-600">
                                {cubeDefinition.dimensions.length === 0 ? (
                                    <>
                                        📋 Building cube "<strong>{cubeDefinition.cubeName}</strong>" - Start by adding your first dimension
                                    </>
                                ) : (
                                    <>
                                        ✏️ Editing "<strong>{cubeDefinition.cubeName}</strong>" - {cubeDefinition.dimensions.length} dimension{cubeDefinition.dimensions.length !== 1 ? "s" : ""}{" "}
                                        configured
                                    </>
                                )}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">Table: {cubeDefinition.tableName}</p>
                        </div>
                    )}
                </div>
                <Button onClick={addDimension} className="flex items-center space-x-2 bg-teal-600 hover:bg-teal-700">
                    <Plus className="w-4 h-4" />
                    <span>Add Dimension</span>
                </Button>
            </div>

            <div className="space-y-6">
                {cubeDefinition.dimensions.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="mb-6">
                            <BarChart3 className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Dimensions Yet</h3>
                            <p className="text-gray-600 mb-4">Dimensions define how your data can be sliced and diced.</p>
                            <div className="max-w-md mx-auto text-sm text-gray-500 space-y-2">
                                <p>
                                    💡 <strong>String dimensions</strong>: Categories, names, regions (e.g., Product Category, Customer Name)
                                </p>
                                <p>
                                    💡 <strong>Numeric dimensions</strong>: Time periods, IDs, codes (e.g., Year, Month, Order ID)
                                </p>
                            </div>
                        </div>
                        <Button onClick={addDimension} className="bg-teal-600 hover:bg-teal-700 flex items-center space-x-2 mx-auto">
                            <Plus className="w-5 h-5" />
                            <span>Add Your First Dimension</span>
                        </Button>
                    </div>
                ) : (
                    cubeDefinition.dimensions.map((dimension, index) => (
                        <Card key={index} className="bg-white shadow-lg border-0 rounded-xl">
                            <CardHeader className="pb-4 bg-gradient-to-r from-green-50 to-teal-50 rounded-t-xl">
                                <div className="flex justify-between items-start pt-4 gap-2">
                                    <div className="flex-1">
                                        {editingDimension === dimension.id ? (
                                            <div className="space-y-3">
                                                <Input
                                                    value={dimension.name}
                                                    onChange={e => updateDimension(dimension.id, { name: e.target.value })}
                                                    placeholder="Dimension Name"
                                                    className="font-medium"
                                                />
                                                {dimensionErrors[dimension.id]?.name && (
                                                    <p className="text-xs text-red-600 flex items-center"> {dimensionErrors[dimension.id].name} </p>
                                                )}

                                                <Input value={dimension.allMemberName} onChange={e => updateDimension(dimension.id, { allMemberName: e.target.value })} placeholder="All Member Name" />
                                                <div>
                                                    <Label htmlFor={`dim-type-${dimension.id}`} className="text-sm font-medium text-gray-700">
                                                        Data Type
                                                    </Label>
                                                    <Select value={dimension.type} onValueChange={(value: "Numeric" | "String") => updateDimension(dimension.id, { type: value })}>
                                                        <SelectTrigger className="w-full mt-1">
                                                            <SelectValue placeholder="Select data type" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="String">String</SelectItem>
                                                            <SelectItem value="Numeric">Numeric</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        ) : (
                                            <div>
                                                <CardTitle className="text-xl">{dimension.name}</CardTitle>
                                                <CardDescription className="text-base mt-1">
                                                    All Member: {dimension.allMemberName} • Type: {dimension.type}
                                                </CardDescription>
                                                {dimensionErrors[dimension.id]?.name && (
                                                    <p className="text-xs text-red-600 mt-1 flex items-center"> {dimensionErrors[dimension.id].name} </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex space-x-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setEditingDimension(editingDimension === dimension.id ? null : dimension.id)}
                                            className="border-teal-300 text-teal-700 hover:bg-teal-50"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                // Get the first level's column for preview
                                                const firstLevel = dimension?.levels?.find(level => level.column);
                                                if (firstLevel && firstLevel.column) {
                                                    openColumnPreview(firstLevel.column, `Dimension Preview: ${dimension.name}`);
                                                } else {
                                                    alert("Please assign columns to dimension levels before previewing");
                                                }
                                            }}
                                            disabled={
                                                dimension?.levels?.length === 0 || dimension?.levels?.some(level => !level?.column)
                                            }
                                            className="border-blue-300 text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                                            title={dimension?.levels?.length === 0
                                                ? "Add levels to preview dimension"
                                                : dimension?.levels?.some(level => !level.column)
                                                    ? "Assign columns to all levels"
                                                    : "Preview dimension hierarchy"
                                            }
                                        >
                                            <Eye className="w-4 h-4" />
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => deleteDimension(dimension.id)} className="border-red-300 text-red-700 hover:bg-red-50">
                                            <Trash className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-6">
                                <div
                                    className="space-y-3 min-h-[100px] p-6 border-2 border-dashed border-teal-300 rounded-xl hover:border-teal-400 hover:bg-teal-50/30 transition-colors"
                                    onDragOver={handleDragOver}
                                    onDrop={e => handleDropOnDimension(e, dimension.id)}
                                >
                                    <div className="flex justify-between items-center">
                                        <h4 className="font-medium text-gray-900">Hierarchy Levels</h4>
                                        <Button variant="outline" size="sm" onClick={() => addLevelToDimension(dimension.id)}>
                                            <Plus className="w-4 h-4 mr-1" />
                                            Add Level
                                        </Button>
                                    </div>
                                    {dimension?.levels?.length === 0 && (
                                        <div className="text-center text-gray-500 py-4">
                                            <div className="text-sm font-medium">Drop Database Fields Here</div>
                                            <div className="text-xs mt-1">Drag fields from the left panel to create hierarchy levels</div>
                                        </div>
                                    )}
                                    {dimension?.levels?.map((level, index) => {
                                        const levelErrors = dimensionErrors[dimension.id]?.levels?.[index];
                                        const hasError = levelErrors && (levelErrors.name || levelErrors.column);

                                        return (
                                            <div key={index}>
                                                <motion.div
                                                    className={`flex items-center space-x-3 p-3 bg-gray-50 rounded-lg ${hasError ? 'border-2 border-red-300' : ''}`}
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                >
                                                    <div className="flex items-center text-sm text-gray-500">
                                                        {index + 1}
                                                        <ArrowRight className="w-3 h-3 ml-1" />
                                                    </div>
                                                    <Input value={level.name} onChange={e => updateLevel(dimension.id, index, { name: e.target.value })} placeholder="Level Name" className={`flex-1 ${levelErrors?.name ? 'border-red-300' : ''}`} />
                                                    <Select
                                                        value={level.column || ""}
                                                        onValueChange={(value: string) => {
                                                            updateLevel(dimension.id, index, { column: value });
                                                        }}
                                                    >
                                                        <SelectTrigger className={`w-48 ${levelErrors?.column ? 'border-red-300' : ''}`}>
                                                            <SelectValue placeholder="Select Column">
                                                                {level.column ? (
                                                                    <span className="flex items-center gap-2">
                                                                        <span className="font-medium text-gray-900">{level.column}</span>
                                                                        <span className="text-xs text-gray-500">({sourceColumns.find(col => col.name === level.column)?.type || "unknown"})</span>
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-gray-500">Select Column</span>
                                                                )}
                                                            </SelectValue>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {sourceColumns.length === 0 ? (
                                                                <SelectItem value="no-columns" disabled>
                                                                    No columns available - check ClickHouse connection
                                                                </SelectItem>
                                                            ) : (
                                                                sourceColumns.map(column => (
                                                                    <SelectItem key={column.name} value={column.name}>
                                                                        <div className="flex items-center justify-between w-full">
                                                                            <span className="font-medium">{column.name}</span>
                                                                            <span className="text-xs text-gray-500 ml-2">({column.type})</span>
                                                                        </div>
                                                                    </SelectItem>
                                                                ))
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                    <label className="flex items-center space-x-2 text-sm">
                                                        <input
                                                            type="checkbox"
                                                            checked={level.uniqueMembers}
                                                            onChange={e => updateLevel(dimension.id, index, { uniqueMembers: e.target.checked })}
                                                            className="rounded"
                                                        />
                                                        <span>Unique</span>
                                                        <div className="relative group">
                                                            <Info className="w-4 h-4 text-gray-600 cursor-pointer" />
                                                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-64 text-center z-10 pointer-events-none">
                                                                The "Unique" option ensures that each value in this field is distinct and not repeated. It's useful when you need to identify records individually.
                                                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-b-gray-900"></div>
                                                            </div>
                                                        </div>
                                                    </label>
                                                    <Button variant="outline" size="sm" onClick={() => deleteLevel(dimension.id, index)}>
                                                        <Trash className="w-4 h-4" />
                                                    </Button>
                                                </motion.div>
                                                {levelErrors && (
                                                    <div className="ml-12 mt-1 text-xs text-red-600 space-y-0.5">
                                                        {levelErrors.name && (
                                                            <p className="flex items-center"> {levelErrors.name} </p>
                                                        )}
                                                        {levelErrors.column && (
                                                            <p className="flex items-center"> {levelErrors.column} </p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </motion.div>
    );
};
