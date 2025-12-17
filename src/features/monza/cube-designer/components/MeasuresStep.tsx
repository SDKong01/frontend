import React from "react";
import { motion } from "framer-motion";
import { Plus, Trash } from "lucide-react";
import { isNumericType, useCubeDesign } from "@/hooks/monza/useCubeDesign";
import { CubeDefinition } from "@/types/monza/monza";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { DatabaseColumn } from "@/types/database";

interface MeasuresStepProps {
  cubeDefinition: CubeDefinition;
  setCubeDefinition: React.Dispatch<React.SetStateAction<CubeDefinition>>;
  sourceColumns: DatabaseColumn[];
  setEditingMeasure?: React.Dispatch<React.SetStateAction<string | null>>;
  measureErrors?: {
    [measureId: string]: {
      name?: string;
      column?: string;
    };
  };
}

export const MeasuresStep: React.FC<MeasuresStepProps> = ({
  cubeDefinition,
  setCubeDefinition,
  sourceColumns,
  setEditingMeasure,
  measureErrors = {}
}) => {

  const aggregatorOptions = ["sum", "avg", "count", "min", "max", "distinct-count"];
  const formatStringOptions = ["#,###.00", "%%%.00", "#,###", "$#,###.00", "0.00%"];

  const {
    addMeasure,
    updateMeasure,
    deleteMeasure,
    handleDragOver,
    handleDropOnMeasure,
  } = useCubeDesign({ cubeDefinition, setCubeDefinition, setEditingMeasure });


  return (
    <motion.div key="measures" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-gray-900">Measures</h2>
        <Button onClick={addMeasure} className="flex items-center space-x-2 bg-teal-600 hover:bg-teal-700">
          <Plus className="w-4 h-4" />
          <span>Add Measure</span>
        </Button>
      </div>

      <div
        className="space-y-6 min-h-[200px] p-6 border-2 border-dashed border-teal-300 rounded-xl hover:border-teal-400 hover:bg-teal-50/30 transition-colors"
        onDragOver={handleDragOver}
        onDrop={handleDropOnMeasure}
      >
        {cubeDefinition.measures.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            <div className="text-sm font-medium">Drop Database Fields Here</div>
            <div className="text-xs mt-1">Drag numeric fields from the left panel to create measures</div>
            {sourceColumns.length === 0 && (
              <div className="text-xs mt-2 text-orange-600 bg-orange-50 px-3 py-2 rounded border">
                ⚠️ No fields available. Please connect to database and select a table first.
              </div>
            )}
          </div>
        )}
        {cubeDefinition?.measures?.map((measure, index) => {
          const measureError = measureErrors[measure?.id];
          const hasError = measureError && (measureError.name || measureError.column);

          return (
            <div key={index}>
              <Card className={`bg-white shadow-lg border-0 rounded-xl ${hasError ? 'border-2 border-red-300' : ''}`}>
                <CardContent className="">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    <div>
                      <Label htmlFor={`measure-name-${measure?.id}`}>Measure Name</Label>
                      <Input
                        id={`measure-name-${measure?.id}`}
                        value={measure?.name}
                        onChange={e => updateMeasure(measure?.id, { name: e.target.value })}
                        placeholder="e.g., Sales Revenue"
                        className={measureError?.name ? 'border-red-300' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`measure-column-${measure?.id}`}>Source Column</Label>
                      <Select value={measure?.column} onValueChange={(value: string) => updateMeasure(measure?.id, { column: value })}>
                        <SelectTrigger className={measureError?.column ? 'border-red-300' : ''}>
                          <SelectValue placeholder="Select Column" />
                        </SelectTrigger>
                        <SelectContent>
                          {sourceColumns?.length === 0 ? (
                            <SelectItem value="no-columns" disabled>
                              No columns available - connect to database first
                            </SelectItem>
                          ) : (
                            <>
                              {/* Numeric columns first */}
                              {sourceColumns
                                .filter(c => isNumericType(c.type))
                                .map(column => (
                                  <SelectItem key={column?.name} value={column?.name}>
                                    🔢 {column?.name} ({column?.type})
                                  </SelectItem>
                                ))}

                              {/* Separator if both types exist */}
                              {sourceColumns.some(c => isNumericType(c.type)) && sourceColumns.some(c => !isNumericType(c.type)) && (
                                <SelectItem value="column-separator" disabled>
                                  ── Other columns ──
                                </SelectItem>
                              )}

                              {/* All other columns */}
                              {sourceColumns
                                .filter(c => !isNumericType(c.type))
                                .map(column => (
                                  <SelectItem key={column.name} value={column.name}>
                                    📝 {column.name} ({column.type})
                                  </SelectItem>
                                ))}
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor={`measure-aggregator-${measure.id}`}>Aggregator</Label>
                      <Select value={measure.aggregator} onValueChange={(value: string) => updateMeasure(measure.id, { aggregator: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {aggregatorOptions.map(agg => (
                            <SelectItem key={agg} value={agg}>
                              {agg.toUpperCase()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor={`measure-format-${measure.id}`}>Format String</Label>
                      <Select value={measure.formatString} onValueChange={(value: string) => updateMeasure(measure.id, { formatString: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {formatStringOptions.map(format => (
                            <SelectItem key={format} value={format}>
                              {format}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button variant="outline" onClick={() => deleteMeasure(measure.id)}>
                      <Trash className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
              {measureError && (
                <div className="mt-2 text-xs text-red-600 space-y-0.5 ml-2">
                  <p className="flex items-center">
                    {measureError.name && measureError.column
                      ? `${measureError.name}, ${measureError.column}`
                      : measureError.name || measureError.column}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
