"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Eye, Edit, Trash2, FileText, Calendar, User, Grid, List, Plus, Star, StarOff, Play, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { reportCatalogService, SavedReport, SearchFilters, SortOptions } from "@/services/monza/reportCatalogService";

interface ReportCatalogProps {
  className?: string;
  onReportSelect?: (report: SavedReport) => void;
  onReportEdit?: (report: SavedReport) => void;
  onReportRun?: (report: SavedReport) => void;
}

export function ReportCatalog({ className, onReportSelect, onReportEdit, onReportRun }: ReportCatalogProps) {
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<SavedReport[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedReport, setSelectedReport] = useState<SavedReport | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter and sort states
  const [filters, setFilters] = useState<SearchFilters>({});
  const [sortOptions, setSortOptions] = useState<SortOptions>({ field: 'updatedAt', direction: 'desc' });
  const [categories, setCategories] = useState<string[]>([]);
  const [authors, setAuthors] = useState<string[]>([]);
  // const [tags, setTags] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Load initial data
  useEffect(() => {
    loadReports();
    loadMetadata();
  }, []);

  // Apply filters and sorting when dependencies change
  useEffect(() => {
    applyFiltersAndSort();
  }, [savedReports, filters, sortOptions, searchTerm]);

  const loadReports = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await reportCatalogService.initialize();
      const reports = await reportCatalogService.getReports();
      setSavedReports(reports);
    } catch (err) {
      console.error('Failed to load reports:', err);
      setError('Failed to load reports. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMetadata = async () => {
    try {
      const [categoriesData, authorsData, tagsData] = await Promise.all([
        reportCatalogService.getCatalogMetadata(),
        reportCatalogService.getAuthors(),
        reportCatalogService.getTags()
      ]);
      setCategories(categoriesData.categories);
      setAuthors(authorsData);
      // setTags(tagsData);
    } catch (err) {
      console.error('Failed to load metadata:', err);
    }
  };

  const applyFiltersAndSort = async () => {
    try {
      const searchFilters: SearchFilters = {
        ...filters,
        searchTerm: searchTerm || undefined
      };
      
      const reports = await reportCatalogService.getReports(searchFilters, sortOptions);
      setFilteredReports(reports);
    } catch (err) {
      console.error('Failed to apply filters:', err);
      setFilteredReports(savedReports);
    }
  };

  const handleStarReport = async (reportId: string) => {
    try {
      await reportCatalogService.toggleStar(reportId);
      await loadReports(); // Refresh the list
    } catch (err) {
      console.error('Failed to toggle star:', err);
      setError('Failed to update report. Please try again.');
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    const reportToDelete = savedReports.find(report => report.id === reportId);
    if (!reportToDelete) return;

    if (!confirm(`Are you sure you want to delete the report "${reportToDelete.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await reportCatalogService.deleteReport(reportId);
      await loadReports(); // Refresh the list
    } catch (err) {
      console.error('Failed to delete report:', err);
      setError('Failed to delete report. Please try again.');
    }
  };

  const handleViewReport = (report: SavedReport) => {
    setSelectedReport(report);
    setIsViewDialogOpen(true);
    onReportSelect?.(report);
  };

  const handleEditReport = (report: SavedReport) => {
    onReportEdit?.(report);
  };

  const handleRunReport = async (report: SavedReport) => {    
    try {
      await reportCatalogService.updateRunStats(report.id);
      // Use proper React navigation with props
      onReportRun?.(report);
      // await loadReports(); // Refresh to show updated run count
    } catch (err) {
      console.error('Failed to update run stats:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const clearFilters = () => {
    setFilters({});
    setSearchTerm("");
  };

  const ReportCard = ({ report }: { report: SavedReport }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.3 }}
      className="h-full"
    >
      <Card className="h-full hover:shadow-lg transition-all duration-200 border-l-4 border-l-teal-500">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg font-medium truncate flex items-center gap-2">
                {report.name}
                {report.isStarred && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
              </CardTitle>
              <CardDescription className="text-sm text-gray-600 mt-1 line-clamp-2">
                {report.description}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="text-xs">
              {report.category}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {report.reportType}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0 flex-1 flex flex-col">
          <div className="space-y-3 flex-1">
            <div className="flex items-center text-sm text-gray-600">
              <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="truncate">Cube: {report.cubeName}</span>
            </div>

            <div className="flex items-center text-sm text-gray-600">
              <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
              <span>{formatDate(report.updatedAt)}</span>
            </div>

            <div className="flex items-center text-sm text-gray-600">
              <User className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="truncate">{report.author}</span>
            </div>

            <div className="flex items-center text-sm text-gray-600">
              <Play className="h-4 w-4 mr-2 flex-shrink-0" />
              <span>Runs: {report.metadata.runCount}</span>
            </div>

            {report.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {report.tags.slice(0, 3).map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {report.tags.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{report.tags.length - 3}
                  </Badge>
                )}
              </div>
            )}
          </div>

          <Separator className="my-4" />

          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleViewReport(report)}
              className="flex-1"
            >
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleRunReport(report)}
              className="flex-1 text-green-600 hover:text-green-700 hover:bg-green-50"
            >
              <Play className="h-4 w-4 mr-1" />
              Run
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleEditReport(report)}
              className="flex-1"
            >
              <Edit className="h-4 w-4 mr-1" />
              Edit
            </Button>
            <div className="flex gap-1">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => handleStarReport(report.id)}
                className="flex-1"
              >
                {report.isStarred ? (
                  <StarOff className="h-4 w-4" />
                ) : (
                  <Star className="h-4 w-4" />
                )}
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => handleDeleteReport(report.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  const ReportListItem = ({ report }: { report: SavedReport }) => (
    <motion.div 
      initial={{ opacity: 0, x: -20 }} 
      animate={{ opacity: 1, x: 0 }} 
      transition={{ duration: 0.3 }}
    >
      <Card className="mb-3 hover:shadow-md transition-shadow duration-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-lg truncate">{report.name}</h3>
                    {report.isStarred && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                    <Badge variant="outline" className="text-xs">
                      {report.category}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-1">{report.description}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>Cube: {report.cubeName}</span>
                    <span>•</span>
                    <span>{formatDate(report.updatedAt)}</span>
                    <span>•</span>
                    <span>By {report.author}</span>
                    <span>•</span>
                    <span>Runs: {report.metadata.runCount}</span>
                  </div>
                </div>

                {report.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {report.tags.slice(0, 2).map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {report.tags.length > 2 && (
                      <Badge variant="secondary" className="text-xs">
                        +{report.tags.length - 2}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 ml-4">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleViewReport(report)}
              >
                <Eye className="h-4 w-4 mr-1" />
                View
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleRunReport(report)}
                className="text-green-600 hover:text-green-700 hover:bg-green-50"
              >
                <Play className="h-4 w-4 mr-1" />
                Run
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleEditReport(report)}
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => handleStarReport(report.id)}
              >
                {report.isStarred ? (
                  <StarOff className="h-4 w-4" />
                ) : (
                  <Star className="h-4 w-4" />
                )}
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => handleDeleteReport(report.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  if (isLoading) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading reports...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardContent className="p-12 text-center">
              <div className="text-red-500 mb-4">
                <FileText className="h-12 w-12 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Error Loading Reports</h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <Button onClick={loadReports}>
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 ${className}`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Report Catalog</h1>
          <p className="text-gray-600">Manage and explore your saved reports</p>
        </div>

        {/* Actions Bar */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input 
              placeholder="Search reports by name, description, or tags..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className="pl-10" 
            />
          </div>

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowFilters(!showFilters)}
              className={showFilters ? "bg-teal-50 text-teal-700" : ""}
            >
              <Filter className="h-4 w-4 mr-1" />
              Filters
            </Button>
            
            <Select 
              value={`${sortOptions.field}-${sortOptions.direction}`}
              onValueChange={(value) => {
                const [field, direction] = value.split('-') as [SortOptions['field'], SortOptions['direction']];
                setSortOptions({ field, direction });
              }}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">Name A-Z</SelectItem>
                <SelectItem value="name-desc">Name Z-A</SelectItem>
                <SelectItem value="updatedAt-desc">Recently Updated</SelectItem>
                <SelectItem value="updatedAt-asc">Oldest Updated</SelectItem>
                <SelectItem value="createdAt-desc">Recently Created</SelectItem>
                <SelectItem value="createdAt-asc">Oldest Created</SelectItem>
                <SelectItem value="runCount-desc">Most Runs</SelectItem>
                <SelectItem value="runCount-asc">Least Runs</SelectItem>
              </SelectContent>
            </Select>

            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
            >
              {viewMode === "grid" ? (
                <>
                  <List className="h-4 w-4 mr-1" />
                  List
                </>
              ) : (
                <>
                  <Grid className="h-4 w-4 mr-1" />
                  Grid
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Category</Label>
                      <Select 
                        value={filters.category || "all"}
                        onValueChange={(value) => setFilters(prev => ({ 
                          ...prev, 
                          category: value === "all" ? undefined : value 
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Categories</SelectItem>
                          {categories.map(category => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm font-medium mb-2 block">Author</Label>
                      <Select 
                        value={filters.author || "all"}
                        onValueChange={(value) => setFilters(prev => ({ 
                          ...prev, 
                          author: value === "all" ? undefined : value 
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Authors</SelectItem>
                          {authors.map(author => (
                            <SelectItem key={author} value={author}>
                              {author}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm font-medium mb-2 block">Report Type</Label>
                      <Select 
                        value={filters.reportType || "all"}
                        onValueChange={(value) => setFilters(prev => ({ 
                          ...prev, 
                          reportType: value === "all" ? undefined : value 
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="pivot_table">Pivot Table</SelectItem>
                          <SelectItem value="chart">Chart</SelectItem>
                          <SelectItem value="dashboard">Dashboard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm font-medium mb-2 block">Starred</Label>
                      <Select 
                        value={filters.isStarred === undefined ? "all" : filters.isStarred.toString()}
                        onValueChange={(value) => setFilters(prev => ({ 
                          ...prev, 
                          isStarred: value === "all" ? undefined : value === "true" 
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Reports</SelectItem>
                          <SelectItem value="true">Starred Only</SelectItem>
                          <SelectItem value="false">Not Starred</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex justify-end mt-4">
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                      Clear Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-teal-600">{savedReports.length}</div>
              <div className="text-sm text-gray-600">Total Reports</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-yellow-600">
                {savedReports.filter(r => r.isStarred).length}
              </div>
              <div className="text-sm text-gray-600">Starred</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-blue-600">
                {new Set(savedReports.map(r => r.cubeName)).size}
              </div>
              <div className="text-sm text-gray-600">Unique Cubes</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-600">
                {
                  savedReports.filter(r => {
                    const daysDiff = Math.floor((Date.now() - new Date(r.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
                    return daysDiff <= 7;
                  }).length
                }
              </div>
              <div className="text-sm text-gray-600">Recent (7 days)</div>
            </CardContent>
          </Card>
        </div>

        {/* Reports */}
        {filteredReports.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {savedReports.length === 0 ? "No reports yet" : "No reports found"}
              </h3>
              <p className="text-gray-600 mb-4">
                {savedReports.length === 0 
                  ? "Create and save reports from Report Studio to see them here." 
                  : "Try adjusting your search terms or filters."
                }
              </p>
              {savedReports.length === 0 && (
                <Button onClick={() => window.location.href = "/monza/report-studio"}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Report
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className={
            viewMode === "grid" 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
              : "space-y-3"
          }>
            <AnimatePresence>
              {filteredReports.map(report => (
                viewMode === "grid" 
                  ? <ReportCard key={report.id} report={report} /> 
                  : <ReportListItem key={report.id} report={report} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* View Report Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedReport?.name}
              {selectedReport?.isStarred && <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />}
            </DialogTitle>
            <DialogDescription>Report details and configuration</DialogDescription>
          </DialogHeader>

          {selectedReport && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Description</Label>
                <p className="text-sm text-gray-600 mt-1">{selectedReport.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Category</Label>
                  <p className="text-sm text-gray-600 mt-1">{selectedReport.category}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Report Type</Label>
                  <p className="text-sm text-gray-600 mt-1">{selectedReport.reportType}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Cube</Label>
                  <p className="text-sm text-gray-600 mt-1">{selectedReport.cubeName}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Data Source</Label>
                  <p className="text-sm text-gray-600 mt-1">{selectedReport.metadata.dataSource}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Created</Label>
                  <p className="text-sm text-gray-600 mt-1">{formatDate(selectedReport.createdAt)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Last Modified</Label>
                  <p className="text-sm text-gray-600 mt-1">{formatDate(selectedReport.updatedAt)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Author</Label>
                  <p className="text-sm text-gray-600 mt-1">{selectedReport.author}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Run Count</Label>
                  <p className="text-sm text-gray-600 mt-1">{selectedReport.metadata.runCount}</p>
                </div>
              </div>

              {selectedReport.metadata.lastRunAt && (
                <div>
                  <Label className="text-sm font-medium">Last Run</Label>
                  <p className="text-sm text-gray-600 mt-1">{formatDate(selectedReport.metadata.lastRunAt)}</p>
                </div>
              )}

              {selectedReport.tags.length > 0 && (
                <div>
                  <Label className="text-sm font-medium">Tags</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedReport.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              <div className="flex gap-2">
                <Button 
                  onClick={() => handleRunReport(selectedReport)} 
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Run Report
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => handleEditReport(selectedReport)} 
                  className="flex-1"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Report
                </Button>
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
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