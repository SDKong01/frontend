import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import LoadingCircle from "@/components/ui/LoadingCircle";
import { XIcon } from "lucide-react";
import { AlertCircleIcon, SettingsIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "../../../../hooks";
import { Undo2 } from "lucide-react";
import { fetchBreakpoints, fetchData, fetchMeans } from "@/services/senna/mlFlow";
import { useMLFlowContext } from '@/contexts/mlFlow/store';

const DynamicPlot = dynamic(() => import("@/components/composed/Plot"), {
    ssr: false,
    loading: () => <div>Loading chart...</div>,
});

interface BreakPoint extends Record<string, any> {
    type?: string;
    "Calendar Date"?: string;
}

interface PlotLayout {
    xaxis: {
        tickfont: {
            family: string;
            size: number;
            color: string;
        };
        fixedrange: boolean;
        linecolor: string;
    };
    yaxis: {
        tickfont: {
            family: string;
            size: number;
            color: string;
        };
        fixedrange: boolean;
        linecolor: string;
    };
    margin: {
        b: number;
        l: number;
        r: number;
        t: number;
    };
}

export const staticChartData = [
    {
        x: [
            '2016-01', '2016-06', '2017-01', '2017-06', '2018-01', '2018-06',
            '2019-01', '2019-06', '2020-01', '2020-06', '2021-01', '2021-06',
            '2022-01', '2022-06', '2023-01', '2023-06', '2024-01'
        ],
        y: [
            14500000, 16000000, 19500000, 18000000, 16500000, 19000000,
            20000000, 18500000, 17000000, 19500000, 21000000, 20000000,
            20500000, 19500000, 18000000, 17500000, 19000000
        ],
        type: 'scatter',
        mode: 'lines+markers',
        name: 'trace 1',
        marker: {
            color: 'blue',
            size: 8,
            line: {
                color: 'blue',
                width: 2
            }
        },
        line: {
            color: 'blue',
            width: 2
        }
    },
    {
        x: ['2016-01', '2024-01'],
        y: [17592575, 17592575],
        type: 'scatter',
        mode: 'lines',
        name: 'Mean',
        line: {
            color: 'green',
            width: 2,
            dash: 'dash'
        },
        showlegend: false
    }
];

const BreakpointsDetection = () => {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    const { state, updateMLFlow } = useMLFlowContext();
    const { mlFlow, extraParams } = state;
    const { parameters: selectedParams } = mlFlow;
    const defaultBreakPointsToChange = extraParams?.breakPointsToChange ?? [];
    const [formLoading, setFormLoading] = useState<boolean>(false);
    const [breakPoints, setBreakPoints] = useState<BreakPoint[]>([]);

    const { toast } = useToast();
    const [breakPointsToChange, setBreakPointsToChange] = useState<BreakPoint[]>(defaultBreakPointsToChange);
    const [reset, setReset] = useState<boolean>(false);

    // const [chartData, setChartData] = useState<Record<string, any>[]>([]);
    const [meansData, setMeansData] = useState<Record<string, any>[]>([]);

    const targetColumn = useMemo(() => {
        const params: any = mlFlow.parameters || {};
        return Array.isArray(params.target_columns)
            ? params.target_columns[0]
            : params.target_columns || params.target_column;
    }, [mlFlow.parameters]);

    const loadBreakpoints = async (mounted: boolean) => {
        try {
            const params: any = mlFlow.parameters || {};
            const dateColumn = params.date_column;

            const breakpoints = await fetchBreakpoints(
                mlFlow.dataset_source?.source as string,
                mlFlow.dataset_source?.schema_name as string,
                mlFlow.dataset_source?.view_name as string,
                targetColumn,
                (dateColumn as string) || '',
            );
            if (mounted) {
                setBreakPoints(breakpoints);
            }
        } catch (err) {
            console.error("Error fetching breakpoints", err);
        }
    };

    const loadData = async (mounted: boolean) => {
        try {
            await fetchData(
                mlFlow.dataset_source?.source as string,
                mlFlow.dataset_source?.schema_name as string,
                mlFlow.dataset_source?.view_name as string,
                // breakPointsToChange.length > 0 ? { breakpoints: breakPointsToChange } : {}
            );
            if (mounted) {
                // setChartData(data);
            }
        } catch (err) {
            console.error("Error fetching dataset data", err);
        }
    };

    const loadMeans = async (mounted: boolean) => {
        try {
            const means = await fetchMeans(
                mlFlow.dataset_source?.source as string,
                mlFlow.dataset_source?.schema_name as string,
                mlFlow.dataset_source?.view_name as string,
                targetColumn,
                mlFlow.parameters?.date_column as string,
                // breakPointsToChange.length > 0 ? { breakpoints: breakPointsToChange } : {}
            );
            if (mounted) {
                setMeansData(means);
            }
        } catch (err) {
            console.error("Error fetching means data", err);
        }
    };

    useEffect(() => {
        let mounted = true;

        loadBreakpoints(mounted);
        loadData(mounted);
        loadMeans(mounted);

        return () => {
            mounted = false;
        };
    }, [DEFAULT_SCHEMA, mlFlow.parameters?.dataset_id, mlFlow.parameters?.target_column, mlFlow.parameters?.date_column]);

    //submit for break point adjustment
    const onSubmit = async () => {
        setFormLoading(true);
        let mounted = true;
        try {
            const newDataSource = mlFlow.dataset_source;
            newDataSource.replacements = breakPointsToChange;

            updateMLFlow({
                ...mlFlow,
                dataset_source: newDataSource
            });

            loadData(mounted);
            loadMeans(mounted);

        } catch (error) {
            console.error("Error adjusting data", error);
            toast({
                title: "Error adjusting data",
                type: 'error'
            });
        }
        setFormLoading(false);
        return () => { mounted = false; };
    };


    const onSelectBreakPoint = (breakPoint: BreakPoint) => {
        setBreakPointsToChange(prevBreakPoints => {
            const index = prevBreakPoints.findIndex(bp => bp["Calendar Date"] === breakPoint["Calendar Date"]);
            if (index !== -1) {
                return prevBreakPoints.filter(bp => bp["Calendar Date"] !== breakPoint["Calendar Date"]);
            } else {
                return [...prevBreakPoints, breakPoint];
            }
        });
    }

    function capitalizeFirstLetter(string: string) {
        if (!string) return '';
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    const layout: PlotLayout = {
        xaxis: {
            tickfont: {
                family: 'Inter',
                size: 14,
                color: '#08272C',
            },
            fixedrange: false,
            linecolor: '#12111C5C',
        },
        yaxis: {
            tickfont: {
                family: 'Inter',
                size: 14,
                color: '#1352BF'
            },
            fixedrange: false,
            linecolor: '#12111C5C',
        },
        margin: {
            b: 40,
            l: 40,
            r: 40,
            t: 10
        }
    };

    return (
        <div className="font-nunito">
            {formLoading ? (
                <div className="flex flex-col mt-2 justify-center items-center h-full">
                    <LoadingCircle color="#4ade80" />
                    <p className="mt-2 text-color-primary font-semibold font-nunito">{`This might take a few seconds, please don't close your browser.`}</p>
                </div>
            ) : true ? (
                <>
                    <div className="flex items-center justify-between max-w-5xl w-full">
                        <div className="headermessage mb-4 font-nunito">
                            <h4 className="text-slate-900 font-nunito font-bold text-2xl mb-5">Adjust Break Points</h4>
                            <div className="headermessage mb-6 flex items-center gap-1">
                                <p className="text-slate-600 text-base font-nunito font-medium">
                                    Adjust the Break Points to find the optimal change point,
                                </p>
                                <p className="text-slate-600 text-base font-bold font-nunito">
                                    or continue to Outlier Detection
                                </p>
                            </div>
                        </div>
                        <div>
                            <Button onClick={() => setReset(!reset)} className="font-nunito group text-white bg-slate-900 hover:bg-slate-200 hover:text-slate-700 flex gap-2 font-bold items-center text-xs">
                                Reset
                                <Undo2 className="text-white group-hover:text-slate-700" />
                            </Button>
                        </div>
                    </div>

                    <div className="chartscontainer max-w-5xl w-full ">
                        <div className="wrapper ">
                            <div className="fixbreakpointcontainer">
                                {breakPoints && breakPoints.length > 0 ? (
                                    <>
                                        <div className="checkboxes">
                                            <div className="grid grid-cols-2 mb-8">
                                                {breakPoints.map((breakPoint, index) => {
                                                    return (
                                                        <div className="flex items-center gap-2" key={index}>
                                                            <div className="flex-none flex">
                                                                <Switch
                                                                    key={index}
                                                                    id={`breakpoint_${index}`}
                                                                    name={`breakpoint_${index}`}
                                                                    className="mb-0 text-sm text-black"
                                                                    checked={breakPointsToChange.some(bp => bp["Calendar Date"] === breakPoint["Calendar Date"])}
                                                                    onCheckedChange={() => onSelectBreakPoint(breakPoint)}
                                                                />
                                                            </div>
                                                            <div className="flex-grow">
                                                                <Label htmlFor={`breakpoint_${index}`} className="cursor-pointer font-nunito text-black font-semibold text-sm">
                                                                    {`${capitalizeFirstLetter(breakPoint?.type || '')} at ${breakPoint[(selectedParams as any)?.params?.date_col || 'date']}`}
                                                                </Label>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                <Button
                                                    onClick={onSubmit}
                                                    className={`font-nunito text-green-700 h-fit text-sm flex items-center ml-auto gap-2 py-2 px-4 border-none ${breakPointsToChange.length > 0 ? 'text-green-700 bg-green-100 hover:text-green-700 hover:bg-green-200' : 'text-slate-400 bg-slate-200 hover:bg-slate-200'}  border rounded-lg font-semibold w-min`}
                                                    disabled={formLoading || breakPointsToChange.length <= 0}>
                                                    {formLoading ? (
                                                        <LoadingCircle color="#ffffff" />
                                                    ) : (
                                                        <>
                                                            <p className="text-sm">Fix Break Points</p>
                                                            <SettingsIcon className={` ${breakPointsToChange.length > 0 ? 'text-green-700' : 'text-slate-400'}`} />
                                                        </>

                                                    )}
                                                </Button >
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="font-nunito border-[1px] flex items-center gap-3 w-fit my-8 bg-amber-50 text-amber-700 text-xs border-solid border-amber-200 py-2 px-3">
                                        <AlertCircleIcon className="text-amber-700" />  No breakpoints found
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="pt-8 border-t-[1px] border-solid border-slate-200 mb-6">
                            <div className="font-nunito flex items-center mb-[14px] justify-between">
                                <div>
                                    <h6 className="text-slate-900 text-lg font-semibold">Potential Structural Break Points</h6>
                                </div>
                                <div className="flex items-center gap-6">
                                    <p className="text-slate-600 text-sm flex items-center gap-3">
                                        <span className="border-[2px] border-blue-600 border-solid h-2 w-2 block bg-white rounded-md"></span>
                                        {mlFlow.parameters?.target_col as string}
                                    </p>
                                    {meansData.length && meansData.length > 1 && (
                                        <p className="text-slate-600 text-sm flex items-center gap-3">
                                            <span className=" h-2 w-2 block bg-red rounded-md"></span>
                                            Break Point
                                        </p>
                                    )}
                                    {meansData.length == 1 && (
                                        <p className="text-slate-600 text-sm flex items-center gap-3">
                                            <span className=" h-2 w-2 block bg-green-700 rounded-md"></span>
                                            Adjusted Break Point
                                        </p>
                                    )}

                                </div>
                            </div>
                            {/* <p className="text-slate-400 text-sm font-nunito font-semibold">These markers indicate potential points in your data where the underlying trend or pattern might have abruptly changed.</p> */}
                        </div>
                        <div className="chartwrapper">
                            <DynamicPlot
                                data={staticChartData}
                                layout={layout}
                            />
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex flex-col justify-center items-center h-full">
                    <XIcon
                        className="h-8 w-8 text-color-primary"
                        aria-hidden="true"
                    />
                    <p className="font-bold font-nunito">Error loading Charts Data</p>
                    <p className="font-semibold font-nunito">Please go back and try with different params</p>
                </div>
            )}
        </div>
    );
};

export default BreakpointsDetection;
