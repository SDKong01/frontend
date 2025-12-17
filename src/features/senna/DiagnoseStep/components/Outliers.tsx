import { useEffect, useState, useMemo } from "react";
import LoadingCircle from "@/components/ui/LoadingCircle";
import { XIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { AlertCircleIcon, SettingsIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "../../../../hooks";
import { Undo2 } from "lucide-react";
import { fetchData, fetchOutliers } from "@/services/senna/mlFlow";
import { useMLFlowContext } from '@/contexts/mlFlow/store';
const DynamicPlot = dynamic(() => import("@/components/composed/Plot"), {
    ssr: false,
    loading: () => <div>Loading chart...</div>,
});

interface Outlier extends Record<string, any> {
    "Calendar Date"?: string;
}

interface AxisProp {
    tickfont: {
        family: string;
        size: number;
        color: string;
    };
    type: string;
    range: (string[] | number[]);
    autorange: boolean;
    fixedrange: boolean;
    linecolor: string;
}

interface PlotLayout {
    xaxis: AxisProp;
    yaxis: AxisProp;
    margin: {
        b: number;
        l: number;
        r: number;
        t: number;
    };
}

const OutlierDetection = () => {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    const { state, updateMLFlow } = useMLFlowContext();
    const { mlFlow, extraParams } = state;
    const [formLoading, setFormLoading] = useState<boolean>(false);
    const [chartsData, setChartsData] = useState<Record<string, any>[] | null>(null);
    const [outlierOptions, setOutlierOptions] = useState<Outlier[]>([]);


    const { toast } = useToast();
    const defaultOutliersChoosen = extraParams?.outliersChoosen ?? [];
    const [reset, setReset] = useState<boolean>(false);
    const [outliersChoosen, setOutliersChoosen] = useState<Outlier[]>(defaultOutliersChoosen);
    //when component mounts, get chart data

    const targetColumn = useMemo(() => {
        const params: any = mlFlow.parameters || {};
        return Array.isArray(params.target_columns)
            ? params.target_columns[0]
            : params.target_columns || params.target_column;
    }, [mlFlow.parameters]);

    const loadData = async (mounted: boolean) => {
        try {
            const data = await fetchData(
                mlFlow.dataset_source?.source as string,
                mlFlow.dataset_source?.schema_name as string,
                mlFlow.dataset_source?.view_name as string
            );
            if (mounted) {
                setChartsData(data);
            }
        } catch (err) {
            console.error("Error fetching dataset data", err);
        }
    };

    const loadOutliers = async (mounted: boolean) => {
        try {
            const outliers = await fetchOutliers(
                mlFlow.dataset_source?.source as string,
                mlFlow.dataset_source?.schema_name as string,
                mlFlow.dataset_source?.view_name as string,
                targetColumn,
                mlFlow.parameters?.date_column as string
            );
            if (mounted) {
                setOutlierOptions(outliers);
            }
        } catch (err) {
            console.error("Error fetching outliers", err);
        }
    };

    useEffect(() => {
        let mounted = true;

        loadOutliers(mounted);
        loadData(mounted);

        return () => {
            mounted = false;
        };
    }, [DEFAULT_SCHEMA, mlFlow.parameters?.dataset_id, mlFlow.parameters?.target_col, mlFlow.parameters?.date_col]);


    const onSubmit = async () => {
        setFormLoading(true);
        let mounted = true;
        try {
            const newDataSource = mlFlow.dataset_source;
            newDataSource.replacements = outliersChoosen;

            updateMLFlow({
                ...mlFlow,
                dataset_source: newDataSource
            });

            loadData(mounted);
            loadOutliers(mounted);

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


    const onSelectOutliers = (outlier: Outlier) => {
        setOutliersChoosen(prevOutliers => {
            const index = prevOutliers.findIndex(ol => ol["Calendar Date"] === outlier["Calendar Date"]);
            if (index !== -1) {
                return prevOutliers.filter(ol => ol["Calendar Date"] !== outlier["Calendar Date"]);
            } else {
                return [...prevOutliers, outlier];
            }
        });
    }

    const onClickReset = () => {
        setReset(!reset);
    }

    const layout: PlotLayout = {
        "xaxis": {
            "tickfont": {
                "family": "Inter",
                "size": 14,
                "color": "#08272C"
            },
            "fixedrange": false,
            "linecolor": "#12111C5C",
            "type": "date",
            "range": [
                "2015-12-11 18:46:28.7566",
                "2024-06-21 05:13:31.2434"
            ],
            "autorange": true
        },
        "yaxis": {
            "tickfont": {
                "family": "Inter",
                "size": 14,
                "color": "#1352BF"
            },
            "fixedrange": false,
            "linecolor": "#12111C5C",
            "type": "linear",
            "range": [
                13181116.058571434,
                21787089.041428566
            ],
            "autorange": true
        },
        "margin": {
            "b": 40,
            "l": 40,
            "r": 40,
            "t": 10
        }
    };

    const mockData = [
        {
            "type": "scatter",
            "mode": "lines+markers",
            "marker": {
                "color": "white",
                "size": 8,
                "line": {
                    "color": "#1352BF",
                    "width": 1
                }
            },
            "line": {
                "color": "#1352BF",
                "width": 1
            },
            "showlegend": false,
            "hoverinfo": "x+y",
            "hovertemplate": "<b>Date:</b> %{x}<br><b>Value:</b> %{y}<br>",
            "x": [
                "2016-06-01",
                "2016-07-01",
                "2016-08-01",
                "2016-09-01",
                "2016-10-01",
                "2016-11-01",
                "2016-12-01",
                "2017-01-01",
                "2017-02-01",
                "2017-03-01",
                "2017-04-01",
                "2017-05-01",
                "2017-06-01",
                "2017-07-01",
                "2017-08-01",
                "2017-09-01",
                "2017-10-01",
                "2017-11-01",
                "2017-12-01",
                "2018-01-01",
                "2018-02-01",
                "2018-03-01",
                "2018-04-01",
                "2018-05-01",
                "2018-06-01",
                "2018-07-01",
                "2018-08-01",
                "2018-09-01",
                "2018-10-01",
                "2018-11-01",
                "2018-12-01",
                "2019-01-01",
                "2019-02-01",
                "2019-03-01",
                "2019-04-01",
                "2019-05-01",
                "2019-06-01",
                "2019-07-01",
                "2019-08-01",
                "2019-09-01",
                "2019-10-01",
                "2019-11-01",
                "2019-12-01",
                "2020-01-01",
                "2020-02-01",
                "2020-03-01",
                "2020-04-01",
                "2020-05-01",
                "2020-06-01",
                "2020-07-01",
                "2020-08-01",
                "2020-09-01",
                "2020-10-01",
                "2020-11-01",
                "2020-12-01",
                "2021-01-01",
                "2021-02-01",
                "2021-03-01",
                "2021-04-01",
                "2021-05-01",
                "2021-06-01",
                "2021-07-01",
                "2021-08-01",
                "2021-09-01",
                "2021-10-01",
                "2021-11-01",
                "2021-12-01",
                "2022-01-01",
                "2022-02-01",
                "2022-03-01",
                "2022-04-01",
                "2022-05-01",
                "2022-06-01",
                "2022-07-01",
                "2022-08-01",
                "2022-09-01",
                "2022-10-01",
                "2022-11-01",
                "2022-12-01",
                "2023-01-01",
                "2023-02-01",
                "2023-03-01",
                "2023-04-01",
                "2023-05-01",
                "2023-06-01",
                "2023-07-01",
                "2023-08-01",
                "2023-09-01",
                "2023-10-01",
                "2023-11-01",
                "2023-12-01",
                "2024-01-01"
            ],
            "y": [
                17303297.910000004,
                19094435.609999985,
                18242696.530000016,
                16550621.690000014,
                16250577.230000008,
                19947972.030000016,
                19273286.789999958,
                15595286.699999979,
                14805989.080000015,
                15567741.169999992,
                14685823.999999983,
                17772127.080000006,
                14964943.26000002,
                17814850.65999999,
                17156098.000000007,
                15642092.560000008,
                17111827.54,
                18498938.61,
                16577819.089999974,
                14983209.210000027,
                13998544.379999978,
                13978761.89999997,
                15942781.410000002,
                17567284.320000008,
                16225019.669999994,
                17103171.839999977,
                17304279.239999995,
                15397984.549999986,
                18654034.74999998,
                15317904.84,
                16396421.66000002,
                16145366.110000007,
                13949177.289999986,
                16988094.83999999,
                16226562.580000004,
                18047677.059999995,
                16012354.440000005,
                16550749.400000002,
                18178215.770000022,
                15556331.810000008,
                16408578.410000024,
                19463599.08000001,
                15803065.080000026,
                17241881.66000002,
                13718989.370000005,
                17130661.53000002,
                14964253.429999998,
                15769357.549999993,
                16404827.340000018,
                17792114.93999999,
                16142734.82000001,
                17873559.260000017,
                16988708.090000004,
                17696940.43,
                18161230.39999998,
                20879654.200000007,
                19129264.16000002,
                20969782.360000014,
                20077336.87999999,
                21077950.39,
                21249215.729999997,
                21167170.73000002,
                19201226.489999995,
                17041001.440000005,
                17272597.029999983,
                16867131.860000003,
                17754936.959999982,
                17444291.689999986,
                16031420.759999983,
                19424222.82,
                18830904.469999984,
                20481950.23000003,
                17409986.850000013,
                18227094.739999983,
                21236364.08000004,
                17271167.059999987,
                20345397.990000002,
                18705263.420000017,
                16738785.079999985,
                21051209.709999986,
                16933922.64,
                19687198.070000004,
                20886477.540000018,
                19039235.660000045,
                18595599.389999997,
                19001784.569999993,
                18953794.020000003,
                16619628.75,
                20142192.63999998,
                18293046.359999992,
                20012963.6,
                19524901.14
            ]
        },
        {
            "type": "scatter",
            "mode": "markers",
            "marker": {
                "color": "red",
                "size": 8,
                "line": {
                    "color": "#1352BF",
                    "width": 1
                }
            },
            "showlegend": false,
            "hoverinfo": "x+y",
            "hovertemplate": "<b>Date:</b> %{x}<br><b>Value:</b> %{y}<br>",
            "x": [
                "2017-10-01",
                "2018-10-01",
                "2018-11-01",
                "2019-11-01",
                "2020-05-01",
                "2021-06-01",
                "2022-08-01",
                "2022-12-01"
            ],
            "y": [
                17111827.54,
                18654034.74999998,
                15317904.84,
                19463599.08000001,
                15769357.549999993,
                21249215.729999997,
                21236364.08000004,
                16738785.079999985
            ]
        },
        {
            "type": "scatter",
            "mode": "markers",
            "marker": {
                "color": "green",
                "size": 8,
                "line": {
                    "color": "#1352BF",
                    "width": 1
                }
            },
            "showlegend": false,
            "hoverinfo": "x+y",
            "hovertemplate": "<b>Date:</b> %{x}<br><b>Value:</b> %{y}<br>"
        }
    ];

    return (
        <div className="mt-4 font-nunito">
            {formLoading ? (
                <div className="flex flex-col mt-2 justify-center items-center h-full">
                    <LoadingCircle color="#4ade80" />
                    <p className="mt-2 text-color-primary font-semibold font-nunito ">{`This might take a few minutes, please don't close your browser.`}</p>
                </div>
            ) : chartsData ? (
                <>
                    <div className="flex items-center justify-between max-w-5xl w-full">
                        <div className="headermessage mb-6 font-nunito">
                            <h4 className="text-slate-900 font-nunito font-bold	text-2xl mb-[14px]">
                                Adjust Outliers
                            </h4>
                            <div className="headermessage mb-6 flex items-center">
                                <p className="text-slate-900 text-base font-nunito font-medium">
                                    Select Outliers to fix or continue to Evaluate Features.
                                </p>
                            </div>
                        </div>
                        <div>
                            <Button onClick={onClickReset} className="font-nunito group text-white bg-slate-900 hover:bg-slate-200 hover:text-slate-700 flex gap-2 font-bold items-center text-xs">
                                Reset
                                <Undo2 className="text-white group-hover:text-slate-700" />
                            </Button>
                        </div>
                    </div>
                    <div className="chartscontainer max-w-5xl w-full font-nunito">
                        <div className="fixbreakpointcontainer">
                            {outlierOptions.length > 0 ? (
                                <>
                                    <div className="grid grid-cols-2 mb-8">
                                        <div>
                                            {outlierOptions.map((outlier, index) => {
                                                return (
                                                    <div className="flex p-1 items-center" key={index}>
                                                        <div className="flex-none p-1 flex">
                                                            <Switch
                                                                key={index}
                                                                id={`outlier_${index}`}
                                                                name={`outlier_${index}`}
                                                                checked={outliersChoosen.some(ol => ol["Calendar Date"] === outlier["Calendar Date"])}
                                                                onCheckedChange={() => onSelectOutliers(outlier)}
                                                            />
                                                        </div>
                                                        <Label htmlFor={`outlier_${index}`} className="cursor-pointer flex-grow p-2 text-black font-semibold">
                                                            {`Outlier at ${outlier[(mlFlow.parameters as any)?.date_col || 'date']}`}
                                                        </Label>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        <Button className={`font-nunito text-green-700 h-fit text-sm flex items-center ml-auto gap-2 py-2 px-4 border-none ${outliersChoosen.length > 0 ? 'text-green-700 bg-green-100 hover:text-green-700 hover:bg-green-200' : 'text-slate-400 bg-slate-200 hover:bg-slate-200'}  border  
                        text-sm rounded-lg font-semibold w-min`}
                                            disabled={formLoading || outliersChoosen.length <= 0}
                                            onClick={onSubmit}
                                        >
                                            {formLoading ? (
                                                <LoadingCircle color="#ffffff" />
                                            ) : (
                                                <>
                                                    <p>Fix Outliers</p>
                                                    <SettingsIcon className={`${outliersChoosen.length > 0 ? 'text-green-700' : ' text-slate-400'}`} />
                                                </>

                                            )}
                                        </Button >
                                    </div>
                                    <div className="pt-8 border-t-[1px] border-solid border-slate-200 mb-6">
                                        <div className="font-nunito flex items-center mb-[14px] justify-between">
                                            <div>
                                                <h6 className="text-slate-900 text-lg font-semibold">Potential Outliers</h6>
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <p className="text-slate-600 text-sm flex items-center gap-3 font-semibold">
                                                    <span className="border-[2px] border-blue-600 border-solid h-2 w-2 block bg-white rounded-md">
                                                    </span> {mlFlow.parameters.target_col as string}</p>

                                                <p className="text-slate-600 text-sm flex items-center gap-3">
                                                    <span className=" h-2 w-2 block bg-red rounded-md"></span>
                                                    Outliers
                                                </p>

                                                <p className="text-slate-600 text-sm flex items-center gap-3">
                                                    <span className=" h-2 w-2 block bg-green-700 rounded-md"></span>
                                                    Adjusted Outliers
                                                </p>
                                            </div>
                                        </div>
                                        {/* <p className="text-slate-400 text-sm font-nunito font-semibold">These markers indicate potential points in your data where the underlying trend or pattern might have abruptly changed.</p> */}
                                    </div>
                                    {/* </form> */}
                                </>
                            ) : (
                                <div className="font-nunito border-[1px] flex items-center gap-3 w-fit my-8 bg-amber-50 text-amber-700 text-xs border-solid border-amber-200 py-2 px-3">
                                    <AlertCircleIcon className="text-amber-700" />  No breakpoints found
                                </div>
                            )}
                        </div>
                        <div className="">
                            <DynamicPlot
                                data={mockData}
                                layout={layout}
                            />
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex flex-col justify-center items-center h-full font-nunito">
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

export default OutlierDetection;
