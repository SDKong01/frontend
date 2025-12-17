"use client";

import dynamic from 'next/dynamic';
import React, { useEffect, useRef } from 'react';
const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

export interface ChartDataPoint {
  x: string | number | Date;
  y: number;
  z?: string[];
  category?: string;
  feature?: string;
  impactScore?: number;
}

export interface Surface3DData {
  x: (string | number)[];
  y: (string | number)[];
  z: number[][];
}

export interface ChartConfig {
  type: 'line' | 'bar' | 'stacked-histogram' | 'horizontal-bar' | 'heatmap' | 'stacked-bar' | 'stacked-bar-100' | 'stacked-line' | 'stacked-line-100' | 'pie' | 'donut' | 'surface3d';
  title?: string;
  xAxisTitle?: string;
  yAxisTitle?: string;
  zAxisTitle?: string;
  width?: number;
  height?: number;
  showLegend?: boolean;
  showMarkers?: boolean;
  showPercentages?: boolean;
  showValues?: boolean;
  colors?: string[];
  lineColor?: string;
  markerColor?: string;
  colorScale?: 'blue' | 'red' | 'green' | 'purple' | any[];
  binSize?: number;
  orientation?: 'vertical' | 'horizontal';
  showTitle?: boolean;
  backgroundColor?: string;
  gridColor?: string;
  fontFamily?: string;
  sortOrder?: 'asc' | 'desc' | 'none';
  // For stacked-bar charts
  stackedBarData?: any[]; // Array of Plotly trace objects for stacked bars
  xAxisRange?: [number, number];
  xAxisTickSuffix?: string;
  yAxisType?: 'category' | 'linear' | 'log' | 'date';
  // For surface3d charts
  surface3DData?: Surface3DData;
  surfaceColorscale?: any[];
  surfaceHoverTemplate?: string;
}

const UniversalChart: React.FC<{
  data: ChartDataPoint[] | any[] | Surface3DData; // Allow array of Plotly traces for stacked-bar or Surface3DData for 3D
  config: ChartConfig;
  style?: React.CSSProperties;
  displayModeBar?: boolean;
  onLegendClick?: (legendName: string) => void;
}> = ({ data, config, style = { width: "100%", height: "500px" }, displayModeBar = true, onLegendClick }) => {
  const plotRef = useRef<HTMLDivElement>(null);

  const {
    type,
    title = 'Chart',
    xAxisTitle = 'X Axis',
    yAxisTitle = 'Y Axis',
    width,
    height = 500,
    showLegend = true,
    showMarkers = true,
    showPercentages = false,
    showValues = false,
    colors = ['#42A5F5', '#EF5350', '#4CAF50', '#FF9800', '#9C27B0', '#FF5722'],
    lineColor = '#2563EB',
    markerColor = '#2563EB',
    colorScale = 'blue',
    binSize = 50,
    orientation = 'vertical',
    showTitle = true,
    backgroundColor = 'white',
    gridColor = '#f0f0f0',
    fontFamily = 'Arial, sans-serif',
    stackedBarData,
    xAxisRange,
    xAxisTickSuffix,
    yAxisType,
    zAxisTitle = 'Z Axis',
    surface3DData,
    surfaceColorscale,
    surfaceHoverTemplate,
  } = config;

  // Helper function to normalize stacked bar data to percentages
  const normalizeToPercentages = (traces: any[]): any[] => {
    if (!traces || traces.length === 0) return traces;
    
    // Check if this is a horizontal bar chart (orientation 'h')
    const isHorizontal = traces[0].orientation === 'h';
    
    // Create deep copies of traces with new arrays for x and y
    const normalizedTraces = traces.map(trace => ({
      ...trace,
      x: Array.isArray(trace.x) ? [...trace.x] : trace.x,
      y: Array.isArray(trace.y) ? [...trace.y] : trace.y
    }));
    
    if (isHorizontal) {
      // For horizontal bars: x = values, y = categories
      // Normalize x values for each y value (category)
      const yValues = traces[0].y || [];
      yValues.forEach((yVal: any, yIndex: number) => {
        // Calculate total for this category across all traces
        const total = traces.reduce((sum, trace) => {
          const xVal = Array.isArray(trace.x) ? trace.x[yIndex] : 0;
          return sum + (typeof xVal === 'number' ? xVal : 0);
        }, 0);
        
        if (total > 0) {
          // Normalize each trace's value for this category
          normalizedTraces.forEach((trace, traceIndex) => {
            if (Array.isArray(trace.x)) {
              const originalValue = traces[traceIndex].x[yIndex];
              trace.x[yIndex] = (originalValue / total) * 100;
            }
          });
        } else {
          // If total is 0, set all to 0
          normalizedTraces.forEach(trace => {
            if (Array.isArray(trace.x)) {
              trace.x[yIndex] = 0;
            }
          });
        }
      });
    } else {
      // For vertical bars: x = categories, y = values
      // Normalize y values for each x value (category)
      const xValues = traces[0].x || [];
      xValues.forEach((xVal: any, xIndex: number) => {
        // Calculate total for this category across all traces
        const total = traces.reduce((sum, trace) => {
          const yVal = Array.isArray(trace.y) ? trace.y[xIndex] : 0;
          return sum + (typeof yVal === 'number' ? yVal : 0);
        }, 0);
        
        if (total > 0) {
          // Normalize each trace's value for this category
          normalizedTraces.forEach((trace, traceIndex) => {
            if (Array.isArray(trace.y)) {
              const originalValue = traces[traceIndex].y[xIndex];
              trace.y[xIndex] = (originalValue / total) * 100;
            }
          });
        } else {
          // If total is 0, set all to 0
          normalizedTraces.forEach(trace => {
            if (Array.isArray(trace.y)) {
              trace.y[xIndex] = 0;
            }
          });
        }
      });
    }
    
    return normalizedTraces;
  };

  // Helper function to normalize stacked line data to percentages
  const normalizeLineToPercentages = (traces: any[]): any[] => {
    if (!traces || traces.length === 0) return traces;
    
    // Get all x values (categories)
    const xValues = traces[0].x || [];
    
    // Create deep copies of traces with new arrays for x and y
    const normalizedTraces = traces.map(trace => ({
      ...trace,
      x: Array.isArray(trace.x) ? [...trace.x] : trace.x,
      y: Array.isArray(trace.y) ? [...trace.y] : trace.y,
      stackgroup: 'one',
      mode: trace.mode || (showMarkers ? 'lines+markers' : 'lines')
    }));
    
    // For each x value (category), calculate total and normalize
    xValues.forEach((xVal: any, xIndex: number) => {
      // Calculate total for this category across all traces
      const total = traces.reduce((sum, trace) => {
        const yVal = Array.isArray(trace.y) ? trace.y[xIndex] : 0;
        return sum + (typeof yVal === 'number' ? yVal : 0);
      }, 0);
      
      if (total > 0) {
        // Normalize each trace's value for this category
        normalizedTraces.forEach((trace, traceIndex) => {
          if (Array.isArray(trace.y)) {
            const originalValue = traces[traceIndex].y[xIndex];
            trace.y[xIndex] = (originalValue / total) * 100;
          }
        });
      } else {
        // If total is 0, set all to 0
        normalizedTraces.forEach(trace => {
          if (Array.isArray(trace.y)) {
            trace.y[xIndex] = 0;
          }
        });
      }
    });
    
    return normalizedTraces;
  };

  // Color scales for horizontal bar charts
  const colorScales = {
    blue: ['#E3F2FD', '#BBDEFB', '#90CAF9', '#64B5F6', '#42A5F5', '#2196F3', '#1E88E5', '#1976D2'],
    red: ['#FFEBEE', '#FFCDD2', '#EF9A9A', '#E57373', '#EF5350', '#F44336', '#E53935', '#D32F2F'],
    green: ['#E8F5E8', '#C8E6C9', '#A5D6A7', '#81C784', '#66BB6A', '#4CAF50', '#43A047', '#388E3C'],
    purple: ['#F3E5F5', '#E1BEE7', '#CE93D8', '#BA68C8', '#AB47BC', '#9C27B0', '#8E24AA', '#7B1FA2']
  };

  // Process data based on chart type
  const processData = () => {
    // Type guard: check if data is Surface3DData
    const isSurface3DData = (d: any): d is Surface3DData => {
      return d && typeof d === 'object' && 'x' in d && 'y' in d && 'z' in d && Array.isArray(d.z);
    };
    
    // Check if data is already in Plotly trace format (for multi-series charts)
    const isPreFormattedTraces = Array.isArray(data) && data.length > 0 && 
      typeof data[0] === 'object' && 'type' in data[0] && ('x' in data[0] || 'y' in data[0]);
    
    // For stacked-bar-100 and stacked-line-100, we need to normalize even if data is pre-formatted
    // But we'll handle that in the switch case below
    // For other types, if data is already formatted as Plotly traces, return it directly
    if (isPreFormattedTraces && type !== 'stacked-bar-100' && type !== 'stacked-line-100') {
      return data as any[];
    }
    
    // For non-3D charts, ensure data is an array
    const chartData = Array.isArray(data) ? data : (isSurface3DData(data) ? [] : []);

    switch (type) {
      case 'line':
        // If data is already in Plotly trace format (multi-series), return it directly
        if (isPreFormattedTraces) {
          return data as any[];
        }
        // Otherwise, process ChartDataPoint[] format (single series)
        if (chartData.length > 0) {
          return [{
            x: (chartData as ChartDataPoint[]).map(d => d.x),
            y: (chartData as ChartDataPoint[]).map(d => d.y),
            type: 'scatter' as const,
            mode: (showMarkers ? 'lines+markers' : 'lines') as 'lines+markers' | 'lines',
            name: title,
            line: { color: lineColor, width: 3 },
            marker: showMarkers ? { size: 8, color: markerColor } : undefined,
          }];
        }
        return [];

      case 'bar':
        const barData = chartData as ChartDataPoint[];
        const total = barData.reduce((sum: number, item: ChartDataPoint) => sum + item.y, 0);
        return [{
          x: orientation === 'vertical' ? barData.map(d => d.x) : barData.map(d => d.y),
          y: orientation === 'vertical' ? barData.map(d => d.y) : barData.map(d => d.x),
          type: 'bar' as const,
          name: title,
          marker: { color: barData.map((_, index) => colors[index % colors.length]) },
          text: showPercentages ? barData.map(d => `${((d.y / total) * 100).toFixed(1)}%`) : undefined,
          textposition: 'outside' as const,
          orientation: (orientation === 'horizontal' ? 'h' : 'v') as 'h' | 'v'
        }];

      case 'stacked-histogram':
        // Group data by bins and categories
        const histogramData = chartData as ChartDataPoint[];
        const bins: { [key: string]: { [category: string]: number } } = {};
        histogramData.forEach((item: ChartDataPoint) => {
          const bin = Math.floor(Number(item.x) / binSize) * binSize;
          const category = item.category || 'default';
          if (!bins[bin]) bins[bin] = {};
          if (!bins[bin][category]) bins[bin][category] = 0;
          bins[bin][category] += item.y;
        });

        const binLabels = Object.keys(bins).map(Number).sort((a, b) => a - b);
        const histogramCategories = [...new Set(histogramData.map(d => d.category || 'default'))];

        return histogramCategories.map((category, index) => ({
          x: binLabels,
          y: binLabels.map(bin => bins[bin][category] || 0),
          type: 'bar' as const,
          name: category,
          marker: { color: colors[index % colors.length] },
          // stackgroup: 'one'
        }));

      case 'horizontal-bar':
        const horizontalBarData = chartData as ChartDataPoint[];
        const sortedData = [...horizontalBarData].sort((a, b) => (b.y || 0) - (a.y || 0));
        const selectedColorScale = colorScales[colorScale as keyof typeof colorScales];
        const maxScore = Math.max(...horizontalBarData.map(d => d.y || 0));
        const minScore = Math.min(...horizontalBarData.map(d => d.y || 0));

        return [{
          x: sortedData.map(d => d.y || 0),
          y: sortedData.map(d => d.x || d.x),
          type: 'bar' as const,
          orientation: 'h' as const,
          marker: {
            color: sortedData.map(d => {
              const normalizedScore = ((d.y || 0) - minScore) / (maxScore - minScore);
              const colorIndex = Math.floor(normalizedScore * (selectedColorScale.length - 1));
              return selectedColorScale[colorIndex];
            })
          },
          text: showValues ? sortedData.map(d => (d.y || 0).toFixed(2)) : undefined,
          textposition: 'outside' as const
        }];

      case 'heatmap':
        const heatmapData = chartData as ChartDataPoint[];
        return [{
          x: heatmapData.map(d => d.x),
          y: heatmapData.map(d => d.y),
          z: heatmapData.map(d => d.z || []).filter((row: any) => row.length > 0),
          type: 'heatmap' as const,
          colorscale: colorScale,
        }];

      case 'stacked-bar':
      case 'stacked-bar-100':
        // If stackedBarData is provided, use it directly (for advanced use cases)
        if (stackedBarData && Array.isArray(stackedBarData)) {
          // For 100% stacked, normalize data to percentages
          if (type === 'stacked-bar-100') {
            const normalizedData = normalizeToPercentages(stackedBarData);
            return normalizedData;
          }
          return stackedBarData;
        }
        // If data is pre-formatted traces, use them
        if (isPreFormattedTraces) {
          if (type === 'stacked-bar-100') {
            const normalizedData = normalizeToPercentages(data as any[]);
            return normalizedData;
          }
          return data as any[];
        }
        return [];

      case 'stacked-line':
      case 'stacked-line-100':
        // Handle stacked line charts - data should already be in Plotly trace format
        if (isPreFormattedTraces) {
          const lineData = data as any[];
          if (type === 'stacked-line-100') {
            return normalizeLineToPercentages(lineData);
          }
          // For regular stacked lines, add stackgroup
          return lineData.map(trace => ({
            ...trace,
            stackgroup: 'one',
            mode: showMarkers ? 'lines+markers' : 'lines'
          }));
        }
        return [];

      case 'pie':
      case 'donut':
        // Pie chart data should be in format: { labels: string[], values: number[] }
        // Or ChartDataPoint[] format
        if (isPreFormattedTraces && Array.isArray(data) && data.length > 0 && 'labels' in data[0]) {
          return data as any[];
        }
        // Convert ChartDataPoint[] to pie chart format
        const pieData = chartData as ChartDataPoint[];
        if (pieData.length > 0) {
          return [{
            type: type === 'donut' ? 'pie' as const : 'pie' as const,
            labels: pieData.map(d => String(d.x)),
            values: pieData.map(d => d.y),
            hole: type === 'donut' ? 0.4 : 0,
            textinfo: 'label+percent',
            textposition: 'outside',
            marker: {
              colors: colors
            }
          }];
        }
        return [];

      case 'surface3d':
        // Use provided surface3DData or extract from data
        const surfaceData = surface3DData || (data as Surface3DData);
        if (!surfaceData || !surfaceData.x || !surfaceData.y || !surfaceData.z) {
          return [];
        }
        return [{
          type: 'surface' as const,
          x: surfaceData.x,
          y: surfaceData.y,
          z: surfaceData.z,
          colorscale: surfaceColorscale || [
            [0, '#00ff00'],
            [0.5, '#ffff00'],
            [1, '#ff0000']
          ],
          colorbar: {
            title: { text: zAxisTitle, font: { size: 14 } }
          },
          hovertemplate: surfaceHoverTemplate || `<b>${xAxisTitle}:</b> %{x}<br>` +
                                                      `<b>${yAxisTitle}:</b> %{y}<br>` +
                                                      `<b>${zAxisTitle}:</b> %{z:.2f}%<extra></extra>`,
          showscale: true
        }];

      default:
        return [];
    }
  };

  const plotlyData = processData();

  // Handle legend click events (must be before early returns)
  useEffect(() => {
    if (!plotRef.current || !onLegendClick) return;

    const handleLegendClick = (event: Event) => {
      const mouseEvent = event as MouseEvent;
      // Prevent default toggle behavior
      mouseEvent.preventDefault();
      mouseEvent.stopPropagation();
      
      // Get the clicked legend item
      const target = mouseEvent.target as HTMLElement;
      const legendItem = target.closest('.legendtext') || target.closest('[data-title]') || target.closest('.legend .traces');
      
      if (legendItem) {
        // Try to get legend name from various possible sources
        let legendName = legendItem.textContent?.trim() || 
                        legendItem.getAttribute('data-title') ||
                        legendItem.getAttribute('data-unformatted');
        
        // If still no name, try to find the text node
        if (!legendName) {
          const textNode = legendItem.querySelector('text');
          legendName = textNode?.textContent?.trim() || '';
        }
        
        if (legendName) {
          onLegendClick(legendName);
        }
      }
    };

    // Wait for Plotly to render
    const setupLegendClick = () => {
      const plotElement = plotRef.current?.querySelector('.js-plotly-plot');
      if (!plotElement) return;

      // Use a more direct approach: intercept clicks on legend items
      const legendContainer = plotElement.querySelector('.legend');
      if (legendContainer) {
        legendContainer.addEventListener('click', handleLegendClick, true);
        // Make legend items look clickable
        const legendItems = legendContainer.querySelectorAll('.legendtext, [data-title], .traces');
        legendItems.forEach((item: Element) => {
          (item as HTMLElement).style.cursor = 'pointer';
        });
      }
      
      // Also listen to Plotly's legend click event as fallback
      const plotlyLegendClick = (event: any) => {
        event.preventDefault();
        event.stopPropagation();
        
        // Try to get the trace name from the event
        if (event.data && event.data.length > 0 && event.points && event.points.length > 0) {
          const traceIndex = event.points[0].dataIndex;
          const clickedTrace = event.data[traceIndex];
          if (clickedTrace && clickedTrace.name) {
            onLegendClick(clickedTrace.name);
          }
        }
      };
      
      plotElement.addEventListener('plotly_legendclick', plotlyLegendClick);
      
      return () => {
        if (legendContainer) {
          legendContainer.removeEventListener('click', handleLegendClick, true);
        }
        plotElement.removeEventListener('plotly_legendclick', plotlyLegendClick);
      };
    };

    // Setup after a short delay to ensure Plotly has rendered
    const timeoutId = setTimeout(setupLegendClick, 500);
    
    return () => {
      clearTimeout(timeoutId);
      const plotElement = plotRef.current?.querySelector('.js-plotly-plot');
      if (plotElement) {
        const legendContainer = plotElement.querySelector('.legend');
        if (legendContainer) {
          legendContainer.removeEventListener('click', handleLegendClick, true);
        }
      }
    };
  }, [onLegendClick, plotlyData]);

  // Handle resize to ensure Plotly redraws correctly
  useEffect(() => {
    if (!plotRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      // Trigger Plotly resize after a small delay to ensure DOM is updated
      setTimeout(() => {
        if (plotRef.current) {
          const plotElement = plotRef.current.querySelector('.js-plotly-plot');
          if (plotElement && (window as any).Plotly) {
            try {
              (window as any).Plotly.Plots.resize(plotElement);
            } catch (error) {
              // Silently handle resize errors
              console.debug('Plotly resize error:', error);
            }
          }
        }
      }, 150);
    });

    resizeObserver.observe(plotRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [width, height]);

  let barmode: 'stack' | 'group' | 'overlay' | 'relative' | undefined;
  if (type === 'stacked-histogram' || type === 'stacked-bar' || type === 'stacked-bar-100') {
    // Use 'stack' mode for all stacked bars, including 100% stacked
    // We normalize manually, so we don't need 'relative' mode which would normalize again
    barmode = 'stack';
  } else if (type === 'bar') {
    barmode = 'group';
  }

  // Handle 3D surface chart separately
  if (type === 'surface3d') {
    const surfaceData = surface3DData || (data as Surface3DData);
    if (!surfaceData || surfaceData.x.length === 0 || surfaceData.y.length === 0 || surfaceData.z.length === 0) {
      return (
        <div style={{ ...style, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280' }}>
          <p>No data available for 3D visualization</p>
        </div>
      );
    }

    return (
      <div ref={plotRef} style={{ width: '100%', height: '100%' }}>
        <Plot
          data={plotlyData}
          layout={{
            title: showTitle ? { text: title, font: { size: 20, family: fontFamily } } : undefined,
            scene: {
              xaxis: { 
                title: { text: xAxisTitle },
                type: Array.isArray(surfaceData.x) && surfaceData.x.length > 0 && typeof surfaceData.x[0] === 'string' ? 'category' : undefined
              },
              yaxis: { 
                title: { text: yAxisTitle },
                type: Array.isArray(surfaceData.y) && surfaceData.y.length > 0 && typeof surfaceData.y[0] === 'string' ? 'category' : undefined
              },
              zaxis: { 
                title: { text: zAxisTitle },
                ticksuffix: xAxisTickSuffix || '%'
              },
              camera: {
                eye: { x: 1.5, y: 1.5, z: 1.5 }
              },
              aspectmode: 'auto'
            },
            height: height || 600,
            margin: { t: showTitle ? 60 : 60, r: 0, b: 60, l: 0 },
            font: { family: fontFamily }
          }}
          config={{
            responsive: true,
            displayModeBar: displayModeBar,
            displaylogo: false,
            modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'] as any
          }}
          style={style}
          useResizeHandler={true}
        />
      </div>
    );
  }

  // Special handling for pie/donut charts
  if (type === 'pie' || type === 'donut') {
    const pieLayout = {
      title: showTitle ? {
        text: title,
        font: { size: 20, family: fontFamily }
      } : undefined,
      height: height || 500,
      width: width,
      showLegend: showLegend,
      font: { family: fontFamily },
      margin: {
        t: showTitle ? 80 : 40,
        r: 50,
        b: 50,
        l: 50
      },
      legend: {
        orientation: 'h' as const
      },
      plot_bgcolor: backgroundColor,
      paper_bgcolor: backgroundColor,
    };

    return (
      <div ref={plotRef} style={{ width: '100%', height: '100%' }}>
        <Plot
          data={plotlyData}
          layout={pieLayout}
          config={{
            responsive: true,
            displayModeBar: displayModeBar,
            displaylogo: false,
            modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'] as any
          }}
          style={style}
          useResizeHandler={true}
        />
      </div>
    );
  }

  // Optimized layout configuration
  const layout = {
    title: showTitle ? {
      text: title,
      font: { size: 20, family: fontFamily }
    } : undefined,
    xaxis: {
      title: { 
        text: (type === 'stacked-bar' || type === 'stacked-bar-100') && orientation === 'horizontal'
          ? (type === 'stacked-bar-100' ? 'Percentage (%)' : xAxisTitle)  // For horizontal 100% stacked, x-axis shows percentages
          : (type === 'stacked-bar' || type === 'stacked-bar-100') && orientation === 'vertical'
          ? xAxisTitle  // For vertical stacked bars, x-axis shows categories
          : (type === 'horizontal-bar' ? xAxisTitle : (orientation === 'vertical' ? xAxisTitle : yAxisTitle))
      },
      gridcolor: gridColor,
      showgrid: true,
      zeroline: false,
      ...((type === 'stacked-bar' || type === 'stacked-bar-100') && orientation === 'horizontal' && xAxisRange && { range: xAxisRange }),
      ...((type === 'stacked-bar' || type === 'stacked-bar-100') && orientation === 'horizontal' && xAxisTickSuffix && { ticksuffix: xAxisTickSuffix }),
      ...((type === 'stacked-bar' || type === 'stacked-bar-100') && orientation === 'vertical' && yAxisType && { type: yAxisType as any }),
      // For horizontal 100% stacked: X-axis (values) should show 0-100%
      ...(type === 'stacked-bar-100' && orientation === 'horizontal' && { ticksuffix: '%', range: [0, 100] })
    },
    yaxis: {
      title: { 
        text: (type === 'stacked-bar' || type === 'stacked-bar-100') && orientation === 'horizontal'
          ? yAxisTitle  // For horizontal stacked bars, y-axis shows categories
          : (type === 'stacked-bar' || type === 'stacked-bar-100') && orientation === 'vertical'
          ? (type === 'stacked-bar-100' ? 'Percentage (%)' : yAxisTitle)  // For vertical 100% stacked, y-axis shows percentages
          : (type === 'stacked-line-100' ? 'Percentage (%)' : (type === 'horizontal-bar' ? yAxisTitle : (orientation === 'vertical' ? yAxisTitle : xAxisTitle)))
      },
      gridcolor: gridColor,
      showgrid: type !== 'horizontal-bar',
      zeroline: false,
      ...((type === 'stacked-bar' || type === 'stacked-bar-100') && orientation === 'horizontal' && yAxisType && { type: yAxisType as any }),
      ...((type === 'stacked-bar' || type === 'stacked-bar-100') && orientation === 'vertical' && xAxisTickSuffix && { ticksuffix: xAxisTickSuffix }),
      // For vertical 100% stacked bars: Y-axis (values) should show 0-100%
      ...(type === 'stacked-bar-100' && orientation === 'vertical' && { ticksuffix: '%', range: [0, 100] }),
      // For 100% stacked lines: Y-axis should show 0-100%
      ...(type === 'stacked-line-100' && { ticksuffix: '%', range: [0, 100] }),
      categoryorder: type === 'horizontal-bar' && config.sortOrder !== 'none' ? 'array' as const : undefined,
      categoryarray: type === 'horizontal-bar' && config.sortOrder !== 'none' ?
        [...(Array.isArray(data) && data.length > 0 && !('x' in data[0]) ? [] : (data as ChartDataPoint[]))].sort((a, b) => {
          const aValue = a.impactScore || a.y || 0;
          const bValue = b.impactScore || b.y || 0;
          // Default to 'asc' if sortOrder is undefined or empty
          const sortDirection = config.sortOrder || 'asc';
          if (sortDirection === 'desc') {
            return aValue - bValue; // Highest to lowest
          } else {
            return bValue - aValue; // Lowest to highest
          }
        }).map(d => d.feature || String(d.x)) : undefined
    },
    plot_bgcolor: backgroundColor,
    paper_bgcolor: backgroundColor,
    font: { family: fontFamily },
    legend: showLegend ? {
      x: width && width < 600 ? 0.98 : 1.02, // Adjust legend position for smaller charts
      y: 1,
      xanchor: (width && width < 600) ? 'right' as const : 'left' as const,
      yanchor: 'top' as const,
      bgcolor: 'rgba(255,255,255,0.9)',
      bordercolor: '#E5E7EB',
      borderwidth: 1,
      font: { size: 12, family: fontFamily },
      orientation: 'v' as const, // Use const assertion for proper typing
      itemclick: onLegendClick ? false as const : ('toggleothers' as const),
      itemdoubleclick: false as const
    } : { visible: false },
    margin: {
      t: showTitle ? 80 : 40,
      r: showLegend ? (width && width < 600 ? 80 : 120) : 50,
      b: 80,
      l: 80
    },
    autosize: !width, // Only autosize if width is not explicitly set
    width,
    height,
    barmode,
    hovermode: 'closest' as const
  };

  const plotlyConfig = {
    responsive: true,
    displayModeBar: displayModeBar,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'] as any
  };

  return (
    <div ref={plotRef} style={{ width: '100%', height: '100%' }}>
      <Plot
        data={plotlyData}
        layout={layout}
        config={plotlyConfig}
        style={style}
        useResizeHandler={true}
        onUpdate={(figure) => {
          // Handle legend click via Plotly's event system
          if (onLegendClick && figure && figure.layout && figure.layout.legend) {
            // Plotly legend clicks are handled via the event listeners above
          }
        }}
      />
    </div>
  );
};

export default UniversalChart;
