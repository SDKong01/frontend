import { useState} from "react";
import { useRouter } from "next/navigation";
import { usePipelineContext } from "@/contexts/dataPipeline";
import StepProvider from "@/components/layouts/FooterNextBackButtons";
import { updatePipelineService, deployPipelineService } from "@/services/kimball_legacy/pipeline";
import { CreatePipelineAnimation } from "@/components/composed/kimball_legacy/CreatingPipelineAnimation";


export const LoadGold: React.FC = () => {
    const router = useRouter();
    const { state, dispatch } = usePipelineContext();
    const { pipeline } = state;
    const [fileName, setFileName] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isKcube, setIsKcube] = useState<boolean>(false);
    const [isSchedule, setIsSchedule] = useState<boolean>(false);
    const [configData, setConfigData] = useState<Record<string, any>>({
        pipeline_name: pipeline?.name || "",
        schedule: "",
        trigger: "manual",
        ktable_name: "",
        kcube_name: "",
    });
    const [startAnimation, setStartAnimation] = useState<boolean>(false);

    // const handleNextStep = () => {
    //     setIsLoading(true);
    //     updatePipelineService(pipeline.id, {
    //         name: configData.pipeline_name,
    //         config: configData,
    //     }).then((updatedPipeline) => {
    //         return;
    //     });
    //     setTimeout(() => {
    //         setIsLoading(false);
    //         router.push("/ktables");
    //     }, 9000);
    // };

    const handleNextStep = () => {
        // const maxStepId = pipeline.steps.reduce((max: number, step: { id: any; }) => Math.max(max, step.id ?? 0), 0);
        // const newId = maxStepId + 1;
        // const runStep = {
        //         id: newId,
        //         type: "deploy:demo_version",
        //         params: {
        //             ktable_name: configData.ktable_name,
        //             kcube_name: isKcube ? configData.kcube_name : null,
        //         }
        //     };
        updatePipelineService(pipeline.id, {
            name: configData.pipeline_name,
            config: configData,
            steps: []
        }).then(updatedPipeline => {
            deployPipelineService(pipeline.id);
        });
        router.push("/kimball/pipeline");
        // setIsLoading(true);
        // setStartAnimation(true);
    };

    const onFinishAnimation = () => {
        setIsLoading(false);
        router.push("/kimball/pipeline");
    }

    const handleBackStep = () => {
        dispatch({ type: "BACK_BUTTON" });
    };

    const onChangeConfigData = (key: string, value: any) => {
        setConfigData((prev) => ({
            ...prev,
            [key]: value,
        }));
    }

    return (
        <>
            {startAnimation ? (
                <div className="w-full flex flex-col items-center justify-center h-[70vh]">
                    <CreatePipelineAnimation onComplete={onFinishAnimation} startAnimation={startAnimation} />
                </div>
            ) :
                (
                    <div className="mt-10 p-5 text-gray-800">
                        <h2 className=" text-gray-800  text-4xl font-semibold">Pipeline Properties</h2>
                        <div className="grid grid-cols-7 mt-10 w-[70%] items-center gap-4">
                            <div className="">
                                <label className="text-gray-800">Pipeline Name:</label>
                            </div>
                            <div className="col-span-6">
                                <input
                                    type="text"
                                    id="pipeline-name"
                                    name="pipeline-name"
                                    value={configData.pipeline_name}
                                    onChange={(e) => onChangeConfigData("pipeline_name", e.target.value)}
                                    className="border border-gray-300 rounded-md p-2 w-full mb-4 bg-white"
                                    placeholder={pipeline?.name || "Enter Pipeline Name"}
                                />
                            </div>

                            <div className="">
                                <label className="text-gray-800">Schedule:</label>
                            </div>
                            <div className="col-span-6 flex items-center">
                                <input
                                    type="checkbox"
                                    id="schedule-checkbox"
                                    checked={isSchedule}
                                    onChange={(e) => setIsSchedule(e.target.checked)}
                                    className="mr-2"
                                />
                            </div>
                            {isSchedule && (
                                <>
                                    <div className="">
                                        <label className="text-gray-800">Schedule Pipeline:</label>
                                    </div>
                                    <div className="col-span-6">
                                        <select
                                            id="file-select"
                                            className="border border-gray-300 rounded-md p-2 w-full mb-4 bg-white"
                                            value={fileName}
                                            onChange={(e) => setFileName(e.target.value)}
                                            disabled={false}
                                        >
                                            <option key={"every hour"} value={"every hour"}>
                                                Every Hour
                                            </option>
                                            <option key={"every day"} value={"every day"}>
                                                Every Day
                                            </option>
                                            <option key={"every week"} value={"every week"}>
                                                Every Week
                                            </option>
                                        </select>
                                    </div>

                                </>
                            )}

                            <div className="">
                                <label className="text-gray-800">Trigger Pipeline:</label>
                            </div>
                            <div className="col-span-6">
                                <select
                                    id="file-select"
                                    value={fileName}
                                    className="border border-gray-300 rounded-md p-2 w-full mb-4 bg-white"
                                    onChange={(e) => setFileName(e.target.value)}
                                    disabled={false}
                                >
                                    <option key={"manual"} value={"manual"}>
                                        Manual
                                    </option>
                                    <option key={"cronjob"} value={"cronjob"}>
                                        Cron Job
                                    </option>
                                    <option key={"webhook"} value={"webhook"}>
                                        Webhook
                                    </option>

                                </select>
                            </div>
                            <div className="">
                                <label className="text-gray-800">K-Table Name:</label>
                            </div>
                            <div className="col-span-6">
                                <input
                                    type="text"
                                    id="ktable-name"
                                    className="border border-gray-300 rounded-md p-2 w-full mb-4 bg-white"
                                    placeholder="Enter Ktable Name"
                                    onChange={(e) => onChangeConfigData("ktable_name", e.target.value)}
                                />
                            </div>
                            <div className="">
                                <label className="text-gray-800">Create K-Cube:</label>
                            </div>
                            <div className="col-span-6 flex items-center">
                                <input
                                    type="checkbox"
                                    id="kcube-checkbox"
                                    checked={isKcube}
                                    onChange={(e) => setIsKcube(e.target.checked)}
                                    className="mr-2"
                                />
                            </div>
                            {isKcube && (
                                <>
                                    <div className="">
                                        <label className="text-gray-800">K-Cube Name:</label>
                                    </div>
                                    <div className="col-span-6">
                                        <input
                                            type="text"
                                            id="kcube-name"
                                            className="border border-gray-300 rounded-md p-2 w-full mb-4 bg-white"
                                            placeholder="Enter K-Cube Name"
                                            onChange={(e) => onChangeConfigData("kcube_name", e.target.value)}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                        <div>
                            <StepProvider
                                onClickBack={handleBackStep}
                                onClickNext={handleNextStep}
                            />
                        </div>
                    </div>
                )
            }
        </>

    );
}