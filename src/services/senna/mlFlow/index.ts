import { createMockInterceptor, type MockConfig } from '@/utilities/mock_tool';

import * as realDatasetServices from './datasetServices';
import * as realAnalysisTypeServices from './analysisTypeServices';
import * as realMLFlowServices from './mlFlowServices';

import { findMock as findAnalysisMock } from './mocks/analysisTypeMocks';
import { findMock as findDatasetMock } from './mocks/datasetMocks';
import { findMock as findMLFlowMock } from './mocks/mlFlowMocks';
import { findMock as findForcastChartDataMock } from './mocks/forcastChartDataMocks';

const mockConfig: MockConfig = {
    enabled: process.env.NEXT_PUBLIC_USE_DATASET_MOCKS === 'true',
    delay: parseInt(process.env.NEXT_PUBLIC_MOCK_DELAY || '500')
};

const interceptDataset = createMockInterceptor(mockConfig, findDatasetMock);
const interceptAnalysis = createMockInterceptor(mockConfig, findAnalysisMock);
const interceptMLFlow = createMockInterceptor(mockConfig, findMLFlowMock);
const interceptChartData = createMockInterceptor(mockConfig, findForcastChartDataMock);

export const fetchData = interceptDataset('fetchData', realDatasetServices.fetchData);
export const fetchBreakpoints = interceptDataset('fetchBreakpoints', realDatasetServices.fetchBreakpoints);
export const fetchOutliers = interceptDataset('fetchOutliers', realDatasetServices.fetchOutliers);
export const fetchMeans = interceptDataset('fetchMeans', realDatasetServices.fetchMeans);
export const fetchACF = interceptDataset('fetchACF', realDatasetServices.fetchACF);
export const fetchPacf = interceptDataset('fetchPacf', realDatasetServices.fetchPacf);
export const fetchSTL = interceptDataset('fetchSTL', realDatasetServices.fetchSTL);
export const fetchStats = interceptDataset('fetchStats', realDatasetServices.fetchStats);
export const fetchCategoricalOverTime = interceptDataset('fetchCategoricalOverTime', realDatasetServices.fetchCategoricalOverTime);
export const fetchUnivariateNumerical = interceptDataset('fetchUnivariateNumerical', realDatasetServices.fetchUnivariateNumerical);
export const fetchUnivariateCategorical = interceptDataset('fetchUnivariateCategorical', realDatasetServices.fetchUnivariateCategorical);
export const fetchBivariateNumerical = interceptDataset('fetchBivariateNumerical', realDatasetServices.fetchBivariateNumerical);
export const fetchBivariateCategorical = interceptDataset('fetchBivariateCategorical', realDatasetServices.fetchBivariateCategorical);

export const fetchForcastChartData = interceptChartData('fetchChartData', realDatasetServices.fetchChartData);

export const fetchAnalysisTypes = interceptAnalysis('fetchAnalysisTypes', realAnalysisTypeServices.fetchAnalysisTypes);
export const fetchFirstStepsByAnalysisType = interceptAnalysis('fetchFirstStepsByAnalysisType', realAnalysisTypeServices.fetchFirstStepsByAnalysisType);


export const patchMLFlow = interceptMLFlow('patchMLFlow', realMLFlowServices.patchMLFlow);
export const getMLFlowById = interceptMLFlow('getMLFlowById', realMLFlowServices.getMLFlowById);


export const isMockMode = (): boolean => mockConfig.enabled;
console.log(`MLFlow Dataset Services - Mock Mode: ${isMockMode()}`);

export const getMockConfig = () => ({
    enabled: mockConfig.enabled,
    delay: mockConfig.delay,
});

export const convertToXY = (data: any, xKey: string, yKey: string, zKey?: string): { x: any, y: any, z?: any }[] => {
    if(!data) return [];
    const xValues = data[xKey] || [];
    const yValues = data[yKey] || [];
    const zValues = zKey ? data[zKey] : [];
    return xValues.map((x: any, index: number) => ({
        x,
        y: yValues[index] ?? 0, // fallback to 0 if missing
        ...(zKey ? { z: zValues ? zValues[index]?.map((v: string) => parseFloat(v.replace('%', '')) / 100) : [] } : {})
    }));
};


export type * from './datasetServices';
