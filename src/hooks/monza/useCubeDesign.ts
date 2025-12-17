import { useCallback } from "react";
import { DatabaseColumn } from "@/types/database";
import { calculatedMember, CubeDefinition, Dimension, Level, Measure } from "@/types/monza/monza";

export type CubeDesignApi = {
  addDimension: () => void;
  updateDimension: (id: string, updates: Partial<Dimension>) => void;
  deleteDimension: (id: string) => void;
  addLevelToDimension: (dimensionId: string) => void;
  updateLevel: (dimensionId: string, target: string | number, updates: Partial<Level>) => void;
  deleteLevel: (dimensionId: string, target: string | number) => void;
  addMeasure: () => void;
  updateMeasure: (id: string, updates: Partial<Measure>) => void;
  deleteMeasure: (id: string) => void;
  addCalculatedMember: () => void;
  updateCalculatedMember: (id: string, updates: Partial<calculatedMember>) => void;
  deleteCalculatedMember: (id: string) => void;
  handleDragStart: (e: React.DragEvent, column: DatabaseColumn) => void;
  handleDragOver: (e: React.DragEvent) => void;
  handleDropOnDimension: (e: React.DragEvent, dimensionId?: string) => void;
  handleDropOnMeasure: (e: React.DragEvent) => void;
};

export const isNumericType = (dataType: string): boolean => {
  const type = dataType.toLowerCase();
  return (
    type.includes("decimal") ||
    type.includes("integer") ||
    type.includes("int") ||
    type.includes("bigint") ||
    type.includes("smallint") ||
    type.includes("tinyint") ||
    type.includes("float") ||
    type.includes("double") ||
    type.includes("real") ||
    type.includes("numeric") ||
    type.includes("number")
  );
};

export const isDecimalType = (dataType: string): boolean => {
  const type = dataType.toLowerCase();
  return type.includes("decimal") || type.includes("float") || type.includes("double") || type.includes("real");
};

type CubeState = {
  cubeDefinition: CubeDefinition;
  setCubeDefinition: React.Dispatch<React.SetStateAction<CubeDefinition>>;
  setEditingDimension?: React.Dispatch<React.SetStateAction<string | null>>;
  setEditingMeasure?: React.Dispatch<React.SetStateAction<string | null>>;
  setEditingCalculatedMember?: React.Dispatch<React.SetStateAction<string | null>>;
};

export function useCubeDesign({ cubeDefinition, setCubeDefinition, setEditingDimension, setEditingMeasure, setEditingCalculatedMember }: CubeState): CubeDesignApi {
  // ---- DIMENSIONS ----
  const addDimension = useCallback(() => {
    const existingDimensions = cubeDefinition.dimensions;
    const dimensionCount = existingDimensions.length + 1;
    
    const newDimension: Dimension = {
      id: Date.now().toString(),
      name: `New Dimension ${dimensionCount}`,
      allMemberName: "All Items",
      type: "String",
      levels: [],
    };
    setCubeDefinition(prev => ({
      ...prev,
      // Insert new dimensions at the beginning so they appear at the top
      dimensions: [newDimension, ...prev.dimensions],
    }));
   if (setEditingDimension) {
    setEditingDimension(newDimension.id);
  } 
  }, [setCubeDefinition, cubeDefinition]);

  const updateDimension = useCallback((id: string, updates: Partial<Dimension>) => {
    setCubeDefinition(prev => ({
      ...prev,
      dimensions: prev.dimensions.map(dim => (dim.id === id ? { ...dim, ...updates } : dim)),
    }));
  }, [setCubeDefinition]);

  const deleteDimension = useCallback((id: string) => {
    setCubeDefinition(prev => ({
      ...prev,
      dimensions: prev.dimensions.filter(dim => dim.id !== id),
    }));
  }, [setCubeDefinition]);

  const addLevelToDimension = useCallback((dimensionId: string) => {
    const dimension = cubeDefinition.dimensions.find(d => d.id === dimensionId);
    const existingLevels = dimension?.levels || [];
    const levelCount = existingLevels.length + 1;
    
    const newLevel: Level = {
      id: Date.now().toString(),
      name: `New Level ${levelCount}`,
      column: "",
      uniqueMembers: true,
    };
    updateDimension(dimensionId, {
      levels: [...existingLevels, newLevel],
    });
  }, [cubeDefinition, updateDimension]);

 const updateLevel = useCallback(
  (dimensionId: string, target: string | number, updates: Partial<Level>) => {
    setCubeDefinition(prevCube => {
      const updatedDimensions = prevCube.dimensions.map(dim => {
        if (dim.id !== dimensionId) return dim;

        const updatedLevels = dim.levels.map((level, idx) => {
          // Update by index if target is number
          if (typeof target === "number") return idx === target ? { ...level, ...updates } : level;
          // Update by id if target is string
          return level.id === target ? { ...level, ...updates } : level;
        });

        return { ...dim, levels: updatedLevels };
      });

      return { ...prevCube, dimensions: updatedDimensions };
    });
  },
  [setCubeDefinition]
);

const deleteLevel = useCallback(
  (dimensionId: string, target: string | number) => {
    setCubeDefinition(prevCube => {
      const updatedDimensions = prevCube.dimensions.map(dim => {
        if (dim.id !== dimensionId) return dim;

        const updatedLevels = (dim.levels || []).filter((level, idx) => {
          if (typeof target === "number") return idx !== target;
          return level.id !== target;
        });

        return { ...dim, levels: updatedLevels };
      });

      return { ...prevCube, dimensions: updatedDimensions };
    });
  },
  [setCubeDefinition]
);

  // ---- MEASURES ----
  const addMeasure = useCallback(() => {
    const existingMeasures = cubeDefinition.measures;
    const measureCount = existingMeasures.length + 1;
    
    const newMeasure: Measure = {
      id: Date.now().toString(),
      name: `New Measure ${measureCount}`,
      column: "",
      aggregator: "sum",
      formatString: "#,###.00",
    };
    setCubeDefinition(prev => ({
      ...prev,
      measures: [...prev.measures, newMeasure],
    }));
    if (setEditingMeasure) {
      setEditingMeasure(newMeasure?.id);
    }
  }, [setCubeDefinition, cubeDefinition]);

  const updateMeasure = useCallback((id: string, updates: Partial<Measure>) => {
    setCubeDefinition(prev => ({
      ...prev,
      measures: prev.measures.map(measure => (measure.id === id ? { ...measure, ...updates } : measure)),
    }));
  }, [setCubeDefinition]);

  const deleteMeasure = useCallback((id: string) => {
    setCubeDefinition(prev => ({
      ...prev,
      measures: prev.measures.filter(measure => measure.id !== id),
    }));
  }, [setCubeDefinition]);


 // ---- CALCULATED MEMBERS ----
const addCalculatedMember = useCallback(() => {
  setCubeDefinition(prev => {
    const calculatedMemberCount = prev.calculatedMember.length + 1;

    const newCalculatedMember: calculatedMember = {
      id: Date.now().toString(),
      name: `New Calculated Member ${calculatedMemberCount}`,
      formula: "",
      formatString: "#,##0.00",
      solveOrder: "1",
    };

    // Update editing member AFTER updating state
    if (setEditingCalculatedMember) {
      setEditingCalculatedMember(newCalculatedMember.id);
    }

    return {
      ...prev,
      calculatedMember: [...prev.calculatedMember, newCalculatedMember],
    };
  });
}, [setCubeDefinition, setEditingCalculatedMember]);

const updateCalculatedMember = useCallback(
  (id: string, updates: Partial<calculatedMember>) => {
    setCubeDefinition(prev => ({
      ...prev,
      calculatedMember: prev.calculatedMember.map(member =>
        member.id === id ? { ...member, ...updates } : member
      ),
    }));
  },
  [setCubeDefinition]
);

const deleteCalculatedMember = useCallback(
  (id: string) => {
    setCubeDefinition(prev => ({
      ...prev,
      calculatedMember: prev.calculatedMember.filter(member => member.id !== id),
    }));
  },
  [setCubeDefinition]
);


  // ---- DRAG & DROP ----
  const handleDragStart = useCallback((e: React.DragEvent, column: DatabaseColumn) => {
    e.dataTransfer.setData("application/json", JSON.stringify(column));
    e.dataTransfer.effectAllowed = "copy";
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }, []);

  const handleDropOnDimension = useCallback((e: React.DragEvent, dimensionId?: string) => {
    e.preventDefault();
    const columnData = e.dataTransfer.getData("application/json");
    if (!columnData) return;

    const column: DatabaseColumn = JSON.parse(columnData);
    const newLevel: Level = {
      id: Date.now().toString(),
      name: column.name.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase()),
      column: column.name,
      uniqueMembers: column.cardinality === "low",
    };

    if (dimensionId) {
      updateDimension(dimensionId, {
        levels: [...(cubeDefinition.dimensions.find(d => d.id === dimensionId)?.levels || []), newLevel],
      });
    } else {
      // If no dimension exists, create one first
      if (cubeDefinition.dimensions.length === 0) {
        const newDimension: Dimension = {
          id: Date.now().toString(),
          name: "New Dimension",
          allMemberName: "All Items",
          type: "String",
          levels: [newLevel],
        };
        setCubeDefinition(prev => ({
          ...prev,
          // Insert new dimension at the beginning when created via drag-and-drop
          dimensions: [newDimension, ...prev.dimensions],
        }));
      } else {
        // Add to the first dimension
        const firstDim = cubeDefinition.dimensions[0];
        updateDimension(firstDim.id, { levels: [...firstDim.levels, newLevel] });
      }
    }
  }, [cubeDefinition, updateDimension, setCubeDefinition]);

  const handleDropOnMeasure = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const columnData = e.dataTransfer.getData("application/json");
    if (!columnData) return;

    const column: DatabaseColumn = JSON.parse(columnData);
    const newMeasure: Measure = {
      id: Date.now().toString(),
      name: column.name.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase()),
      column: column.name,
      aggregator: isNumericType(column.type) ? "sum" : "count",
      formatString: isDecimalType(column.type) ? "#,###.00" : "#,###",
    };
    setCubeDefinition(prev => ({
      ...prev,
      measures: [...prev.measures, newMeasure],
    }));
  }, [setCubeDefinition]);

  return {
    addDimension,
    updateDimension,
    deleteDimension,
    addLevelToDimension,
    updateLevel,
    deleteLevel,
    addMeasure,
    updateMeasure,
    deleteMeasure,
    addCalculatedMember,
    updateCalculatedMember,
    deleteCalculatedMember,
    handleDragStart,
    handleDragOver,
    handleDropOnDimension,
    handleDropOnMeasure,
  };
}
