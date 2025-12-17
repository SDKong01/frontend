import { useEffect, useState } from "react";
import PipelineCardComponent from "@/components/composed/kimball_legacy/CardPipeline";
import { useRouter } from "next/navigation";
import { listPipelinesService, triggerPipelineService } from "@/services/kimball_legacy/pipeline";
import { ListPipelines } from "@/types/dataPipeline";
import RunAnimationDialog from "../dialogs/RunAnimation";

export default function PipelinesListing() {
    const router = useRouter();
    const [pipelines, setPipelines] = useState<ListPipelines[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    useEffect(() => {
        const fetchPipelines = async () => {
            try {
                const response = await listPipelinesService();
                setPipelines(response.items);
            } catch (error) {
                console.error("Error fetching pipelines:", error);
            }
        };
        fetchPipelines();
    }, []);

    const handleEdit = (id: string) => {
        router.push(`/pipelines/${id}`);
    };

    const handleRun = async (dag_id: string) => {
        if (process.env.NEXT_PUBLIC_IS_DEMO === 'true') {
            setIsDialogOpen(true);
        } else {
            try {
                setIsDialogOpen(true);
                await triggerPipelineService(dag_id);
                // alert("Pipeline triggered successfully");
            } catch (error) {
                console.error("Error triggering pipeline:", error);
            }
        }

    }

    return (
        <>
            <RunAnimationDialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} />
            <div className="w-full">
                <div className="flex flex-col gap-4">
                    {pipelines.length > 0 && pipelines.map((pipeline, index) => (
                        <div
                            key={index}
                            className={`rounded-3xl`}
                        >
                            <div>
                                <PipelineCardComponent
                                    {...pipeline}
                                    onClickRun={() => handleRun(pipeline.dag_id)}
                                    onClickHistory={() => console.log("History", pipeline.id)}
                                    onClickEdit={() => handleEdit(pipeline.id)}
                                />
                            </div>
                        </div>
                    ))}
                    {pipelines.length === 0 && (
                        <div className="text-center py-8 text-slate-400">
                            No pipelines found
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}