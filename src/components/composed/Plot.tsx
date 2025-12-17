import { useEffect, useRef, useState } from "react";

declare const Plotly: any;

interface PlotData {
  x?: any[];
  y?: any[];
  z?: any[];
  type?: string;
  mode?: string;
  name?: string;
  marker?: any;
  line?: any;
  text?: any;
  hovertemplate?: string;
  [key: string]: any;
}

interface PlotLayout {
  title?: string | { text: string; [key: string]: any };
  xaxis?: any;
  yaxis?: any;
  width?: number;
  height?: number;
  margin?: any;
  showlegend?: boolean;
  annotations?: any[];
  [key: string]: any;
}

interface DynamicPlotProps extends React.HTMLAttributes<HTMLDivElement> {
  data: PlotData | PlotData[];
  layout: PlotLayout;
}

const DynamicPlot = ({
  data,
  layout,
  ...rest
}: DynamicPlotProps) => {
  const plotRef = useRef<HTMLDivElement>(null);
  const [plotlyLoaded, setPlotlyLoaded] = useState(false);

  useEffect(() => {
    // Check if Plotly is loaded
    if (typeof window !== 'undefined' && (window as any).Plotly) {
      setPlotlyLoaded(true);
    } else {
      // Load Plotly script if not already loaded
      const script = document.createElement('script');
      script.src = 'https://cdn.plot.ly/plotly-latest.min.js';
      script.onload = () => setPlotlyLoaded(true);
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (!plotlyLoaded || !plotRef.current || !data || !layout) return;

    const config = { 
      responsive: true,
      displayModeBar: true,
      displaylogo: false
    };

    Plotly.newPlot(plotRef.current, data, layout, config);

    // Cleanup function
    return () => {
      if (plotRef.current) {
        Plotly.purge(plotRef.current);
      }
    };
  }, [plotlyLoaded, data, layout]);

  if (!plotlyLoaded) {
    return <div>Loading chart...</div>;
  }

  return (
    <div
      ref={plotRef}
      style={{ width: "100%", height: "400px" }}
      {...rest}
    ></div>
  );
};

export default DynamicPlot;

// const DynamicExportPlot = async ({data, layout}) => {
//   const gd = document.createElement('div');

//   await Plotly.newPlot(gd, data, layout);
//   const pngBase64 = await Plotly.toImage(gd, { format: 'png' });

//   return pngBase64;
// };

// export default DynamicExportPlot;
