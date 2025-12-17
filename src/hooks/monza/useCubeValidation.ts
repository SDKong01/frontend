import { CubeDefinition } from "@/types/monza/monza";
import { validateFormula } from "@/features/monza/cube-designer/components/CalculatedMemberStep";

// Type definitions for validation errors
export type DimensionErrors = {
  [dimensionId: string]: {
    name?: string;
    levels?: {
      [levelIndex: number]: {
        name?: string;
        column?: string;
      };
    };
  };
};

export type MeasureErrors = {
  [measureId: string]: {
    name?: string;
    column?: string;
  };
};

export type CalculatedMemberErrors = {
  [memberId: string]: {
    name?: string;
    formula?: string;
  };
};

// Validate dimensions and return validation result
export const validateDimensions = (
  cubeDefinition: CubeDefinition,
  setDimensionErrors: (errors: DimensionErrors) => void
): boolean => {
  const errors: DimensionErrors = {};
  let hasErrors = false;

  // Check for duplicate dimension names
  const dimensionNames = cubeDefinition.dimensions.map(dim => dim.name?.trim().toLowerCase()).filter(Boolean);

  cubeDefinition.dimensions.forEach((dimension) => {
    const dimErrors: any = {};

    // Check duplicate dimension name
    const nameCount = dimensionNames.filter(name => name === dimension.name?.trim().toLowerCase()).length;
    if (nameCount > 1) {
      dimErrors.name = "Duplicate dimension name";
      hasErrors = true;
    }

    // Check duplicate level names within dimension
    const levelNames = dimension.levels.map(level => level.name?.trim().toLowerCase()).filter(Boolean);
    const levelErrors: any = {};

    dimension.levels.forEach((level, levelIndex) => {
      const levelError: any = {};

      // Check duplicate level name
      const levelNameCount = levelNames.filter(name => name === level.name?.trim().toLowerCase()).length;
      if (levelNameCount > 1) {
        levelError.name = "Duplicate level name";
        hasErrors = true;
      }

      // Check if column is selected
      if (!level.column || level.column.trim() === "") {
        levelError.column = "Column is required";
        hasErrors = true;
      }

      if (Object.keys(levelError).length > 0) {
        levelErrors[levelIndex] = levelError;
      }
    });

    if (Object.keys(levelErrors).length > 0) {
      dimErrors.levels = levelErrors;
    }

    if (Object.keys(dimErrors).length > 0) {
      errors[dimension.id] = dimErrors;
    }
  });

  setDimensionErrors(errors);
  return !hasErrors;
};

// Validate measures and return validation result
export const validateMeasures = (
  cubeDefinition: CubeDefinition,
  setMeasureErrors: (errors: MeasureErrors) => void
): boolean => {
  const errors: MeasureErrors = {};
  let hasErrors = false;

  // Check for duplicate measure names
  const measureNames = cubeDefinition.measures.map(measure => measure.name?.trim().toLowerCase()).filter(Boolean);

  cubeDefinition.measures.forEach((measure) => {
    const measureError: any = {};

    // Check duplicate measure name
    const nameCount = measureNames.filter(name => name === measure.name?.trim().toLowerCase()).length;
    if (nameCount > 1) {
      measureError.name = "Duplicate measure name";
      hasErrors = true;
    }

    // Check if column is selected
    if (!measure.column || measure.column.trim() === "") {
      measureError.column = "Column is required";
      hasErrors = true;
    }

    if (Object.keys(measureError).length > 0) {
      errors[measure.id] = measureError;
    }
  });

  setMeasureErrors(errors);
  return !hasErrors;
};

// Validate all calculated members
export const validateCalculatedMembers = (
  cubeDefinition: CubeDefinition,
  setCalculatedMemberErrors: (errors: CalculatedMemberErrors) => void
): boolean => {
  const errors: CalculatedMemberErrors = {};
  let hasErrors = false;

  if (!cubeDefinition.calculatedMember || cubeDefinition.calculatedMember.length === 0) {
    setCalculatedMemberErrors({});
    return true;
  }

  const availableMeasures = cubeDefinition.measures.map((m) => m.name);

  // Check for duplicate calculated member names
  const memberNames = cubeDefinition.calculatedMember
    .map(cm => cm.name?.trim().toLowerCase())
    .filter(Boolean);

  cubeDefinition.calculatedMember.forEach((cm) => {
    const memberError: any = {};

    // Check if name is provided
    if (!cm.name || cm.name.trim() === "") {
      memberError.name = "Name is required";
      hasErrors = true;
    } else {
      // Check for duplicate name
      const nameCount = memberNames.filter(
        name => name === cm.name?.trim().toLowerCase()
      ).length;
      
      if (nameCount > 1) {
        memberError.name = "Duplicate name";
        hasErrors = true;
      }
    }

    // Check if formula is provided
    if (!cm.formula || cm.formula.trim() === "") {
      memberError.formula = "Formula is required";
      hasErrors = true;
    } else {
      // Get all other calculated members (excluding current one)
      const otherCalculatedMembers = cubeDefinition.calculatedMember
        .filter((c) => c.id !== cm.id && c.name.trim() !== "")
        .map((c) => c.name);

      // Validate formula
      const validation = validateFormula(
        cm.formula,
        availableMeasures,
        otherCalculatedMembers
      );

      if (!validation.isValid) {
        memberError.formula = validation.error;
        hasErrors = true;
      }
    }

    if (Object.keys(memberError).length > 0) {
      errors[cm.id] = memberError;
    }
  });

  setCalculatedMemberErrors(errors);
  return !hasErrors;
};
