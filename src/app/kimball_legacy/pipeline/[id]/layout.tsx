"use client";
import StepperLayout from "@/components/layouts/KimballStepperLayout";
import { PipelineProvider } from "@/contexts/dataPipeline";
import { ConnAppProvider } from "@/features/kimball_legacy/acquire/contexts/newConnContext";



export default function PipelinesLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <PipelineProvider>
            <StepperLayout>
                <ConnAppProvider>
                    {children}
                </ConnAppProvider>
            </StepperLayout>
        </PipelineProvider>
    );
}
export const dynamic = "force-dynamic";