import { useState, useCallback, useEffect } from "react";
import { SavedCubeDefinition, MonzaCubeDefinition } from "@/types/monza/monza";

const STORAGE_KEY = "monza-saved-cubes";

export function useSavedCubes() {
  const [savedCubes, setSavedCubes] = useState<SavedCubeDefinition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load saved cubes from localStorage on mount
  useEffect(() => {
    loadSavedCubes();
  }, []);

  const loadSavedCubes = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const cubes = JSON.parse(stored) as SavedCubeDefinition[];
        setSavedCubes(cubes);
      }
    } catch (error) {
      console.error("Failed to load saved cubes:", error);
      setError("Failed to load saved cubes");
    }
  }, []);

  const saveCube = useCallback(
    async (cubeDefinition: MonzaCubeDefinition, description?: string, tags?: string[]): Promise<string | null> => {
      try {
        setLoading(true);
        setError(null);

        const now = new Date().toISOString();
        const cubeId = crypto.randomUUID();

        const savedCube: SavedCubeDefinition = {
          id: cubeId,
          name: cubeDefinition.name,
          description,
          cubeDefinition,
          createdAt: now,
          updatedAt: now,
          tags,
        };

        const newSavedCubes = [...savedCubes, savedCube];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newSavedCubes));
        setSavedCubes(newSavedCubes);

        return cubeId;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to save cube";
        setError(errorMessage);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [savedCubes]
  );

  const updateCube = useCallback(
    async (cubeId: string, cubeDefinition: MonzaCubeDefinition, description?: string, tags?: string[]): Promise<boolean> => {
      try {
        setLoading(true);
        setError(null);

        const cubeIndex = savedCubes.findIndex(cube => cube.id === cubeId);
        if (cubeIndex === -1) {
          setError("Cube not found");
          return false;
        }

        const updatedCube: SavedCubeDefinition = {
          ...savedCubes[cubeIndex],
          name: cubeDefinition.name,
          description,
          cubeDefinition,
          updatedAt: new Date().toISOString(),
          tags,
        };

        const newSavedCubes = [...savedCubes];
        newSavedCubes[cubeIndex] = updatedCube;

        localStorage.setItem(STORAGE_KEY, JSON.stringify(newSavedCubes));
        setSavedCubes(newSavedCubes);

        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to update cube";
        setError(errorMessage);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [savedCubes]
  );

  const deleteSavedCube = useCallback(
    async (cubeId: string): Promise<boolean> => {
      try {
        setLoading(true);
        setError(null);

        const newSavedCubes = savedCubes.filter(cube => cube.id !== cubeId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newSavedCubes));
        setSavedCubes(newSavedCubes);

        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to delete cube";
        setError(errorMessage);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [savedCubes]
  );

  const getCubeById = useCallback(
    (cubeId: string): SavedCubeDefinition | null => {
      return savedCubes.find(cube => cube.id === cubeId) || null;
    },
    [savedCubes]
  );

  const duplicateCube = useCallback(
    async (cubeId: string): Promise<string | null> => {
      const originalCube = getCubeById(cubeId);
      if (!originalCube) {
        setError("Original cube not found");
        return null;
      }

      const duplicatedDefinition: MonzaCubeDefinition = {
        ...originalCube.cubeDefinition,
        name: `${originalCube.cubeDefinition.name} (Copy)`,
      };

      return await saveCube(duplicatedDefinition, `Copy of ${originalCube.description || originalCube.name}`, originalCube.tags);
    },
    [getCubeById, saveCube]
  );

  const exportCube = useCallback(
    (cubeId: string): void => {
      const cube = getCubeById(cubeId);
      if (!cube) {
        setError("Cube not found");
        return;
      }

      const dataStr = JSON.stringify(cube, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `${cube.name.replace(/\s+/g, "_").toLowerCase()}_cube_definition.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    [getCubeById]
  );

  const importCube = useCallback(
    async (file: File): Promise<string | null> => {
      try {
        setLoading(true);
        setError(null);

        const text = await file.text();
        const importedCube = JSON.parse(text) as SavedCubeDefinition;

        // Validate the imported cube structure
        if (!importedCube.cubeDefinition || !importedCube.cubeDefinition.name) {
          setError("Invalid cube definition format");
          return null;
        }

        // Create new cube with imported data
        return await saveCube(importedCube.cubeDefinition, importedCube.description || "Imported cube", importedCube.tags);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to import cube";
        setError(errorMessage);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [saveCube]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const searchCubes = useCallback(
    (query: string): SavedCubeDefinition[] => {
      if (!query.trim()) {
        return savedCubes;
      }

      const lowercaseQuery = query.toLowerCase();
      return savedCubes.filter(
        cube =>
          cube.name.toLowerCase().includes(lowercaseQuery) ||
          cube.description?.toLowerCase().includes(lowercaseQuery) ||
          cube.tags?.some(tag => tag.toLowerCase().includes(lowercaseQuery)) ||
          cube.cubeDefinition.tableName.toLowerCase().includes(lowercaseQuery)
      );
    },
    [savedCubes]
  );

  return {
    // State
    savedCubes,
    loading,
    error,

    // Actions
    saveCube,
    updateCube,
    deleteSavedCube,
    getCubeById,
    duplicateCube,
    exportCube,
    importCube,
    searchCubes,
    clearError,

    // Helpers
    totalCubes: savedCubes.length,
  };
}
