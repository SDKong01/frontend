"use client";

import { useWizard, type Phase } from "@/contexts/kimball/KimballContext";
import { cn } from "@/lib/utils";
import { Box, Calendar, Check, CheckCircle2, Code, Database, Download, FileText, GitBranch, Lightbulb, Network, Search, Settings, Sparkles, Target, Zap } from "lucide-react";
import React from "react";
import { TopNavbar } from "./TopNavbar";

interface SidebarItem {
  id: string;
  label: string;
  phase: Phase;
  subStep: string;
  icon: any;
}

interface SidebarItemWithMeta extends SidebarItem {
  title: string;
  description: string;
}

const sidebarItems: Record<Phase, SidebarItemWithMeta[]> = {
  acquire: [
    {
      id: "acquire-select",
      label: "Pipeline",
      title: "Pipeline",
      description: "Create new or select existing pipeline",
      phase: "acquire",
      subStep: "select-pipeline",
      icon: Database,
    },
    {
      id: "acquire-contracts",
      label: "Acquisition",
      title: "Acquisition",
      description: "Explore sources and create data contracts",
      phase: "acquire",
      subStep: "data-contracts",
      icon: FileText,
    },
  ],
  discover: [
    {
      id: "discover-run",
      label: "Discovery",
      title: "Discovery",
      description: "AI-powered metadata analysis and type inference",
      phase: "discover",
      subStep: "run-discovery",
      icon: Sparkles,
    },
    {
      id: "discover-time",
      label: "Calendar",
      title: "Calendar",
      description: "Generate time dimension table",
      phase: "discover",
      subStep: "time-dimension",
      icon: Calendar,
    },
    {
      id: "discover-stage1",
      label: "Stage1",
      title: "Stage1",
      description: "Bronze → Silver typed transformations",
      phase: "discover",
      subStep: "stage1",
      icon: Code,
    },
    {
      id: "discover-stage2",
      label: "Stage2",
      title: "Stage2",
      description: "Silver CDC layer transformations",
      phase: "discover",
      subStep: "stage2",
      icon: Code,
    },
  ],
  model: [
    {
      id: "model-erd",
      label: "ERD",
      title: "ERD",
      description: "Entity relationship diagram",
      phase: "model",
      subStep: "erd",
      icon: Network,
    },
    {
      id: "model-hierarchies",
      label: "Hierarchies",
      title: "Hierarchies",
      description: "OLAP drill-down hierarchies",
      phase: "model",
      subStep: "hierarchies",
      icon: GitBranch,
    },
    {
      id: "model-recommend",
      label: "Recommendations",
      title: "Recommendations",
      description: "Star schema classification",
      phase: "model",
      subStep: "recommend",
      icon: Lightbulb,
    },
    {
      id: "model-stage3",
      label: "Stage3",
      title: "Stage3",
      description: "Silver → Gold dimensional model",
      phase: "model",
      subStep: "stage3-generate",
      icon: Code,
    },
    {
      id: "model-stage4",
      label: "Stage4",
      title: "Stage4",
      description: "Gold → K-Tables denormalized",
      phase: "model",
      subStep: "stage4-generate",
      icon: Code,
    },
  ],
  deploy: [
    {
      id: "deploy-configure",
      label: "Configure",
      title: "Configure",
      description: "Pipeline settings and schedule",
      phase: "deploy",
      subStep: "configure",
      icon: Settings,
    },
    {
      id: "deploy-review",
      label: "Review",
      title: "Review",
      description: "Verify configuration",
      phase: "deploy",
      subStep: "review",
      icon: CheckCircle2,
    },
    {
      id: "deploy-execute",
      label: "Execute",
      title: "Execute",
      description: "Run complete pipeline",
      phase: "deploy",
      subStep: "execute",
      icon: Zap,
    },
  ],
};

// Phase descriptions
const phaseDescriptions: Record<Phase, string> = {
  acquire: "Connect to data sources and ingest raw data into Bronze layer",
  discover: "Analyze metadata, infer types, and create Silver transformations",
  model: "Design dimensional model and create Gold analytics layer",
  deploy: "Configure, deploy, and execute your complete data pipeline",
};

const stageConfig = [
  { id: "acquire", label: "Acquire", icon: Download, color: "blue" },
  { id: "discover", label: "Discover", icon: Search, color: "green" },
  { id: "model", label: "Model", icon: Target, color: "purple" },
  { id: "deploy", label: "Deploy", icon: Box, color: "orange" },
];

export function KimballLayout({ children }: { children: React.ReactNode }) {
  const { currentPhase, currentSubStep, goToStep, pipelineId, isStepComplete } = useWizard();
  const currentSidebarItems = sidebarItems[currentPhase];
  const currentStageIndex = stageConfig.findIndex(s => s.id === currentPhase);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <TopNavbar currentPage="pipeline-studio" />
      {/* Stage Progress Indicator */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {stageConfig.map((stage, index) => {
              const Icon = stage.icon;
              const isActive = stage.id === currentPhase;
              const isCompleted = index < currentStageIndex;
              const isLast = index === stageConfig.length - 1;

              return (
                <React.Fragment key={stage.id}>
                  <button
                    onClick={() => {
                      const firstSubStep = sidebarItems[stage.id as Phase][0].subStep;
                      goToStep(stage.id as Phase, firstSubStep);
                    }}
                    className="flex flex-col items-center gap-2 flex-1 group"
                  >
                    <div
                      className={cn(
                        "w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all",
                        isActive && "bg-blue-600 border-blue-600 shadow-lg ring-4 ring-blue-200",
                        isCompleted && !isActive && "bg-green-500 border-green-500",
                        !isActive && !isCompleted && "bg-gray-100 border-gray-300"
                      )}
                    >
                      {isCompleted ? <Check className="w-6 h-6 text-white" /> : <Icon className={cn("w-6 h-6", isActive ? "text-white" : "text-gray-400")} />}
                    </div>
                    <div className="text-center">
                      <div className={cn("text-sm font-semibold", isActive ? "text-blue-600" : "text-gray-600")}>{stage.label}</div>
                    </div>
                  </button>

                  {!isLast && <div className={cn("h-0.5 w-full mx-4", isCompleted ? "bg-green-500" : "bg-gray-300")} />}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pipeline Context Bar */}
      {pipelineId && (
        <div className="bg-blue-600 text-white">
          <div className="max-w-7xl mx-auto px-6 py-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Pipeline ID:</span>
              <span className="px-2 py-0.5 bg-white/20 rounded text-sm font-mono">{pipelineId}</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex">
        {/* Left Sidebar - Wider with step numbers */}
        <aside className="w-80 bg-white border-r shadow-sm">
          <div className="p-6">
            <h3 className="text-lg font-bold text-gray-900 capitalize">{currentPhase}</h3>
            <p className="text-xs text-gray-600 mt-1 mb-6 leading-relaxed">{phaseDescriptions[currentPhase]}</p>
            <nav className="space-y-2">
              {currentSidebarItems.map((item, index) => {
                const isActive = item.subStep === currentSubStep;
                const isComplete = isStepComplete(item.id);
                const Icon = item.icon;
                const stepNumber = index + 1;

                return (
                  <button
                    key={item.id}
                    onClick={() => goToStep(item.phase, item.subStep)}
                    className={cn("w-full text-left px-4 py-3 text-sm font-medium transition-all", isActive && "bg-blue-600 text-white", !isActive && "text-gray-700 hover:bg-gray-100")}
                  >
                    <div className="flex items-start gap-3">
                      {/* Step Number */}
                      <div
                        className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                          isActive && "bg-white text-blue-600",
                          !isActive && isComplete && "bg-green-100 text-green-700",
                          !isActive && !isComplete && "bg-gray-200 text-gray-600"
                        )}
                      >
                        {isComplete ? <Check className="w-3 h-3" /> : stepNumber}
                      </div>

                      {/* Icon */}
                      {Icon && <Icon className={cn("w-4 h-4 shrink-0 mt-0.5", isActive ? "text-white" : "text-gray-500")} />}

                      {/* Title & Description */}
                      <div className="flex-1 min-w-0">
                        <div className={cn("font-semibold", isActive ? "text-white" : "text-gray-900")}>{item.title}</div>
                        <div className={cn("text-xs mt-0.5 leading-tight", isActive ? "text-blue-100" : "text-gray-500")}>{item.description}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
