import { v4 as uuidv4 } from 'uuid';

export interface SavedReport {
  id: string;
  name: string;
  description: string;
  cubeId: string;
  cubeName: string;
  reportType: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  author: string;
  tags: string[];
  isStarred: boolean;
  category: string;
  runCount?: number; // Added to support direct access in sorting
  reportConfig: {
    selectedRows: any[];
    selectedColumns: any[];
    selectedValues: any[];
    selectedFilters: any[];
    filterValues?: Record<string, any>; // Saved filter values for each dimension
    dateVariables?: string[]; // Date variable IDs used in this report
    comparisons?: {
      primary: string;
      secondary: string;
      type: 'vs' | 'growth' | 'variance';
    }[];
  };
  metadata: {
    version: string;
    dataSource: string;
    lastRunAt: string | null;
    runCount: number;
    fileSize: string;
  };
}

export interface ReportCatalogData {
  reports: SavedReport[];
  categories: string[];
  reportTypes: string[];
  metadata: {
    version: string;
    lastUpdated: string;
    totalReports: number;
  };
}

export interface CreateReportRequest {
  name: string;
  description: string;
  cubeId: string;
  cubeName: string;
  reportType: string;
  author: string;
  tags: string[];
  category: string;
  role: string;
  reportConfig: {
    selectedRows: any[];
    selectedColumns: any[];
    selectedValues: any[];
    selectedFilters: any[];
    filterValues?: Record<string, any>; // Saved filter values for each dimension
    dateVariables?: string[]; // Date variable IDs used in this report
    comparisons?: {
      primary: string;
      secondary: string;
      type: 'vs' | 'growth' | 'variance';
    }[];
  };
  dataSource: string;
}

export interface UpdateReportRequest extends Partial<CreateReportRequest> {
  id: string;
}

export interface SearchFilters {
  searchTerm?: string;
  category?: string;
  reportType?: string;
  author?: string;
  tags?: string[];
  isStarred?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface SortOptions {
  field: 'name' | 'createdAt' | 'updatedAt' | 'author' | 'runCount';
  direction: 'asc' | 'desc';
}

class ReportCatalogService {
  private catalogData: ReportCatalogData | null = null;
  private readonly STORAGE_KEY = 'report_catalog_data';

  // Initialize and load data
  async initialize(): Promise<void> {
    try {
      // Try to load from localStorage first (for client-side persistence)
      const localData = localStorage.getItem(this.STORAGE_KEY);

      if (localData) {
        this.catalogData = JSON.parse(localData);
        return;
      }

      // Fallback to loading from JSON file
      const response = await fetch('/reports-catalog.json');

      if (response.ok) {
        this.catalogData = await response.json();
        this.saveToLocalStorage();
      } else {
        // Initialize with empty data if file doesn't exist
        this.catalogData = {
          reports: [],
          categories: ['Sales', 'Finance', 'Marketing', 'Operations', 'HR'],
          reportTypes: ['pivot_table', 'chart', 'dashboard'],
          metadata: {
            version: '1.0',
            lastUpdated: new Date().toISOString(),
            totalReports: 0
          }
        };
        this.saveToLocalStorage();
      }
    } catch (error) {
      console.error('Failed to initialize report catalog:', error);
      // Initialize with empty data on error
      this.catalogData = {
        reports: [],
        categories: ['Sales', 'Finance', 'Marketing', 'Operations', 'HR'],
        reportTypes: ['pivot_table', 'chart', 'dashboard'],
        metadata: {
          version: '1.0',
          lastUpdated: new Date().toISOString(),
          totalReports: 0
        }
      };
    }
  }

  private saveToLocalStorage(): void {
    if (this.catalogData) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.catalogData));
    }
  }

  private updateMetadata(): void {
    if (this.catalogData) {
      this.catalogData.metadata.lastUpdated = new Date().toISOString();
      this.catalogData.metadata.totalReports = this.catalogData.reports.length;
    }
  }

  // Get all reports with optional filtering and sorting
  async getReports(filters?: SearchFilters, sort?: SortOptions): Promise<SavedReport[]> {
    if (!this.catalogData) {
      await this.initialize();
    }

    let reports = [...(this.catalogData?.reports || [])];

    // Apply filters
    if (filters) {
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        reports = reports.filter(report => 
          report.name.toLowerCase().includes(searchLower) ||
          report.description.toLowerCase().includes(searchLower) ||
          report.tags.some(tag => tag.toLowerCase().includes(searchLower))
        );
      }

      if (filters.category) {
        reports = reports.filter(report => report.category === filters.category);
      }

      if (filters.reportType) {
        reports = reports.filter(report => report.reportType === filters.reportType);
      }

      if (filters.author) {
        reports = reports.filter(report => report.author === filters.author);
      }

      if (filters.isStarred !== undefined) {
        reports = reports.filter(report => report.isStarred === filters.isStarred);
      }

      if (filters.tags && filters.tags.length > 0) {
        reports = reports.filter(report => 
          filters.tags!.some(tag => report.tags.includes(tag))
        );
      }

      if (filters.dateRange) {
        const startDate = new Date(filters.dateRange.start);
        const endDate = new Date(filters.dateRange.end);
        reports = reports.filter(report => {
          const reportDate = new Date(report.createdAt);
          return reportDate >= startDate && reportDate <= endDate;
        });
      }
    }

    // Apply sorting
    if (sort) {
      reports.sort((a, b) => {
        let aValue: any = a[sort.field];
        let bValue: any = b[sort.field];

        // Handle special cases
        if (sort.field === 'runCount') {
          aValue = a.metadata.runCount;
          bValue = b.metadata.runCount;
        }

        // Convert to comparable values
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }

        if (sort.direction === 'asc') {
          return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
          return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
      });
    }

    return reports;
  }

  // Get a single report by ID
  async getReportById(id: string): Promise<SavedReport | null> {
    if (!this.catalogData) {
      await this.initialize();
    }

    return this.catalogData?.reports.find(report => report.id === id) || null;
  }

  // Create a new report
  async createReport(reportData: CreateReportRequest): Promise<SavedReport> {
    if (!this.catalogData) {
      await this.initialize();
    }

    const newReport: SavedReport = {
      id: uuidv4(),
      ...reportData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isStarred: false,
      role: reportData.role,
      metadata: {
        version: '1.0',
        dataSource: reportData.dataSource,
        lastRunAt: null,
        runCount: 0,
        fileSize: '1.0 KB' // Placeholder
      }
    };

    this.catalogData!.reports.push(newReport);
    this.updateMetadata();
    this.saveToLocalStorage();

    return newReport;
  }

  // Update an existing report
  async updateReport(updateData: UpdateReportRequest): Promise<SavedReport | null> {
    if (!this.catalogData) {
      await this.initialize();
    }

    if (!this.catalogData) {
      return null;
    }

    const reportIndex = this.catalogData.reports.findIndex(report => report.id === updateData.id);
    if (reportIndex === -1) {
      return null;
    }

    const existingReport = this.catalogData.reports[reportIndex];
    const updatedReport: SavedReport = {
      ...existingReport,
      ...updateData,
      updatedAt: new Date().toISOString(),
      metadata: {
        ...existingReport.metadata,
        version: this.incrementVersion(existingReport.metadata.version)
      }
    };

    this.catalogData.reports[reportIndex] = updatedReport;
    this.updateMetadata();
    this.saveToLocalStorage();

    return updatedReport;
  }

  // Delete a report
  async deleteReport(id: string): Promise<boolean> {
    if (!this.catalogData) {
      await this.initialize();
    }

    if (!this.catalogData) {
      return false;
    }

    const reportIndex = this.catalogData.reports.findIndex(report => report.id === id);
    if (reportIndex === -1) {
      return false;
    }

    this.catalogData.reports.splice(reportIndex, 1);
    this.updateMetadata();
    this.saveToLocalStorage();

    return true;
  }

  // Toggle star status
  async toggleStar(id: string): Promise<boolean> {
    if (!this.catalogData) {
      await this.initialize();
    }

    if (!this.catalogData) {
      return false;
    }

    const report = this.catalogData.reports.find(report => report.id === id);
    if (!report) {
      return false;
    }

    report.isStarred = !report.isStarred;
    report.updatedAt = new Date().toISOString();
    this.updateMetadata();
    this.saveToLocalStorage();

    return true;
  }

  // Update run statistics
  async updateRunStats(id: string): Promise<boolean> {
    if (!this.catalogData) {
      await this.initialize();
    }

    if (!this.catalogData) {
      return false;
    }

    const report = this.catalogData.reports.find(report => report.id === id);
    if (!report) {
      return false;
    }

    report.metadata.runCount += 1;
    report.metadata.lastRunAt = new Date().toISOString();
    report.updatedAt = new Date().toISOString();
    this.updateMetadata();
    this.saveToLocalStorage();

    return true;
  }

  // Get catalog metadata
  async getCatalogMetadata(): Promise<ReportCatalogData['metadata'] & { categories: string[], reportTypes: string[] }> {
    if (!this.catalogData) {
      await this.initialize();
    }

    return {
      ...this.catalogData!.metadata,
      categories: this.catalogData!.categories,
      reportTypes: this.catalogData!.reportTypes
    };
  }

  // Get unique authors
  async getAuthors(): Promise<string[]> {
    if (!this.catalogData) {
      await this.initialize();
    }

    const authors = [...new Set(this.catalogData!.reports.map(report => report.author))];
    return authors.sort();
  }

  // Get unique tags
  async getTags(): Promise<string[]> {
    if (!this.catalogData) {
      await this.initialize();
    }

    const allTags = this.catalogData!.reports.flatMap(report => report.tags);
    const uniqueTags = [...new Set(allTags)];
    return uniqueTags.sort();
  }

  // Helper method to increment version
  private incrementVersion(version: string): string {
    const parts = version.split('.');
    const minor = parseInt(parts[1] || '0') + 1;
    return `${parts[0]}.${minor}`;
  }

  // Export catalog data (for backup/migration)
  async exportCatalog(): Promise<ReportCatalogData> {
    if (!this.catalogData) {
      await this.initialize();
    }

    return { ...this.catalogData! };
  }

  // Import catalog data (for backup/migration)
  async importCatalog(data: ReportCatalogData): Promise<void> {
    this.catalogData = data;
    this.updateMetadata();
    this.saveToLocalStorage();
  }
}

// Export singleton instance
export const reportCatalogService = new ReportCatalogService();
