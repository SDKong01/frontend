"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Calendar, Clock, TrendingUp, BarChart3, Info, Plus, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { dateVariableService, DateVariable } from "@/services/monza/dateVariableService";

interface DateVariableSelectorProps {
  selectedVariables?: string[];
  onVariablesChange?: (variables: string[]) => void;
  maxSelections?: number;
  allowMultiple?: boolean;
  showPreview?: boolean;
  className?: string;
}

interface VariableComparison {
  primary: string;
  secondary: string;
  comparisonType: 'vs' | 'growth' | 'variance';
}

export function DateVariableSelector({
  selectedVariables = [],
  onVariablesChange,
  maxSelections = 5,
  allowMultiple = true,
  showPreview = true,
  className
}: DateVariableSelectorProps) {
  const [allVariables, setAllVariables] = useState<DateVariable[]>([]);
  const [filteredVariables, setFilteredVariables] = useState<DateVariable[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [previewVariable, setPreviewVariable] = useState<DateVariable | null>(null);
 
  useEffect(() => {
    loadVariables();
  }, []);

  useEffect(() => {
    filterVariables();
  }, [allVariables, searchTerm, selectedCategory]);

  const loadVariables = () => {
    const variables = dateVariableService.getAllVariables();
    setAllVariables(variables);
  };

  const filterVariables = () => {
    let filtered = allVariables;

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(variable =>
        variable.name.toLowerCase().includes(searchLower) ||
        variable.description.toLowerCase().includes(searchLower) ||
        variable.examples.some(example => example.toLowerCase().includes(searchLower))
      );
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(variable => variable.category === selectedCategory);
    }

    setFilteredVariables(filtered);
  };

  const handleVariableToggle = (variableId: string) => {
    if (!allowMultiple) {
      onVariablesChange?.([variableId]);
      setIsDialogOpen(false);
      return;
    }

    const isSelected = selectedVariables.includes(variableId);
    let newSelection: string[];

    if (isSelected) {
      newSelection = selectedVariables.filter(id => id !== variableId);
    } else {
      if (selectedVariables.length >= maxSelections) {
        return; // Don't add if max reached
      }
      newSelection = [...selectedVariables, variableId];
    }

    onVariablesChange?.(newSelection);
  };

  const handleRemoveVariable = (variableId: string) => {
    const newSelection = selectedVariables.filter(id => id !== variableId);
    onVariablesChange?.(newSelection);
  };

  const getVariableById = (id: string): DateVariable | undefined => {
    return allVariables.find(v => v.id === id);
  };

  const getCategoryIcon = (category: DateVariable['category']) => {
    switch (category) {
      case 'current':
        return <Calendar className="h-4 w-4" />;
      case 'prior':
        return <Clock className="h-4 w-4" />;
      case 'to_date':
        return <TrendingUp className="h-4 w-4" />;
      case 'range':
        return <BarChart3 className="h-4 w-4" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: DateVariable['category']) => {
    switch (category) {
      case 'current':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'prior':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'to_date':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'range':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDateRange = (value: string | { start: string; end: string }) => {
    if (typeof value === 'string') {
      return new Date(value).toLocaleDateString();
    }
    const start = new Date(value.start).toLocaleDateString();
    const end = new Date(value.end).toLocaleDateString();
    return `${start} - ${end}`;
  };

  const getCommonComparisons = () => [
    { primary: 'current_month', secondary: 'prior_month', comparisonType: 'vs' as const },
    { primary: 'current_quarter', secondary: 'prior_quarter', comparisonType: 'vs' as const },
    { primary: 'year_to_date', secondary: 'prior_year_to_date', comparisonType: 'vs' as const },
    { primary: 'month_to_date', secondary: 'prior_month_to_date', comparisonType: 'vs' as const },
    { primary: 'quarter_to_date', secondary: 'prior_quarter_to_date', comparisonType: 'vs' as const },
  ];

  const VariableCard = ({ variable, isSelected }: { variable: DateVariable; isSelected: boolean }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative"
    >
      <Card 
        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
          isSelected ? 'ring-2 ring-teal-500 bg-teal-50' : 'hover:bg-gray-50'
        }`}
        onClick={() => handleVariableToggle(variable.id)}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              {getCategoryIcon(variable.category)}
              <h3 className="font-medium text-sm">{variable.name}</h3>
            </div>
            {isSelected && (
              <Check className="h-4 w-4 text-teal-600" />
            )}
          </div>
          
          <p className="text-xs text-gray-600 mb-3 line-clamp-2">
            {variable.description}
          </p>
          
          <div className="space-y-2">
            <Badge 
              variant="outline" 
              className={`text-xs ${getCategoryColor(variable.category)}`}
            >
              {variable.category.replace('_', ' ')}
            </Badge>
            
            <div className="text-xs text-gray-500">
              <strong>Current Value:</strong><br />
              {formatDateRange(variable.value)}
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-2 right-2 h-6 w-6 p-0"
            onClick={(e) => {
              e.stopPropagation();
              setPreviewVariable(variable);
            }}
          >
            <Info className="h-3 w-3" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );

  const QuickComparisonCard = ({ comparison }: { comparison: VariableComparison }) => {
    const primaryVar = getVariableById(comparison.primary);
    const secondaryVar = getVariableById(comparison.secondary);
    
    if (!primaryVar || !secondaryVar) return null;

    const handleSelectComparison = () => {
      onVariablesChange?.([comparison.primary, comparison.secondary]);
      setIsDialogOpen(false);
    };

    return (
      <Card 
        className="cursor-pointer hover:shadow-md transition-all duration-200 hover:bg-gray-50"
        onClick={handleSelectComparison}
      >
        <CardContent className="p-4">
          <div className="text-center">
            <h3 className="font-medium text-sm mb-2">
              {primaryVar.name} vs {secondaryVar.name}
            </h3>
            <div className="text-xs text-gray-600 space-y-1">
              <div>{formatDateRange(primaryVar.value)}</div>
              <div className="text-gray-400">vs</div>
              <div>{formatDateRange(secondaryVar.value)}</div>
            </div>
            <Badge variant="outline" className="mt-2 text-xs">
              Period Comparison
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className={className}>
      {/* Selected Variables Display */}
      {selectedVariables.length > 0 && (
        <div className="mb-4">
          <Label className="text-sm font-medium mb-2 block">Selected Date Variables</Label>
          <div className="flex flex-wrap gap-2">
            {selectedVariables.map(variableId => {
              const variable = getVariableById(variableId);
              if (!variable) return null;
              
              return (
                <Badge 
                  key={variableId}
                  variant="secondary"
                  className="flex items-center gap-1 px-2 py-1"
                >
                  {getCategoryIcon(variable.category)}
                  <span className="text-xs">{variable.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 ml-1 hover:bg-red-100"
                    onClick={() => handleRemoveVariable(variableId)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              );
            })}
          </div>
          
          {showPreview && (
            <div className="mt-2 text-xs text-gray-600">
              {selectedVariables.map(variableId => {
                const variable = getVariableById(variableId);
                if (!variable) return null;
                return (
                  <div key={variableId}>
                    <strong>{variable.name}:</strong> {formatDateRange(variable.value)}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Add Variables Button */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            {selectedVariables.length === 0 ? 'Select Date Variables' : 'Add More Variables'}
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Select Date Variables</DialogTitle>
            <DialogDescription>
              Choose dynamic date variables for your report. These will automatically update based on the current date.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="variables" className="flex-1 overflow-hidden">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="variables">All Variables</TabsTrigger>
              <TabsTrigger value="comparisons">Quick Comparisons</TabsTrigger>
            </TabsList>

            <TabsContent value="variables" className="flex-1 overflow-hidden">
              {/* Search and Filter */}
              <div className="flex gap-4 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search variables..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="current">Current Periods</SelectItem>
                    <SelectItem value="prior">Prior Periods</SelectItem>
                    <SelectItem value="to_date">To-Date Periods</SelectItem>
                    <SelectItem value="range">Date Ranges</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Variables Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
                <AnimatePresence>
                  {filteredVariables.map(variable => (
                    <VariableCard
                      key={variable.id}
                      variable={variable}
                      isSelected={selectedVariables.includes(variable.id)}
                    />
                  ))}
                </AnimatePresence>
              </div>

              {filteredVariables.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No variables found matching your criteria</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="comparisons" className="flex-1 overflow-hidden">
              <div className="mb-4">
                <h3 className="font-medium mb-2">Common Period Comparisons</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Select pre-configured variable pairs for period-over-period analysis.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                {getCommonComparisons().map((comparison, index) => (
                  <QuickComparisonCard key={index} comparison={comparison} />
                ))}
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-between items-center pt-4 border-t">
            <div className="text-sm text-gray-600">
              {selectedVariables.length} of {maxSelections} variables selected
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Variable Preview Dialog */}
      <Dialog open={!!previewVariable} onOpenChange={() => setPreviewVariable(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {previewVariable && getCategoryIcon(previewVariable.category)}
              {previewVariable?.name}
            </DialogTitle>
            <DialogDescription>
              {previewVariable?.description}
            </DialogDescription>
          </DialogHeader>

          {previewVariable && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Current Value</Label>
                <div className="mt-1 p-3 bg-gray-50 rounded-md text-sm">
                  {formatDateRange(previewVariable.value)}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">SQL Expression</Label>
                <div className="mt-1 p-3 bg-gray-50 rounded-md text-sm font-mono">
                  {previewVariable.sqlExpression}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Use Cases</Label>
                <ul className="mt-1 space-y-1">
                  {previewVariable.examples.map((example, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                      <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                      {example}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => {
                    handleVariableToggle(previewVariable.id);
                    setPreviewVariable(null);
                  }}
                  className="flex-1"
                >
                  {selectedVariables.includes(previewVariable.id) ? 'Remove' : 'Add'} Variable
                </Button>
                <Button variant="outline" onClick={() => setPreviewVariable(null)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

