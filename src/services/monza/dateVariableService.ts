/**
 * Dynamic Date Variable Service for Financial Reporting
 * 
 * This service provides dynamic date calculations for financial variables
 * that automatically update based on the current date.
 */

export interface DateVariable {
  id: string;
  name: string;
  description: string;
  category: 'current' | 'prior' | 'to_date' | 'range';
  type: 'date' | 'date_range';
  value: string | { start: string; end: string };
  sqlExpression?: string;
  examples: string[];
}

export interface DateVariableConfig {
  fiscalYearStart?: number; // Month (1-12) when fiscal year starts, default is 1 (January)
  weekStartDay?: number; // Day of week (0-6, 0=Sunday), default is 1 (Monday)
  timezone?: string; // Timezone, default is 'UTC'
}

class DateVariableService {
  private config: DateVariableConfig;
  private currentDate: Date;

  constructor(config: DateVariableConfig = {}) {
    this.config = {
      fiscalYearStart: config.fiscalYearStart || 1, // January
      weekStartDay: config.weekStartDay || 1, // Monday
      timezone: config.timezone || 'UTC',
      ...config
    };
    this.currentDate = new Date();
  }

  // Update current date (useful for testing or specific date contexts)
  setCurrentDate(date: Date): void {
    this.currentDate = new Date(date);
  }

  // Get all available date variables
  getAllVariables(): DateVariable[] {
    return [
      ...this.getCurrentPeriodVariables(),
      ...this.getPriorPeriodVariables(),
      ...this.getToDateVariables(),
      ...this.getRangeVariables(),
      ...this.getComparisonVariables()
    ];
  }

  // Get variables by category
  getVariablesByCategory(category: DateVariable['category']): DateVariable[] {
    return this.getAllVariables().filter(variable => variable.category === category);
  }

  // Get a specific variable by ID
  getVariable(id: string): DateVariable | null {
    return this.getAllVariables().find(variable => variable.id === id) || null;
  }

  // Current period variables
  private getCurrentPeriodVariables(): DateVariable[] {
    const currentMonth = this.getCurrentMonth();
    const currentQuarter = this.getCurrentQuarter();
    const currentYear = this.getCurrentYear();
    const currentFiscalYear = this.getCurrentFiscalYear();
    const currentWeek = this.getCurrentWeek();

    return [
      {
        id: 'current_month',
        name: 'Current Month',
        description: 'The current calendar month',
        category: 'current',
        type: 'date_range',
        value: {
          start: currentMonth.start,
          end: currentMonth.end
        },
        sqlExpression: `DATE >= '${currentMonth.start}' AND DATE <= '${currentMonth.end}'`,
        examples: ['Sales for October 2024', 'Current month revenue']
      },
      {
        id: 'current_quarter',
        name: 'Current Quarter',
        description: 'The current fiscal quarter',
        category: 'current',
        type: 'date_range',
        value: {
          start: currentQuarter.start,
          end: currentQuarter.end
        },
        sqlExpression: `DATE >= '${currentQuarter.start}' AND DATE <= '${currentQuarter.end}'`,
        examples: ['Q4 2024 revenue', 'Current quarter performance']
      },
      {
        id: 'current_year',
        name: 'Current Year',
        description: 'The current calendar year',
        category: 'current',
        type: 'date_range',
        value: {
          start: currentYear.start,
          end: currentYear.end
        },
        sqlExpression: `DATE >= '${currentYear.start}' AND DATE <= '${currentYear.end}'`,
        examples: ['2024 annual sales', 'Current year totals']
      },
      {
        id: 'current_fiscal_year',
        name: 'Current Fiscal Year',
        description: 'The current fiscal year',
        category: 'current',
        type: 'date_range',
        value: {
          start: currentFiscalYear.start,
          end: currentFiscalYear.end
        },
        sqlExpression: `DATE >= '${currentFiscalYear.start}' AND DATE <= '${currentFiscalYear.end}'`,
        examples: ['FY 2024 revenue', 'Current fiscal year performance']
      },
      {
        id: 'current_week',
        name: 'Current Week',
        description: 'The current week (Monday to Sunday)',
        category: 'current',
        type: 'date_range',
        value: {
          start: currentWeek.start,
          end: currentWeek.end
        },
        sqlExpression: `DATE >= '${currentWeek.start}' AND DATE <= '${currentWeek.end}'`,
        examples: ['This week sales', 'Current week performance']
      }
    ];
  }

  // Prior period variables
  private getPriorPeriodVariables(): DateVariable[] {
    const priorMonth = this.getPriorMonth();
    const priorQuarter = this.getPriorQuarter();
    const priorYear = this.getPriorYear();
    const priorFiscalYear = this.getPriorFiscalYear();
    const priorWeek = this.getPriorWeek();

    return [
      {
        id: 'prior_month',
        name: 'Prior Month',
        description: 'The month prior to the current month',
        category: 'prior',
        type: 'date_range',
        value: {
          start: priorMonth.start,
          end: priorMonth.end
        },
        sqlExpression: `DATE >= '${priorMonth.start}' AND DATE <= '${priorMonth.end}'`,
        examples: ['September 2024 sales', 'Last month performance']
      },
      {
        id: 'prior_quarter',
        name: 'Prior Quarter',
        description: 'The quarter prior to the current quarter',
        category: 'prior',
        type: 'date_range',
        value: {
          start: priorQuarter.start,
          end: priorQuarter.end
        },
        sqlExpression: `DATE >= '${priorQuarter.start}' AND DATE <= '${priorQuarter.end}'`,
        examples: ['Q3 2024 revenue', 'Previous quarter results']
      },
      {
        id: 'prior_year',
        name: 'Prior Year',
        description: 'The prior calendar year',
        category: 'prior',
        type: 'date_range',
        value: {
          start: priorYear.start,
          end: priorYear.end
        },
        sqlExpression: `DATE >= '${priorYear.start}' AND DATE <= '${priorYear.end}'`,
        examples: ['2023 annual sales', 'Last year totals']
      },
      {
        id: 'prior_fiscal_year',
        name: 'Prior Fiscal Year',
        description: 'The prior fiscal year',
        category: 'prior',
        type: 'date_range',
        value: {
          start: priorFiscalYear.start,
          end: priorFiscalYear.end
        },
        sqlExpression: `DATE >= '${priorFiscalYear.start}' AND DATE <= '${priorFiscalYear.end}'`,
        examples: ['FY 2023 revenue', 'Previous fiscal year performance']
      },
      {
        id: 'prior_week',
        name: 'Prior Week',
        description: 'The week prior to the current week',
        category: 'prior',
        type: 'date_range',
        value: {
          start: priorWeek.start,
          end: priorWeek.end
        },
        sqlExpression: `DATE >= '${priorWeek.start}' AND DATE <= '${priorWeek.end}'`,
        examples: ['Last week sales', 'Previous week performance']
      }
    ];
  }

  // To-date variables
  private getToDateVariables(): DateVariable[] {
    const monthToDate = this.getMonthToDate();
    const quarterToDate = this.getQuarterToDate();
    const yearToDate = this.getYearToDate();
    const fiscalYearToDate = this.getFiscalYearToDate();
    const weekToDate = this.getWeekToDate();

    return [
      {
        id: 'month_to_date',
        name: 'Month to Date',
        description: 'From start of current month to today',
        category: 'to_date',
        type: 'date_range',
        value: {
          start: monthToDate.start,
          end: monthToDate.end
        },
        sqlExpression: `DATE >= '${monthToDate.start}' AND DATE <= '${monthToDate.end}'`,
        examples: ['October MTD sales', 'Month-to-date revenue']
      },
      {
        id: 'quarter_to_date',
        name: 'Quarter to Date',
        description: 'From start of current quarter to today',
        category: 'to_date',
        type: 'date_range',
        value: {
          start: quarterToDate.start,
          end: quarterToDate.end
        },
        sqlExpression: `DATE >= '${quarterToDate.start}' AND DATE <= '${quarterToDate.end}'`,
        examples: ['Q4 QTD revenue', 'Quarter-to-date performance']
      },
      {
        id: 'year_to_date',
        name: 'Year to Date',
        description: 'From start of current year to today',
        category: 'to_date',
        type: 'date_range',
        value: {
          start: yearToDate.start,
          end: yearToDate.end
        },
        sqlExpression: `DATE >= '${yearToDate.start}' AND DATE <= '${yearToDate.end}'`,
        examples: ['2024 YTD sales', 'Year-to-date totals']
      },
      {
        id: 'fiscal_year_to_date',
        name: 'Fiscal Year to Date',
        description: 'From start of current fiscal year to today',
        category: 'to_date',
        type: 'date_range',
        value: {
          start: fiscalYearToDate.start,
          end: fiscalYearToDate.end
        },
        sqlExpression: `DATE >= '${fiscalYearToDate.start}' AND DATE <= '${fiscalYearToDate.end}'`,
        examples: ['FY 2024 YTD revenue', 'Fiscal year-to-date performance']
      },
      {
        id: 'week_to_date',
        name: 'Week to Date',
        description: 'From start of current week to today',
        category: 'to_date',
        type: 'date_range',
        value: {
          start: weekToDate.start,
          end: weekToDate.end
        },
        sqlExpression: `DATE >= '${weekToDate.start}' AND DATE <= '${weekToDate.end}'`,
        examples: ['This week WTD sales', 'Week-to-date totals']
      }
    ];
  }

  // Range variables (commonly used periods)
  private getRangeVariables(): DateVariable[] {
    const last30Days = this.getLast30Days();
    const last90Days = this.getLast90Days();
    const last12Months = this.getLast12Months();
    const trailing12Months = this.getTrailing12Months();

    return [
      {
        id: 'last_30_days',
        name: 'Last 30 Days',
        description: 'The last 30 days from today',
        category: 'range',
        type: 'date_range',
        value: {
          start: last30Days.start,
          end: last30Days.end
        },
        sqlExpression: `DATE >= '${last30Days.start}' AND DATE <= '${last30Days.end}'`,
        examples: ['Last 30 days sales', 'Recent month performance']
      },
      {
        id: 'last_90_days',
        name: 'Last 90 Days',
        description: 'The last 90 days from today',
        category: 'range',
        type: 'date_range',
        value: {
          start: last90Days.start,
          end: last90Days.end
        },
        sqlExpression: `DATE >= '${last90Days.start}' AND DATE <= '${last90Days.end}'`,
        examples: ['Last 90 days trends', 'Quarterly rolling performance']
      },
      {
        id: 'last_12_months',
        name: 'Last 12 Months',
        description: 'The last 12 complete months',
        category: 'range',
        type: 'date_range',
        value: {
          start: last12Months.start,
          end: last12Months.end
        },
        sqlExpression: `DATE >= '${last12Months.start}' AND DATE <= '${last12Months.end}'`,
        examples: ['Last 12 months revenue', 'Annual rolling totals']
      },
      {
        id: 'trailing_12_months',
        name: 'Trailing 12 Months',
        description: 'The last 12 months from today (rolling)',
        category: 'range',
        type: 'date_range',
        value: {
          start: trailing12Months.start,
          end: trailing12Months.end
        },
        sqlExpression: `DATE >= '${trailing12Months.start}' AND DATE <= '${trailing12Months.end}'`,
        examples: ['TTM revenue', 'Rolling 12-month performance']
      }
    ];
  }

  // Comparison variables (for period-over-period analysis)
  private getComparisonVariables(): DateVariable[] {
    const priorYearToDate = this.getPriorYearToDate();
    const priorMonthToDate = this.getPriorMonthToDate();
    const priorQuarterToDate = this.getPriorQuarterToDate();

    return [
      {
        id: 'prior_year_to_date',
        name: 'Prior Year to Date',
        description: 'Same period last year (for YoY comparison)',
        category: 'prior',
        type: 'date_range',
        value: {
          start: priorYearToDate.start,
          end: priorYearToDate.end
        },
        sqlExpression: `DATE >= '${priorYearToDate.start}' AND DATE <= '${priorYearToDate.end}'`,
        examples: ['2023 YTD for comparison', 'Prior year same period']
      },
      {
        id: 'prior_month_to_date',
        name: 'Prior Month to Date',
        description: 'Same days in prior month (for MoM comparison)',
        category: 'prior',
        type: 'date_range',
        value: {
          start: priorMonthToDate.start,
          end: priorMonthToDate.end
        },
        sqlExpression: `DATE >= '${priorMonthToDate.start}' AND DATE <= '${priorMonthToDate.end}'`,
        examples: ['September MTD for comparison', 'Prior month same period']
      },
      {
        id: 'prior_quarter_to_date',
        name: 'Prior Quarter to Date',
        description: 'Same days in prior quarter (for QoQ comparison)',
        category: 'prior',
        type: 'date_range',
        value: {
          start: priorQuarterToDate.start,
          end: priorQuarterToDate.end
        },
        sqlExpression: `DATE >= '${priorQuarterToDate.start}' AND DATE <= '${priorQuarterToDate.end}'`,
        examples: ['Q3 QTD for comparison', 'Prior quarter same period']
      }
    ];
  }

  // Helper methods for date calculations
  private getCurrentMonth(): { start: string; end: string } {
    const start = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
    const end = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getPriorMonth(): { start: string; end: string } {
    const start = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
    const end = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 0);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getCurrentQuarter(): { start: string; end: string } {
    const quarter = Math.floor(this.currentDate.getMonth() / 3);
    const start = new Date(this.currentDate.getFullYear(), quarter * 3, 1);
    const end = new Date(this.currentDate.getFullYear(), (quarter + 1) * 3, 0);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getPriorQuarter(): { start: string; end: string } {
    const quarter = Math.floor(this.currentDate.getMonth() / 3);
    const priorQuarter = quarter === 0 ? 3 : quarter - 1;
    const year = quarter === 0 ? this.currentDate.getFullYear() - 1 : this.currentDate.getFullYear();
    
    const start = new Date(year, priorQuarter * 3, 1);
    const end = new Date(year, (priorQuarter + 1) * 3, 0);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getCurrentYear(): { start: string; end: string } {
    const start = new Date(this.currentDate.getFullYear(), 0, 1);
    const end = new Date(this.currentDate.getFullYear(), 11, 31);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getPriorYear(): { start: string; end: string } {
    const year = this.currentDate.getFullYear() - 1;
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getCurrentFiscalYear(): { start: string; end: string } {
    const fiscalStartMonth = this.config.fiscalYearStart! - 1; // Convert to 0-based
    const currentYear = this.currentDate.getFullYear();
    const currentMonth = this.currentDate.getMonth();
    
    let fiscalYear = currentYear;
    if (currentMonth < fiscalStartMonth) {
      fiscalYear = currentYear - 1;
    }
    
    const start = new Date(fiscalYear, fiscalStartMonth, 1);
    const end = new Date(fiscalYear + 1, fiscalStartMonth, 0);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getPriorFiscalYear(): { start: string; end: string } {
    const current = this.getCurrentFiscalYear();
    const currentStart = new Date(current.start);
    const start = new Date(currentStart.getFullYear() - 1, currentStart.getMonth(), 1);
    const end = new Date(currentStart.getFullYear(), currentStart.getMonth(), 0);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getCurrentWeek(): { start: string; end: string } {
    const current = new Date(this.currentDate);
    const day = current.getDay();
    const diff = current.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday start
    const start = new Date(current.setDate(diff));
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getPriorWeek(): { start: string; end: string } {
    const current = this.getCurrentWeek();
    const currentStart = new Date(current.start);
    const start = new Date(currentStart);
    start.setDate(currentStart.getDate() - 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getMonthToDate(): { start: string; end: string } {
    const start = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
    const end = new Date(this.currentDate);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getQuarterToDate(): { start: string; end: string } {
    const quarter = Math.floor(this.currentDate.getMonth() / 3);
    const start = new Date(this.currentDate.getFullYear(), quarter * 3, 1);
    const end = new Date(this.currentDate);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getYearToDate(): { start: string; end: string } {
    const start = new Date(this.currentDate.getFullYear(), 0, 1);
    const end = new Date(this.currentDate);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getFiscalYearToDate(): { start: string; end: string } {
    const fiscalYear = this.getCurrentFiscalYear();
    const start = new Date(fiscalYear.start);
    const end = new Date(this.currentDate);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getWeekToDate(): { start: string; end: string } {
    const week = this.getCurrentWeek();
    const start = new Date(week.start);
    const end = new Date(this.currentDate);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getPriorYearToDate(): { start: string; end: string } {
    const priorYear = this.currentDate.getFullYear() - 1;
    const start = new Date(priorYear, 0, 1);
    const end = new Date(priorYear, this.currentDate.getMonth(), this.currentDate.getDate());
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getPriorMonthToDate(): { start: string; end: string } {
    const priorMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
    const start = priorMonth;
    const end = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, this.currentDate.getDate());
    
    // Handle case where current date doesn't exist in prior month (e.g., March 31 -> February 28)
    if (end.getMonth() !== priorMonth.getMonth()) {
      end.setDate(0); // Set to last day of prior month
    }
    
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getPriorQuarterToDate(): { start: string; end: string } {
    const currentQuarter = Math.floor(this.currentDate.getMonth() / 3);
    const priorQuarter = currentQuarter === 0 ? 3 : currentQuarter - 1;
    const year = currentQuarter === 0 ? this.currentDate.getFullYear() - 1 : this.currentDate.getFullYear();
    
    const start = new Date(year, priorQuarter * 3, 1);
    
    // Calculate equivalent date in prior quarter
    const daysIntoQuarter = this.getDaysIntoQuarter(this.currentDate);
    const end = new Date(start);
    end.setDate(start.getDate() + daysIntoQuarter - 1);
    
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getLast30Days(): { start: string; end: string } {
    const end = new Date(this.currentDate);
    const start = new Date(this.currentDate);
    start.setDate(start.getDate() - 30);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getLast90Days(): { start: string; end: string } {
    const end = new Date(this.currentDate);
    const start = new Date(this.currentDate);
    start.setDate(start.getDate() - 90);
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getLast12Months(): { start: string; end: string } {
    const end = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 0); // Last day of prior month
    const start = new Date(end.getFullYear() - 1, end.getMonth() + 1, 1); // First day 12 months ago
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getTrailing12Months(): { start: string; end: string } {
    const end = new Date(this.currentDate);
    const start = new Date(this.currentDate);
    start.setFullYear(start.getFullYear() - 1);
    start.setDate(start.getDate() + 1); // Start from day after
    return {
      start: this.formatDate(start),
      end: this.formatDate(end)
    };
  }

  private getDaysIntoQuarter(date: Date): number {
    const quarter = Math.floor(date.getMonth() / 3);
    const quarterStart = new Date(date.getFullYear(), quarter * 3, 1);
    const diffTime = date.getTime() - quarterStart.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  // Utility methods for report integration
  
  // Get variable value for use in queries
  getVariableValue(variableId: string): string | { start: string; end: string } | null {
    const variable = this.getVariable(variableId);
    return variable ? variable.value : null;
  }

  // Get SQL expression for a variable
  getVariableSqlExpression(variableId: string, dateColumn: string = 'DATE'): string | null {
    const variable = this.getVariable(variableId);
    if (!variable) return null;

    if (variable.type === 'date_range' && typeof variable.value === 'object') {
      return `${dateColumn} >= '${variable.value.start}' AND ${dateColumn} <= '${variable.value.end}'`;
    } else if (variable.type === 'date' && typeof variable.value === 'string') {
      return `${dateColumn} = '${variable.value}'`;
    }

    return null;
  }

  // Get human-readable description of current variable values
  getVariableDescription(variableId: string): string {
    const variable = this.getVariable(variableId);
    if (!variable) return '';

    if (variable.type === 'date_range' && typeof variable.value === 'object') {
      const startDate = new Date(variable.value.start);
      const endDate = new Date(variable.value.end);
      return `${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`;
    } else if (variable.type === 'date' && typeof variable.value === 'string') {
      const date = new Date(variable.value);
      return date.toLocaleDateString();
    }

    return '';
  }

  // Export configuration for persistence
  exportConfig(): DateVariableConfig {
    return { ...this.config };
  }

  // Update configuration
  updateConfig(config: Partial<DateVariableConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

// Export singleton instance
export const dateVariableService = new DateVariableService();

// Export factory function for custom configurations
export const createDateVariableService = (config: DateVariableConfig) => {
  return new DateVariableService(config);
};

