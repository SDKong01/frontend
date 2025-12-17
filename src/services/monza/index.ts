// Export all services from this file for cleaner imports
import { createMockInterceptor, type MockConfig } from '@/utilities/mock_tool';

import * as realSubsetService from './subsets';
import * as realDatasetService from './databaseTablesServices';

const mockConfig: MockConfig = {
    enabled: process.env.NEXT_PUBLIC_USE_DATASET_MOCKS === 'true',
    delay: parseInt(process.env.NEXT_PUBLIC_MOCK_DELAY || '500')
};

import { findMock as findSubsetMock } from './mocks/subsetMocks';
import { findMock as findDatasetMock } from './mocks/datasetTableMocks';


const interceptSubset = createMockInterceptor(mockConfig, findSubsetMock);
const interceptDataset = createMockInterceptor(mockConfig, findDatasetMock);




export const fetchSubsets = interceptSubset('fetchSubsets', realSubsetService.fetchSubsets);
export const fetchDatabaseTables = interceptDataset('fetchDatabaseTables', realDatasetService.fetchDatabaseTables);
export const fetchTableColumns = interceptDataset('fetchTableColumns', realDatasetService.fetchTableColumns);
export const discoverTargets = interceptDataset('discoverTargets', realDatasetService.discoverTargets);

export { default as dynamicXmlaService } from './dynamicXmlaService';
