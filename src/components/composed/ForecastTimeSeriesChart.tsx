import { useEffect, useState } from "react";

interface ForecastTimeSeriesChartProps {
  data: any[];
  layout: any;
  index?: number;
  style?: React.CSSProperties;
  className?: string;
  [key: string]: any;
}

const ForecastTimeSeriesChart = ({
  data,
  layout,
  index = Math.floor(Math.random() * 1000000),
  ...rest
}: ForecastTimeSeriesChartProps) => {
  const [, setDocument] = useState<Document | null>(null);
  
  useEffect(() => {
    setDocument(document);

    //generate index for id of the plot
    if (document && data && layout && window.Plotly) {
      const config = { responsive: true };
      window.Plotly.newPlot("plot_" + index, data, layout, config);
    }
  }, [document, data, index]);
  
  if (!data || !layout) return null;

  return (
    <div
      id={`plot_${index}`}
      style={{ width: "100%", height: "100%" }}
      {...rest}
    ></div>
  );
};

export default ForecastTimeSeriesChart;
