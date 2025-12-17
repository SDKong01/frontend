"use client";

import { DateVariableSelector } from "@/components/composed/monza/DateVariableSelector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DateVariable, dateVariableService } from "@/services/monza/dateVariableService";
import { BarChart3, Calendar, Clock, RefreshCw, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

export default function DateVariablesPage() {
  const [selectedVariables, setSelectedVariables] = useState<string[]>([]);
  const [allVariables, setAllVariables] = useState<DateVariable[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    loadVariables();
  }, []);

  const loadVariables = () => {
    const variables = dateVariableService.getAllVariables();
    setAllVariables(variables);
  };

  const handleRefresh = () => {
    dateVariableService.setCurrentDate(new Date());
    loadVariables();
    setCurrentDate(new Date());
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

  const getVariablesByCategory = (category: DateVariable['category']) => {
    return allVariables.filter(v => v.category === category);
  };

  const VariableCard = ({ variable }: { variable: DateVariable }) => (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            {getCategoryIcon(variable.category)}
            {variable.name}
          </CardTitle>
          <Badge variant="outline" className={`text-xs ${getCategoryColor(variable.category)}`}>
            {variable.category.replace('_', ' ')}
          </Badge>
        </div>
        <CardDescription>{variable.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <div className="text-sm font-medium text-gray-700 mb-1">Current Value</div>
            <div className="text-sm bg-gray-50 p-2 rounded border">
              {formatDateRange(variable.value)}
            </div>
          </div>
          
          <div>
            <div className="text-sm font-medium text-gray-700 mb-1">SQL Expression</div>
            <div className="text-xs bg-gray-900 text-green-400 p-2 rounded font-mono overflow-x-auto">
              {variable.sqlExpression}
            </div>
          </div>
          
          <div>
            <div className="text-sm font-medium text-gray-700 mb-1">Use Cases</div>
            <ul className="text-xs text-gray-600 space-y-1">
              {variable.examples.slice(0, 2).map((example, index) => (
                <li key={index} className="flex items-center gap-2">
                  <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                  {example}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const ComparisonExample = () => {
    const comparisons = [
      {
        name: "Current vs Prior Month",
        primary: allVariables.find(v => v.id === 'current_month'),
        secondary: allVariables.find(v => v.id === 'prior_month'),
        useCase: "Monthly sales comparison"
      },
      {
        name: "Year-to-Date vs Prior Year-to-Date",
        primary: allVariables.find(v => v.id === 'year_to_date'),
        secondary: allVariables.find(v => v.id === 'prior_year_to_date'),
        useCase: "YoY growth analysis"
      },
      {
        name: "Current Quarter vs Prior Quarter",
        primary: allVariables.find(v => v.id === 'current_quarter'),
        secondary: allVariables.find(v => v.id === 'prior_quarter'),
        useCase: "Quarterly performance tracking"
      }
    ];

    return (
      <div className="space-y-4">
        {comparisons.map((comparison, index) => {
          if (!comparison.primary || !comparison.secondary) return null;
          
          return (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="text-lg">{comparison.name}</CardTitle>
                <CardDescription>{comparison.useCase}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium text-blue-700 mb-1">
                      {comparison.primary.name}
                    </div>
                    <div className="text-sm bg-blue-50 p-2 rounded border">
                      {formatDateRange(comparison.primary.value)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-orange-700 mb-1">
                      {comparison.secondary.name}
                    </div>
                    <div className="text-sm bg-orange-50 p-2 rounded border">
                      {formatDateRange(comparison.secondary.value)}
                    </div>
                  </div>
                </div>
                
                <div className="mt-3 text-xs bg-gray-900 text-green-400 p-2 rounded font-mono overflow-x-auto">
                  SELECT SUM(revenue) as current_revenue FROM sales WHERE {comparison.primary.sqlExpression?.replace('DATE', 'sale_date')}<br/>
                  UNION ALL<br/>
                  SELECT SUM(revenue) as prior_revenue FROM sales WHERE {comparison.secondary.sqlExpression?.replace('DATE', 'sale_date')}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Dynamic Date Variables</h1>
            <p className="text-gray-600">
              Financial reporting variables that automatically update based on the current date
            </p>
          </div>
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            <span className="font-medium text-blue-900">Current Date Context</span>
          </div>
          <p className="text-blue-800">
            All variables are calculated based on: <strong>{currentDate.toLocaleDateString()}</strong>
          </p>
          <p className="text-sm text-blue-700 mt-1">
            These values will automatically update when the date changes, ensuring your reports always show current data.
          </p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="selector">Variable Selector</TabsTrigger>
          <TabsTrigger value="comparisons">Comparisons</TabsTrigger>
          <TabsTrigger value="integration">Integration</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-blue-600">
                  {getVariablesByCategory('current').length}
                </div>
                <div className="text-sm text-gray-600">Current Period</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-orange-600">
                  {getVariablesByCategory('prior').length}
                </div>
                <div className="text-sm text-gray-600">Prior Period</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-green-600">
                  {getVariablesByCategory('to_date').length}
                </div>
                <div className="text-sm text-gray-600">To-Date</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-purple-600">
                  {getVariablesByCategory('range').length}
                </div>
                <div className="text-sm text-gray-600">Date Ranges</div>
              </CardContent>
            </Card>
          </div>

          {/* Variable Categories */}
          <div className="space-y-6">
            {['current', 'prior', 'to_date', 'range'].map(category => (
              <div key={category}>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  {getCategoryIcon(category as DateVariable['category'])}
                  {category.replace('_', ' ').toUpperCase()} PERIODS
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getVariablesByCategory(category as DateVariable['category']).map(variable => (
                    <VariableCard key={variable.id} variable={variable} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="selector" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Date Variable Selector Component</CardTitle>
              <CardDescription>
                Interactive component for selecting date variables in reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DateVariableSelector
                selectedVariables={selectedVariables}
                onVariablesChange={setSelectedVariables}
                allowMultiple={true}
                showPreview={true}
                maxSelections={5}
              />
            </CardContent>
          </Card>

          {selectedVariables.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Selected Variables Preview</CardTitle>
                <CardDescription>
                  Current values and SQL expressions for selected variables
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedVariables.map(variableId => {
                    const variable = allVariables.find(v => v.id === variableId);
                    if (!variable) return null;
                    
                    return (
                      <div key={variableId} className="border rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          {getCategoryIcon(variable.category)}
                          <h3 className="font-medium">{variable.name}</h3>
                          <Badge variant="outline" className={`text-xs ${getCategoryColor(variable.category)}`}>
                            {variable.category.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <div className="text-sm font-medium text-gray-700 mb-1">Value</div>
                            <div className="text-sm bg-gray-50 p-2 rounded">
                              {formatDateRange(variable.value)}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-700 mb-1">SQL</div>
                            <div className="text-xs bg-gray-900 text-green-400 p-2 rounded font-mono overflow-x-auto">
                              {variable.sqlExpression}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="comparisons" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Common Period Comparisons</CardTitle>
              <CardDescription>
                Pre-configured variable pairs for financial analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ComparisonExample />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integration" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Integration with Reports</CardTitle>
              <CardDescription>
                How to use date variables in your reporting system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">1. In Report Filters</h3>
                <div className="text-sm text-gray-600 mb-2">
                  Use date variables as filter values that automatically update:
                </div>
                <div className="bg-gray-900 text-green-400 p-3 rounded font-mono text-sm">
                  {`// Example: Filter for current month data
const currentMonth = dateVariableService.getVariable('current_month');
const filter = {
  field: 'date',
  operator: 'between',
  value: currentMonth.value
};`}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">2. In SQL Queries</h3>
                <div className="text-sm text-gray-600 mb-2">
                  Generate dynamic SQL with automatic date ranges:
                </div>
                <div className="bg-gray-900 text-green-400 p-3 rounded font-mono text-sm">
                  {`// Example: Year-over-year comparison query
const ytd = dateVariableService.getVariable('year_to_date');
const priorYtd = dateVariableService.getVariable('prior_year_to_date');

const sql = \`
  SELECT 
    'Current YTD' as period,
    SUM(revenue) as total
  FROM sales 
  WHERE \${ytd.sqlExpression}
  UNION ALL
  SELECT 
    'Prior YTD' as period,
    SUM(revenue) as total
  FROM sales 
  WHERE \${priorYtd.sqlExpression}
\`;`}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">3. In Report Metadata</h3>
                <div className="text-sm text-gray-600 mb-2">
                  Store variable references in report configurations:
                </div>
                <div className="bg-gray-900 text-green-400 p-3 rounded font-mono text-sm">
                  {`// Example: Report configuration with date variables
const reportConfig = {
  name: "Monthly Sales Report",
  dateVariables: ["current_month", "prior_month"],
  filters: [
    {
      field: "date",
      variableId: "current_month"
    }
  ],
  comparisons: [
    {
      primary: "current_month",
      secondary: "prior_month",
      type: "variance"
    }
  ]
};`}
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-yellow-600" />
                  <span className="font-medium text-yellow-900">Automatic Updates</span>
                </div>
                <p className="text-yellow-800 text-sm">
                  Reports using these variables will automatically show current data without manual updates. 
                  For example, a "Current Month vs Prior Month" report will always compare the actual current 
                  month to the previous month, regardless of when it's run.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

