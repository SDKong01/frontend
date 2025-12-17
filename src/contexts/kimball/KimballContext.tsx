"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

export type Phase = "acquire" | "discover" | "model" | "deploy";

interface KimballState {
  // Current navigation
  currentPhase: Phase;
  currentSubStep: string;

  // Pipeline info
  pipelineId: string | null;
  pipelineName: string;

  // Acquire
  selectedDataSource: any | null;
  selectedTable: string | null;

  // Discover
  discoveryResults: any[];
  timeDimensionGenerated: boolean;
  stage1Transformations: any[];
  stage2Transformations: any[];

  // Model
  erdData: any | null;
  hierarchies: any[];
  recommendations: any[];
  stage3Transformations: any[];
  stage4Transformations: any[];

  // Deploy
  deployConfig: any | null;

  // Completed steps tracking
  completedSteps: Set<string>;
}

interface kimballContextType extends KimballState {
  // Navigation
  setCurrentPhase: (phase: Phase) => void;
  setCurrentSubStep: (step: string) => void;
  goToStep: (phase: Phase, subStep: string) => void;

  // Pipeline
  setPipelineId: (id: string | null) => void;
  setPipelineName: (name: string) => void;

  // Acquire
  setSelectedDataSource: (source: any) => void;
  setSelectedTable: (table: string | null) => void;

  // Discover
  setDiscoveryResults: (results: any[]) => void;
  setTimeDimensionGenerated: (generated: boolean) => void;
  setStage1Transformations: (transformations: any[]) => void;
  setStage2Transformations: (transformations: any[]) => void;

  // Model
  setERDData: (data: any) => void;
  setHierarchies: (hierarchies: any[]) => void;
  setRecommendations: (recommendations: any[]) => void;
  setStage3Transformations: (transformations: any[]) => void;
  setStage4Transformations: (transformations: any[]) => void;

  // Deploy
  setDeployConfig: (config: any) => void;

  // Step completion
  markStepComplete: (stepKey: string) => void;
  isStepComplete: (stepKey: string) => boolean;

  // Reset
  resetWizard: () => void;
}

const KimballContext = createContext<kimballContextType | undefined>(undefined);

const initialState: KimballState = {
  currentPhase: "acquire",
  currentSubStep: "select-pipeline",
  pipelineId: null,
  pipelineName: "Untitled Pipeline",
  selectedDataSource: null,
  selectedTable: null,
  discoveryResults: [],
  timeDimensionGenerated: false,
  stage1Transformations: [],
  stage2Transformations: [],
  erdData: null,
  hierarchies: [],
  recommendations: [],
  stage3Transformations: [],
  stage4Transformations: [],
  deployConfig: null,
  completedSteps: new Set(),
};

export function KimballProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<KimballState>(initialState);

  const setCurrentPhase = (phase: Phase) => {
    setState(prev => ({ ...prev, currentPhase: phase }));
  };

  const setCurrentSubStep = (step: string) => {
    setState(prev => ({ ...prev, currentSubStep: step }));
  };

  const goToStep = (phase: Phase, subStep: string) => {
    setCurrentPhase(phase);
    setCurrentSubStep(subStep);

    // Update URL
    const url = new URL(window.location.href);
    url.searchParams.set("phase", phase);
    url.searchParams.set("step", subStep);
    window.history.pushState({}, "", url);
  };

  const setPipelineId = (id: string | null) => {
    setState(prev => ({ ...prev, pipelineId: id }));
  };

  const setPipelineName = (name: string) => {
    setState(prev => ({ ...prev, pipelineName: name }));
  };

  const setSelectedDataSource = (source: any) => {
    setState(prev => ({ ...prev, selectedDataSource: source }));
  };

  const setSelectedTable = (table: string | null) => {
    setState(prev => ({ ...prev, selectedTable: table }));
  };

  const setDiscoveryResults = (results: any[]) => {
    setState(prev => ({ ...prev, discoveryResults: results }));
  };

  const setTimeDimensionGenerated = (generated: boolean) => {
    setState(prev => ({ ...prev, timeDimensionGenerated: generated }));
  };

  const setStage1Transformations = (transformations: any[]) => {
    setState(prev => ({ ...prev, stage1Transformations: transformations }));
  };

  const setStage2Transformations = (transformations: any[]) => {
    setState(prev => ({ ...prev, stage2Transformations: transformations }));
  };

  const setERDData = (data: any) => {
    setState(prev => ({ ...prev, erdData: data }));
  };

  const setHierarchies = (hierarchies: any[]) => {
    setState(prev => ({ ...prev, hierarchies }));
  };

  const setRecommendations = (recommendations: any[]) => {
    setState(prev => ({ ...prev, recommendations }));
  };

  const setStage3Transformations = (transformations: any[]) => {
    setState(prev => ({ ...prev, stage3Transformations: transformations }));
  };

  const setStage4Transformations = (transformations: any[]) => {
    setState(prev => ({ ...prev, stage4Transformations: transformations }));
  };

  const setDeployConfig = (config: any) => {
    setState(prev => ({ ...prev, deployConfig: config }));
  };

  const markStepComplete = (stepKey: string) => {
    setState(prev => ({
      ...prev,
      completedSteps: new Set(prev.completedSteps).add(stepKey),
    }));
  };

  const isStepComplete = (stepKey: string) => {
    return state.completedSteps.has(stepKey);
  };

  const resetWizard = () => {
    setState(initialState);
  };

  const value: kimballContextType = {
    ...state,
    setCurrentPhase,
    setCurrentSubStep,
    goToStep,
    setPipelineId,
    setPipelineName,
    setSelectedDataSource,
    setSelectedTable,
    setDiscoveryResults,
    setTimeDimensionGenerated,
    setStage1Transformations,
    setStage2Transformations,
    setERDData,
    setHierarchies,
    setRecommendations,
    setStage3Transformations,
    setStage4Transformations,
    setDeployConfig,
    markStepComplete,
    isStepComplete,
    resetWizard,
  };

  return <KimballContext.Provider value={value}>{children}</KimballContext.Provider>;
}

export function useWizard() {
  const context = useContext(KimballContext);
  if (!context) {
    throw new Error("useWizard must be used within WizardProvider");
  }
  return context;
}
