"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useWizard } from "@/contexts/kimball/KimballContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useWizardPersistence } from "@/hooks/kimball/useWizardPersistence";
import { Loader2 } from "lucide-react";
import { TopNavbar } from "@/components/composed/kimball/TopNavbar";

// PAGES
import { SelectPipelinePage } from "@/components/composed/kimball/phases/acquire/SelectPipelinePage";
import { DataContractsPageEnhanced as DataContractsPage } from "@/components/composed/kimball/phases/acquire/DataContractsPageEnhanced";

import { RunDiscoveryPage } from "@/components/composed/kimball/phases/discover/RunDiscoveryPage";
import { TimeDimensionPage } from "@/components/composed/kimball/phases/discover/TimeDimensionPage";
import { Stage1GeneratePage } from "@/components/composed/kimball/phases/discover/Stage1GeneratePage";
import { Stage2GeneratePage } from "@/components/composed/kimball/phases/discover/Stage2GeneratePage";

import { ERDPage } from "@/components/composed/kimball/phases/model/ERDPage";
import { HierarchiesPage } from "@/components/composed/kimball/phases/model/HierarchiesPage";
import { RecommendationsPage } from "@/components/composed/kimball/phases/model/RecommendationsPage";
import { Stage3GeneratePage } from "@/components/composed/kimball/phases/model/Stage3GeneratePage";
import { Stage4GeneratePage } from "@/components/composed/kimball/phases/model/Stage4GeneratePage";

import { ConfigurePipelinePage } from "@/components/composed/kimball/phases/deploy/ConfigurePipelinePage";
import { ReviewDeployPage } from "@/components/composed/kimball/phases/deploy/ReviewDeployPage";
import { ExecutePipelinePage } from "@/components/composed/kimball/phases/deploy/ExecutePipelinePage";

export type Phase = "acquire" | "discover" | "model" | "deploy";

const routes:any = {
  acquire: {
    "select-pipeline": SelectPipelinePage,
    "data-contracts": DataContractsPage,
  },
  discover: {
    "run-discovery": RunDiscoveryPage,
    "time-dimension": TimeDimensionPage,
    stage1: Stage1GeneratePage,
    stage2: Stage2GeneratePage,
  },
  model: {
    erd: ERDPage,
    hierarchies: HierarchiesPage,
    recommend: RecommendationsPage,
    "stage3-generate": Stage3GeneratePage,
    "stage4-generate": Stage4GeneratePage,
  },
  deploy: {
    configure: ConfigurePipelinePage,
    review: ReviewDeployPage,
    execute: ExecutePipelinePage,
  },
};

function KimballContent() {
  const searchParams = useSearchParams();
  const { currentPhase, currentSubStep, setCurrentPhase, setCurrentSubStep } =
    useWizard();

  useWizardPersistence();

  // URL → context sync
  useEffect(() => {
    const phase = (searchParams.get("phase") as Phase) || "acquire";
    const step = searchParams.get("step") || "select-pipeline";

    if (phase !== currentPhase) setCurrentPhase(phase);
    if (step !== currentSubStep) setCurrentSubStep(step);
  }, [searchParams]);

  const Page =
    routes[currentPhase]?.[currentSubStep] ?? SelectPipelinePage;

  return (
    <>
      <Page />
    </>
  );
}

const queryClient = new QueryClient();

export default function KimballPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin" />
          </div>
        }
      >
        <KimballContent />
      </Suspense>
    </QueryClientProvider>
  );
}
