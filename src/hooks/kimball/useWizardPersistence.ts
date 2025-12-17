/**
 * Auto-Save Hook for Wizard Data
 * 
 * Automatically persists wizard state to localStorage
 * Prevents data loss when navigating between steps
 */

import { useWizard } from "@/contexts/kimball/KimballContext";
import { useEffect } from "react";


export function useWizardPersistence() {
  const wizard = useWizard();

  useEffect(() => {
    if (!wizard.pipelineId) return;

    const wizardState = {
      pipelineId: wizard.pipelineId,
      pipelineName: wizard.pipelineName,
      currentPhase: wizard.currentPhase,
      currentSubStep: wizard.currentSubStep,
      selectedDataSource: wizard.selectedDataSource,
      selectedTable: wizard.selectedTable,
      discoveryResults: wizard.discoveryResults,
      timeDimensionGenerated: wizard.timeDimensionGenerated,
      stage1Transformations: wizard.stage1Transformations,
      stage2Transformations: wizard.stage2Transformations,
      erdData: wizard.erdData,
      hierarchies: wizard.hierarchies,
      recommendations: wizard.recommendations,
      stage3Transformations: wizard.stage3Transformations,
      stage4Transformations: wizard.stage4Transformations,
      deployConfig: wizard.deployConfig,
      completedSteps: Array.from(wizard.completedSteps),
    };

    const key = `kimball_wizard_v4_state_${wizard.pipelineId}`;
    localStorage.setItem(key, JSON.stringify(wizardState));
    
  }, [
    wizard.pipelineId,
    wizard.currentPhase,
    wizard.currentSubStep,
    wizard.discoveryResults,
    wizard.stage1Transformations,
    wizard.stage2Transformations,
    wizard.erdData,
    wizard.hierarchies,
    wizard.recommendations,
    wizard.stage3Transformations,
    wizard.stage4Transformations,
    wizard.deployConfig,
    wizard.completedSteps,
  ]);

  return null;
}

/**
 * Restore wizard state from localStorage
 */
export function restoreWizardState(pipelineId: string): any {
  const key = `kimball_wizard_v4_state_${pipelineId}`;
  const stored = localStorage.getItem(key);
  
  if (!stored) {
    console.log(`[WIZARD PERSISTENCE] No saved state for pipeline ${pipelineId}`);
    return null;
  }
  
  try {
    const state = JSON.parse(stored);
    return state;
  } catch (error) {
    console.error(`[WIZARD PERSISTENCE] Error restoring state:`, error);
    return null;
  }
}

