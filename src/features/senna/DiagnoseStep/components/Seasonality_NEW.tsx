import { useEffect, useMemo, useState } from "react";
import LoadingCircle from "@/components/ui/LoadingCircle";
import { XIcon } from "lucide-react";
import dynamic from "next/dynamic";
import axios from "axios";
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label";
import { fetchACF, fetchPacf, fetchSTL } from "@/services/senna/mlFlow/datasetServices";
import { useMLFlowContext } from '@/contexts/mlFlow/store';
import { useSeasonalityCharts } from "@/hooks/useChartData";

const DynamicPlot = dynamic(() => import("@/components/composed/Plot"), {
    ssr: false,
    loading: () => <div>Loading chart...</div>,
});

interface ChartSectionProps {
    title: string;
    data: Record<string, any>[];
    layout: Record<string, any>;
    show: boolean;
}

const ChartSection = ({ title, data, layout, show }: ChartSectionProps) => {
    if (!show) return null;

    return (
        <div className="pt-8 mb-4">
            <div className="font-nunito flex items-center mb-[14px] justify-between">
                <div>
                    <h6 className="text-slate-900 text-lg font-semibold">{title}</h6>
                </div>
            </div>
            {data && data.length > 0 ? (
                <div className="chartwrapper bg-color-white rounded-2xl shadow-chartShadow">
                    <DynamicPlot
                        data={data}
                        layout={layout}
                        style={{ width: "100%", height: "100%" }}
                    />
                </div>
            ) : (
                <div className="chartwrapper bg-color-white rounded-2xl shadow-chartShadow">
                    <div className="flex items-center justify-center h-40">
                        <p className="text-color-primary font-semibold font-nunito">Not enough data to generate this chart</p>
                    </div>
                </div>
            )}
        </div>
    );
};

const SeasonalityAndTrend = () => {
    const [formLoading, setFormLoading] = useState(true);
    const { state } = useMLFlowContext();
    const { mlFlow } = state;

    // Raw data from API
    const [acfData, setAcfData] = useState<any[] | null>(null);
    const [pacfData, setPacfData] = useState<any[] | null>(null);
    const [stlData, setStlData] = useState<any | null>(null);

    const [showSeasonality, setShowSeasonality] = useState(true);
    const [showTrend, setShowTrend] = useState(true);
    const [showResidual, setShowResidual] = useState(false);
    const [showACF, setShowACF] = useState(false);
    const [showPACF, setShowPACF] = useState(false);

    const targetColumn = useMemo(() => {
        const params: any = mlFlow.parameters || {};
        return Array.isArray(params.target_columns)
            ? params.target_columns[0]
            : params.target_columns || params.target_column;
    }, [mlFlow.parameters]);

    // ✨ Usar el hook personalizado para procesar todos los charts
    const chartsData = useSeasonalityCharts({
        acfData: acfData || undefined,
        pacfData: pacfData || undefined,
        stlData: stlData || undefined,
        targetColumn
    });

    const switches = useMemo(() => ([
        { label: "Seasonality Chart", checked: showSeasonality, onChange: () => setShowSeasonality(!showSeasonality) },
        { label: "Trend Chart", checked: showTrend, onChange: () => setShowTrend(!showTrend) },
        { label: "Residual Chart", checked: showResidual, onChange: () => setShowResidual(!showResidual) },
        { label: "ACF Chart", checked: showACF, onChange: () => setShowACF(!showACF) },
        { label: "PACF Chart", checked: showPACF, onChange: () => setShowPACF(!showPACF) },
    ]), [showACF, showPACF, showResidual, showSeasonality, showTrend]);

    useEffect(() => {
        const getChartsData = async () => {
            setFormLoading(true);

            try {
                // Fetch ACF data
                const acfResult = await fetchACF(
                    mlFlow.dataset_source.source as string,
                    mlFlow.dataset_source.schema_name as string,
                    mlFlow.dataset_source.view_name as string,
                    targetColumn,
                    mlFlow.parameters?.date_column as string
                );
                setAcfData(acfResult);
            } catch (e) {
                if (!axios.isCancel(e)) {
                    console.error('Error fetching ACF data:', e);
                }
            }

            try {
                // Fetch PACF data
                const pacfResult = await fetchPacf(
                    mlFlow.dataset_source.source as string,
                    mlFlow.dataset_source.schema_name as string,
                    mlFlow.dataset_source.view_name as string,
                    targetColumn,
                    mlFlow.parameters?.date_column as string
                );
                setPacfData(pacfResult);
            } catch (e) {
                if (!axios.isCancel(e)) {
                    console.error('Error fetching PACF data:', e);
                }
            }

            try {
                // Fetch STL data
                const stlResult = await fetchSTL(
                    mlFlow.dataset_source.source as string,
                    mlFlow.dataset_source.schema_name as string,
                    mlFlow.dataset_source.view_name as string,
                    targetColumn,
                    mlFlow.parameters?.date_column as string
                );
                setStlData(stlResult);
            } catch (e) {
                if (!axios.isCancel(e)) {
                    console.error('Error fetching STL data:', e);
                }
            }

            setFormLoading(false);
        };

        getChartsData();
    }, [mlFlow.dataset_source, mlFlow.parameters, targetColumn]);

    const createLayout = (yAxisTitle: string, xRange?: number[], yRange?: number[]) => ({
        xaxis: {
            title: {
                text: "Calendar Date",
                font: {
                    color: '#12111C5C',
                    family: 'Work Sans',
                }
            },
            showgrid: false,
            zeroline: false,
            ...(xRange && { range: xRange })
        },
        yaxis: {
            title: {
                text: yAxisTitle,
                font: {
                    color: '#12111C5C',
                    family: 'Work Sans',
                }
            },
            showline: false,
            ...(yRange && { range: yRange })
        },
        shapes: [],
        showlegend: true,
        legend: {
            font: {
                color: '#0D0D1275',
                family: 'Work Sans'
            }
        },
        margin: {
            l: 70,
            r: 10,
            t: 20,
            b: 60
        }
    });

    const chartDetails = useMemo(() => [
        {
            title: "Seasonality Chart",
            description: "Reveals if there are recurring patterns within a specific period (e.g., weekly sales spikes).",
            data: chartsData.seasonality,
            layout: createLayout(`Seasonality - ${targetColumn}`),
            show: showSeasonality,
            legend: "Seasonality"
        },
        {
            title: "Trend Chart",
            description: "Shows the overall direction of your data over time (e.g., increasing customer churn).",
            data: chartsData.trend,
            layout: createLayout(`Trend - ${targetColumn}`),
            show: showTrend,
            legend: "Trend"
        },
        {
            title: "Residual Chart",
            description: "Shows remaining patterns after removing trend and seasonality.",
            data: chartsData.residual,
            layout: createLayout(`Residual - ${targetColumn}`),
            show: showResidual,
            legend: "Residual"
        },
        {
            title: "ACF Chart",
            description: "Autocorrelation function showing correlation at different lags.",
            data: chartsData.acf,
            layout: {
                ...createLayout(`ACF - ${targetColumn}`),
                xaxis: {
                    ...createLayout(`ACF - ${targetColumn}`).xaxis,
                    title: {
                        text: "Values",
                        font: {
                            color: '#12111C5C',
                            family: 'Work Sans',
                        }
                    }
                }
            },
            show: showACF,
            legend: "ACF"
        },
        {
            title: "PACF Chart",
            description: "Partial autocorrelation function for identifying AR order.",
            data: chartsData.pacf,
            layout: {
                ...createLayout(`PACF - ${targetColumn}`, [-1, (pacfData?.length || 10)], [-0.4, 1.2]),
                xaxis: {
                    ...createLayout(`PACF - ${targetColumn}`).xaxis,
                    range: [-1, (pacfData?.length || 10)],
                    title: {
                        text: "Points",
                        font: {
                            color: '#12111C5C',
                            family: 'Work Sans',
                        }
                    }
                }
            },
            show: showPACF,
            legend: "PACF"
        }
    ], [chartsData, targetColumn, pacfData, showSeasonality, showTrend, showResidual, showACF, showPACF]);

    return (
        <div className="mt-4">
            <div className="font-nunito">
                {formLoading ? (
                    <div className="wrapper flex flex-col justify-center items-center">
                        <LoadingCircle color="#4ade80" />
                        <p className="text-center mt-1 text-color-primary font-semibold font-nunito">{`This might take a few minutes, please don't close your browser.`}</p>
                    </div>
                ) : chartsData ? (
                    <>
                        <div className="headermessage mb-6">
                            <div className="headermessage mb-6">
                                <p className="mt-2 text-color-hovered text-2xl font-semibold">
                                    Click below to continue with the next step
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-5 mb-8">
                            {switches.map((item) => (
                                <div key={item.label} className="flex p-1 items-center gap-2">
                                    <div className="flex-none p-1 flex items-center">
                                        <Switch id={item.label} checked={item.checked} onCheckedChange={item.onChange}></Switch>
                                    </div>
                                    <Label htmlFor={item.label} className="cursor-pointer flex-grow p-1 font-semibold text-black">
                                        {item.label}
                                    </Label>
                                </div>
                            ))}
                        </div>
                        <div className="chartscontainer grid grid-cols-1 lg:grid-cols-2 gap-6 ">
                            {chartDetails.map((chart, index) => (
                                <ChartSection 
                                    key={index} 
                                    title={chart.title} 
                                    data={chart.data} 
                                    layout={chart.layout} 
                                    show={chart.show} 
                                />
                            ))}
                            {!showSeasonality && !showTrend && !showResidual && !showACF && !showPACF && (
                                <div className="px-4 py-2 bg-amber-50 border-solid border-[1px] border-amber-700 text-amber-700 font-nunito rounded-sm font-bold w-fit">
                                    Nothing to show!
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col justify-center items-center h-full">
                        <XIcon className="h-8 w-8 text-color-primary" aria-hidden="true" />
                        <p className="font-bold font-nunito">Error loading Charts Data</p>
                        <p className="font-semibold font-nunito">Please go back and try with different params</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SeasonalityAndTrend;
