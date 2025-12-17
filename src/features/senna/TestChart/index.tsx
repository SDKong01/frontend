
import UniversalChart, { ChartDataPoint } from '@/components/composed/UniversalChart';
import React from 'react';

  const churnRateData: ChartDataPoint[] = [
    { x: '2022-01-01', y: 30 },
    { x: '2022-02-01', y: 13 },
    { x: '2022-03-01', y: 13.5 },
    { x: '2022-04-01', y: 10.5 },
    { x: '2022-05-01', y: 11.5 },
    { x: '2022-06-01', y: 12 },
    { x: '2022-07-01', y: 10.5 },
    { x: '2022-08-01', y: 11.5 },
    { x: '2022-09-01', y: 10 },
    { x: '2022-10-01', y: 11 },
    { x: '2022-11-01', y: 10.5 },
    { x: '2022-12-01', y: 9.5 },
    { x: '2023-01-01', y: 11.5 },
    { x: '2023-02-01', y: 10.5 },
    { x: '2023-03-01', y: 10 },
    { x: '2023-04-01', y: 9.5 },
    { x: '2023-05-01', y: 10 },
    { x: '2023-06-01', y: 9.5 },
    { x: '2023-07-01', y: 9.5 },
    { x: '2023-08-01', y: 9.8 },
    { x: '2023-09-01', y: 9.5 },
    { x: '2023-10-01', y: 9.8 },
    { x: '2023-11-01', y: 9.5 },
    { x: '2023-12-01', y: 9.8 },
    { x: '2024-01-01', y: 10 },
    { x: '2024-02-01', y: 8.5 },
    { x: '2024-03-01', y: 8 },
    { x: '2024-04-01', y: 9 },
    { x: '2024-05-01', y: 8 },
    { x: '2024-06-01', y: 7 },
    { x: '2024-07-01', y: 8.5 },
    { x: '2024-08-01', y: 6.5 },
    { x: '2024-09-01', y: 7.5 },
    { x: '2024-10-01', y: 7 },
    { x: '2024-11-01', y: 6.5 },
    { x: '2024-12-01', y: 6.8 },
    { x: '2025-01-01', y: 7 }
  ];

  const churnDistributionData: ChartDataPoint[] = [
    { x: '0', y: 53000 },
    { x: '1', y: 5500 }
  ];

  const tenureDaysData: ChartDataPoint[] = [
    { x: 25, y: 6100, category: '0' },
    { x: 25, y: 900, category: '1' },
    { x: 75, y: 5800, category: '0' },
    { x: 75, y: 850, category: '1' },
    { x: 125, y: 4500, category: '0' },
    { x: 125, y: 700, category: '1' },
    { x: 175, y: 3800, category: '0' },
    { x: 175, y: 600, category: '1' },
    { x: 225, y: 3200, category: '0' },
    { x: 225, y: 500, category: '1' },
    { x: 275, y: 2800, category: '0' },
    { x: 275, y: 400, category: '1' },
    { x: 325, y: 2400, category: '0' },
    { x: 325, y: 350, category: '1' },
    { x: 375, y: 3800, category: '0' },
    { x: 375, y: 500, category: '1' },
    { x: 425, y: 2000, category: '0' },
    { x: 425, y: 300, category: '1' },
    { x: 475, y: 1800, category: '0' },
    { x: 475, y: 250, category: '1' },
    { x: 525, y: 1600, category: '0' },
    { x: 525, y: 200, category: '1' },
    { x: 575, y: 1400, category: '0' },
    { x: 575, y: 150, category: '1' },
    { x: 625, y: 1200, category: '0' },
    { x: 625, y: 100, category: '1' },
    { x: 675, y: 1000, category: '0' },
    { x: 675, y: 80, category: '1' },
    { x: 725, y: 800, category: '0' },
    { x: 725, y: 60, category: '1' },
    { x: 775, y: 600, category: '0' },
    { x: 775, y: 40, category: '1' },
    { x: 825, y: 400, category: '0' },
    { x: 825, y: 30, category: '1' },
    { x: 875, y: 300, category: '0' },
    { x: 875, y: 20, category: '1' },
    { x: 925, y: 200, category: '0' },
    { x: 925, y: 15, category: '1' },
    { x: 975, y: 150, category: '0' },
    { x: 975, y: 10, category: '1' }
  ];

 const featureImpactData: ChartDataPoint[] = [
  { x: 'Days Since Last Renewal', y: 6.5, impactScore: 6.5 },
  { x: 'Payment Method id 8', y: 1.2, impactScore: 1.2 },
  { x: 'City West Jefferyport', y: 1.0, impactScore: 1.0 },
  { x: 'Registered Via Other', y: 0.9, impactScore: 0.9 },
  { x: 'Payment Method id 11', y: 0.7, impactScore: 0.7 },
  { x: 'Registered Via Ios', y: 0.6, impactScore: 0.6 },
  { x: 'Plan List Price', y: 0.5, impactScore: 0.5 },
  { x: 'Days Active 280', y: 0.5, impactScore: 0.5 },
  { x: 'Payment Method Id 12', y: 0.4, impactScore: 0.4 },
  { x: 'Tenure Days', y: 0.4, impactScore: 0.4 },
  { x: 'Bd Bucket <60', y: 0.3, impactScore: 0.3 },
  { x: 'Bd Bucket 31-45', y: 0.3, impactScore: 0.3 },
  { x: 'Bd Bucket Unknown', y: 0.3, impactScore: 0.3 },
  { x: 'Total Secs 280', y: 0.2, impactScore: 0.2 },
  { x: 'City Nan', y: 0.2, impactScore: 0.2 }
];


function TestChart() {
  return (  
    <div className="space-y-8 p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Universal Chart Component</h1>
        <p className="text-gray-600">One component for all chart types - exactly matching your images!</p>
      </div>

      {/* 1. LINE CHART - Churn Rate */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">1. Line Chart - Churn Rate Over Time</h2>
        <UniversalChart
          data={churnRateData}
          config={{
            type: 'line',
            title: 'Churn Rate',
            xAxisTitle: 'Membership Expire Month',
            yAxisTitle: 'Churn Rate (%)',
            height: 400,
            showMarkers: true,
            lineColor: '#2563EB',
            markerColor: '#2563EB',
            showLegend: true,
          }}
        />
      </div>

      {/* 2. BAR CHART - Churn Distribution */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">2. Bar Chart - Churn Distribution</h2>
        <UniversalChart
          data={churnDistributionData}
          config={{
            type: 'bar',
            title: 'is_churn',
            xAxisTitle: 'is_churn',
            yAxisTitle: 'count',
            height: 500,
            showPercentages: true,
            colors: ['#42A5F5', '#EF5350']
          }}
        />
      </div>

      {/* 3. STACKED HISTOGRAM - Tenure Days */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">3. Stacked Histogram - Tenure Days Analysis</h2>
        <UniversalChart
          data={tenureDaysData}
          config={{
            type: 'stacked-histogram',
            title: 'Count vs tenure_days',
            xAxisTitle: 'tenure_days',  
            yAxisTitle: 'Count',
            height: 500,
            binSize: 50,
            colors: ['#4CAF50', '#42A5F5']
          }}
        />
      </div>

      {/* 4. HORIZONTAL BAR CHART - Feature Impact */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">4. Horizontal Bar Chart - Feature Impact Analysis</h2>
        <UniversalChart
          data={featureImpactData}
          config={{
            type: 'horizontal-bar',
            title: 'Feature Impact Analysis',
            xAxisTitle: 'Impact Score',
            yAxisTitle: 'Features',
            height: 500,
            colorScale: 'blue',
            showValues: true,
            sortOrder: 'desc'
          }}
        />
      </div>
    </div>
  );
}

export default TestChart;