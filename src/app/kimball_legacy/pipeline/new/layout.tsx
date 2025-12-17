"use client";
import StepperLayout from "@/components/layouts/KimballStepperLayout";
import { PipelineProvider } from "@/contexts/dataPipeline";


export default function PipelinesLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="py-6">
        <PipelineProvider>
            <StepperLayout>
                {children}
            </StepperLayout>
        </PipelineProvider>
        </div>
    );
}
export const dynamic = "force-dynamic";