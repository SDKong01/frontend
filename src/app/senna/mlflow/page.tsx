"use client";
import { useEffect } from "react";
import { useMLFlowContext } from "@/contexts/mlFlow/store";
import dynamic from "next/dynamic";

const MLFlowRenderer = dynamic(() => import("@/features/senna/MLFlowRenderer"), { ssr: false });

export default function NewPage() {
    const { updateSteps } = useMLFlowContext();

    useEffect(() => {
        updateSteps([
            {
                name: "Analysis Type",
                componentKey: "analysis-type",
                status: "current",
                step: 0,
                icon: <span className="text-gray-400">1</span>,
                
            },
            {
                name: "Dataset",
                componentKey: "dataset-selection",
                status: "pending",
                step: 1,
                icon: <span className="text-gray-400">1</span>,
                
            }
        ]);
    }, [updateSteps]);

    return (
        <div>
            <MLFlowRenderer />
        </div>
    );
}