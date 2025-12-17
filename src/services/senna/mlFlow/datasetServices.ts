import { get } from "@/utilities/apis";
import { datasetUrl } from "./urls";

    export const fetchData = async (source: string, schema: string, view: string): Promise<Record<string, any>[]> => {
        try {
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/${source}.${schema}.${view}/data`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch datasets: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchBreakpoints = async (source: string, schema: string, view: string, target_col: string, date_col: string): Promise<Record<string, any>[]> => {
    try {
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/${source}.${schema}.${view}/breakpoints?target_col=${encodeURIComponent(target_col)}&date_col=${encodeURIComponent(date_col)}`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch breakpoints: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchOutliers = async (source: string, schema: string, view: string, target_col: string, date_column: string): Promise<Record<string, any>[]> => {
    try {
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/${source}.${schema}.${view}/outliers?target_col=${encodeURIComponent(target_col)}&date_col=${encodeURIComponent(date_column)}`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch outliers: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchStats = async (source: string, schema: string, view: string): Promise<Record<string, any>[]> => {
    try {
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/${source}.${schema}.${view}/stats`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch outliers: ${error instanceof Error ? error.message : String(error)}`);
    }
}

 export const fetchChartData = async (source: string, schema: string, view: string): Promise<Record<string, any>[]> => {
        try {
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/${source}.${schema}.${view}/data`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch datasets: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchMeans = async (source: string, schema: string, view: string, target_col: string, date_col: string, replacements: Record<string, any> = {}): Promise<Record<string, any>[]> => {
    try {
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/${source}.${schema}.${view}/means?target_col=${encodeURIComponent(target_col)}&date_col=${encodeURIComponent(date_col)}`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch means: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchACF = async (source: string, schema: string, view: string, target_col: string, date_col: string): Promise<Record<string, any>[]> => {
    try {
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/${source}.${schema}.${view}/acf?target_col=${encodeURIComponent(target_col)}&date_col=${encodeURIComponent(date_col)}`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch ACF: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchPacf = async (source: string, schema: string, view: string, target_col: string, date_col: string): Promise<Record<string, any>[]> => {
    try {
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/${source}.${schema}.${view}/pacf?target_col=${encodeURIComponent(target_col)}&date_col=${encodeURIComponent(date_col)}`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch PACF: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchSTL = async (source: string, schema: string, view: string, target_col: string, date_col: string): Promise<Record<string, any>[]> => {
    try {
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/${source}.${schema}.${view}/stl?target_col=${encodeURIComponent(target_col)}&date_col=${encodeURIComponent(date_col)}`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch STL: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchCategoricalOverTime = async (): Promise<Record<string, any>[]> => {
    try {
        // Placeholder URL - replace with actual endpoint when available
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/categorical_over_time`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch categorical over time data: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchUnivariateNumerical = async (): Promise<Record<string, any>[]> => {
    try {
        // Placeholder URL - replace with actual endpoint when available
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/univariate_numerical`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch univariate numerical data: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchUnivariateCategorical = async (): Promise<Record<string, any>[]> => {
    try {
        // Placeholder URL - replace with actual endpoint when available
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/univariate_categorical`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch univariate categorical data: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchBivariateNumerical = async (): Promise<Record<string, any>[]> => {
    try {
        // Placeholder URL - replace with actual endpoint when available
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/bivariate_numerical`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch bivariate numerical data: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const fetchBivariateCategorical = async (): Promise<Record<string, any>[]> => {
    try {
        // Placeholder URL - replace with actual endpoint when available
        const response = await get<Record<string, any>[]>(
            `${datasetUrl}/bivariate_categorical`,
            {},
            "senna"
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch bivariate categorical data: ${error instanceof Error ? error.message : String(error)}`);
    }
}