// services/monza/cubeService.ts

import { CreateCubeDefinition, Cube, CubeByNameResponse, DeleteCubeResponse, ParsedCubeData, SaveCubeResponse } from "@/types/monza/monza";
import { del, get, post } from "@/utilities/apis";
import XMLParser from "@/utilities/xml-parser";
import { baseCubesUrl } from "./urls";


//Get all cubes api call
export const getAllCubes = async (): Promise<ParsedCubeData> => {
  try {
    // Fetch data from Monza Fast API
    const response = await get<Cube[]>(
      `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseCubesUrl}/cubes/list`,
      {},
      "monza"
    );

    const cubes = response.data;

    // Parse each cube's XML into JSON
    const parsedCubes = await Promise.all(
      cubes.map(async (cube) => {
        const parsed = await XMLParser.parseSchemaXMLToJson(cube.xml);
        return {
          id: cube.id,
          name: cube.name,
          active: cube.active,
          parsedData: parsed?.data || [],
        };
      })
    );

    // Build and return the structured response
    return {
      success: true,
      data: parsedCubes,
      cubes: [],
      source: "monza_fast_api",
      timestamp: new Date().toISOString(),
      count: parsedCubes.length,
    };
  } catch (error) {
    console.error("❌ getAllCubes error:", error);
    throw new Error(
      `Failed to fetch cube list: ${error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

//GetCubeByName api call
export const getCubeByName = async (
  cubeName: string
): Promise<CubeByNameResponse> => {
  try {
    const encodedCubeName = encodeURIComponent(cubeName.trim());

    const response = await get<Omit<CubeByNameResponse, "success">>(
      `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseCubesUrl}/${encodedCubeName}`,
      {},
      "monza"
    );

    return {
      success: true,
      ...response.data,
    };
  } catch (error: any) {
    if (error.response?.status === 404) {
      return {
        success: false,
        message: `Cube "${cubeName}" not found`,
      };
    }

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : `Failed to fetch cube "${cubeName}"`,
    };
  }
};


// Create or Update cube api call
export const saveOrUpdateCube = async (cube: CreateCubeDefinition): Promise<SaveCubeResponse> => {
  const apiPayload: any = {
    name: cube.name,
    xml: cube.xml,
    active: cube.active ?? true,
  };

  // If id exists, include it in payload for update
  if (cube.id) {
    apiPayload.id = cube.id;
  }

  const response = await post<Omit<SaveCubeResponse, "success">>(
    `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseCubesUrl}/cube/save`,
    apiPayload,
    { headers: { "Content-Type": "application/json" } },
    "monza"
  );

  // const data = await response.data as SaveCubeResponse;
  const data = response.data as SaveCubeResponse;
  return {
    success: true,
    id: data.id,
    name: data.name,
    xml: data.xml,
    active: data.active,
  };
};

// Delete a cube by name via API

export const deleteCubeAPI = async (cubeId: string): Promise<DeleteCubeResponse> => {
  if (!cubeId) {
    throw new Error("Cube name is required");
  }

  try {
    const response = await del(
      `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseCubesUrl}/cube/${encodeURIComponent(cubeId)}`,
      "monza"
    );

    return {
      success: true,
      ...response.data,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

// Refresh cubes from admin/refresh endpoint
export const refreshCubes = async (): Promise<ParsedCubeData> => {
  try {
    const response = await get<Cube[]>(
      `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseCubesUrl}/refresh`,
      {},
      "monza"
    );

    return {
      success: true,
      data: response.data,
    } as any;
  } catch (error) {
    console.error("❌ refreshCubes error:", error);
    throw new Error(
      `Failed to refresh cubes: ${error instanceof Error ? error.message : String(error)
      }`
    );
  }
};