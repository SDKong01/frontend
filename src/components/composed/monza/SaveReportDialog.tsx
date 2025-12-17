"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Save, Plus, X, TrendingUp } from "lucide-react";
// import { DateVariableSelector } from "./DateVariableSelector";
import { reportCatalogService, CreateReportRequest, SavedReport } from "@/services/monza/reportCatalogService";
import { dateVariableService } from "@/services/monza/dateVariableService";
import RoleSelector from "@/components/ui/RoleSelector";
import { toast } from "@/hooks/use-toast";

interface SaveReportDialogProps {
  reportConfig: {
    selectedRows: any[];
    selectedColumns: any[];
    selectedValues: any[];
    selectedFilters: any[];
    filterValues?: Record<string, any>;
  };
  cubeId: string;
  cubeName: string;
  dataSource?: string;
  existingReport?: SavedReport | null; // Pass existing report for updates
  onSave?: (reportId: string) => void;
  trigger?: React.ReactNode;
  reportName?: string;
  onReportNameChange?: (name: string) => void;
}

interface ReportComparison {
  primary: string;
  secondary: string;
  type: 'vs' | 'growth' | 'variance';
}

export function SaveReportDialog({
  reportConfig,
  cubeId,
  cubeName,
  dataSource = "Unknown",
  existingReport,
  onSave,
  trigger,
  reportName,
  onReportNameChange
}: SaveReportDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; role?: string }>({
    name: "",
    role: "",
  });

  // Track the current report (for switching to edit mode after creation)
  const [currentReport, setCurrentReport] = useState<SavedReport | null>(existingReport || null);

  // Form state - Initialize with existing report data if available
  const [name, setName] = useState(reportName || "");
  const [description, setDescription] = useState(existingReport?.description || "");
  const [category, setCategory] = useState(existingReport?.category || "Sales");
  const [tags, setTags] = useState<string[]>(existingReport?.tags || []);
  const [tagInput, setTagInput] = useState("");
  const [dateVariables, setDateVariables] = useState<string[]>(existingReport?.reportConfig?.dateVariables || []);
  const [comparisons, setComparisons] = useState<ReportComparison[]>(existingReport?.reportConfig?.comparisons || []);
  const [role, setRole] = useState(existingReport?.role || "Monza Admin");

  const categories = ["Sales", "Finance", "Marketing", "Operations", "HR", "Analytics"];

  // Update form state when existingReport changes
  useEffect(() => {
    setCurrentReport(existingReport || null);
    if (existingReport) {
      setName(reportName || "");
      setDescription(existingReport.description);
      setCategory(existingReport.category);
      setTags(existingReport.tags);
      setDateVariables(existingReport.reportConfig?.dateVariables || []);
      setComparisons(existingReport.reportConfig?.comparisons || []);
      setRole(existingReport.role);
    } else {
      // Reset form for new report
      setName(reportName || "");
      setDescription("");
      setCategory("Sales");
      setTags([]);
      setDateVariables([]);
      setComparisons([]);
      setRole("Monza Admin");
    }
  }, [existingReport, reportName]);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setErrors({ ...errors, name: "Report name is required" });
      toast({
        title: "Missing Information",
        description: "Report name is required",
        variant: "destructive",
      });
      return;
    }
    if (!role) {
      setErrors({ ...errors, role: "Role is required" });
      toast({
        title: "Missing Information",
        description: "Role is required",
        variant: "destructive",
      });
      return;
    }
    setIsSaving(true);
    setErrors({ ...errors, name: "", role: "" });

    try {
      let savedReport;
      const isUpdate = !!currentReport;

      if (currentReport) {
        // Update existing report

        const updateData = {
          id: currentReport.id,
          name: name.trim(),
          description: description.trim(),
          cubeId,
          cubeName,
          reportType: "pivot_table",
          author: currentReport.author, // Keep original author
          tags,
          category,
          reportConfig: {
            ...reportConfig,
            dateVariables,
            comparisons
          },
          dataSource,
          role
        };

        savedReport = await reportCatalogService.updateReport(updateData);

        if (!savedReport) {
          throw new Error('Failed to update report');
        }

      } else {
        // Create new report
        const reportData: CreateReportRequest = {
          name: name.trim(),
          description: description.trim(),
          cubeId,
          cubeName,
          reportType: "pivot_table",
          author: "Current User", // TODO: Get from auth context
          role,
          tags,
          category,
          reportConfig: {
            ...reportConfig,
            dateVariables,
            comparisons
          },
          dataSource
        };

        savedReport = await reportCatalogService.createReport(reportData);
        
        // Switch to edit mode after creating the report
        setCurrentReport(savedReport);
      }

      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('reportSaved', {
        detail: { reportId: savedReport.id, isUpdate }
      }));

      onSave?.(savedReport.id);
      setIsOpen(false);
      toast({
        title: "Success",
        description: isUpdate ? "Report updated successfully" : "Report created successfully",
      });

    } catch (err) {
      console.error('Failed to save report:', err);
      setErrors({ ...errors, name: "Failed to save report. Please try again." });
      toast({
        title: "Error",
        description: "Failed to save report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getVariableName = (variableId: string) => {
    const variable = dateVariableService.getVariable(variableId);
    return variable ? variable.name : variableId;
  };

  const getComparisonDescription = (comparison: ReportComparison) => {
    const primaryName = getVariableName(comparison.primary);
    const secondaryName = getVariableName(comparison.secondary);

    switch (comparison.type) {
      case 'vs':
        return `${primaryName} vs ${secondaryName}`;
      case 'growth':
        return `${primaryName} growth vs ${secondaryName}`;
      case 'variance':
        return `${primaryName} variance from ${secondaryName}`;
      default:
        return `${primaryName} compared to ${secondaryName}`;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Save className="h-4 w-4 mr-2" />
            Save Report
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto min-w-[520px]">
        <DialogHeader>
          <DialogTitle>{currentReport ? 'Update Report' : 'Save Report'}</DialogTitle>
          <DialogDescription>
            {currentReport
              ? 'Update your report configuration and metadata'
              : 'Save your report configuration for future use with dynamic date variables'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Report Name *</Label>
              <Input
                error={errors.name}
                id="name"
                value={name}
                onChange={(e) => {
                  if (e.target.value.trim()) {
                    setErrors({ ...errors, name: "" });
                  } else {
                    setErrors({ ...errors, name: "Report name is required" });
                  }
                  setName(e.target.value);
                  onReportNameChange?.(e.target.value);
                }}
                placeholder="Enter report name..."
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this report shows..."
                className="mt-1"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Cube</Label>
                <div className="mt-1 p-2 bg-gray-50 rounded border text-sm">
                  {cubeName}
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Tags */}
          <div>
            <Label>Tags</Label>
            <div className="mt-1 space-y-2">
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Add tags..."
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddTag}
                  disabled={!tagInput.trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                      {tag}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-4 w-4 p-0 hover:bg-red-100"
                        onClick={() => handleRemoveTag(tag)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Separator />
          <div>
            <RoleSelector
              value={role}
              onChange={(role) => {
                setRole(role)
                setErrors({ ...errors, role: "" });
              }
              }
              product={"Monza"}
              disabled={false}
              error={errors.role}
            />
          </div>
          <Separator />

          {/* Date Variables */}
          {/* <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="h-5 w-5 text-teal-600" />
              <Label className="text-base font-medium">Dynamic Date Variables</Label>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Select date variables that will automatically update your report based on the current date.
            </p>

            <DateVariableSelector
              selectedVariables={dateVariables}
              onVariablesChange={handleDateVariablesChange}
              allowMultiple={true}
              showPreview={false}
              maxSelections={10}
            />
          </div> */}

          {/* Auto-generated Comparisons */}
          {comparisons.length > 0 && (
            <>
              <Separator />
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  <Label className="text-base font-medium">Auto-Generated Comparisons</Label>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Based on your selected date variables, these comparisons will be available in your report.
                </p>

                <div className="space-y-2">
                  {comparisons.map((comparison, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded border">
                      <div>
                        <div className="font-medium text-sm">
                          {getComparisonDescription(comparison)}
                        </div>
                        <div className="text-xs text-gray-600">
                          Period-over-period analysis
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {comparison.type.toUpperCase()}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Report Configuration Summary */}
          <Separator />
          <div>
            <Label className="text-base font-medium">Report Configuration</Label>
            <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium text-gray-700">Rows</div>
                <div className="text-gray-600">
                  {reportConfig.selectedRows.length} dimension(s)
                </div>
              </div>
              <div>
                <div className="font-medium text-gray-700">Columns</div>
                <div className="text-gray-600">
                  {reportConfig.selectedColumns.length} dimension(s)
                </div>
              </div>
              <div>
                <div className="font-medium text-gray-700">Values</div>
                <div className="text-gray-600">
                  {reportConfig.selectedValues.length} measure(s)
                </div>
              </div>
              <div>
                <div className="font-medium text-gray-700">Filters</div>
                <div className="text-gray-600">
                  {reportConfig.selectedFilters.length} filter(s)
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {currentReport ? 'Updating...' : 'Saving...'}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {currentReport ? 'Update Report' : 'Save Report'}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

