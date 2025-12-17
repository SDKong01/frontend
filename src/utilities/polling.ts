// utils/polling.ts
import { getPath } from './apis';
import { ProductType } from '@/types/api';


export interface ServicePollingOptions<TResponse = any> {
  interval?: number;        // Poll every X milliseconds (default: 5000)
  maxAttempts?: number;     // Maximum number of attempts (default: 60)
  onProgress?: (progress: PollingProgress) => void;   // Progress callback
  shouldContinue?: (response: TResponse) => boolean;  // Custom condition to continue polling
  isSuccess?: (response: TResponse) => boolean;       // Custom condition for success
  isFailure?: (response: TResponse) => boolean;       // Custom condition for failure
  extractResult?: (response: TResponse) => any;       // Custom result extraction
}


export interface PollingProgress {
  attempt: number;
  maxAttempts: number;
  status: string;
}


export interface ServicePollingResult<TResult = any> {
  success: boolean;
  result: TResult;
  attempts: number;
}


export const pollService = async <TResponse = any, TResult = any>(
  serviceFn: () => Promise<TResponse>,
  options: ServicePollingOptions<TResponse> = {}
): Promise<ServicePollingResult<TResult>> => {
  const {
    interval = 5000,
    maxAttempts = 60,
    onProgress = () => {},
    shouldContinue = () => true,
    isSuccess = () => false,
    isFailure = () => false,
    extractResult = (response) => response
  } = options;

  let attempts = 0;

  while (attempts < maxAttempts) {
    attempts++;

    try {
      const response = await serviceFn();

      if (!shouldContinue(response)) {
        throw new Error('Polling stopped by shouldContinue condition');
      }

      if (isFailure(response)) {
        onProgress({
          attempt: attempts,
          maxAttempts,
          status: 'failed'
        });
        throw new Error('Service returned failure status');
      }

      if (isSuccess(response)) {
        onProgress({
          attempt: attempts,
          maxAttempts,
          status: 'completed'
        });

        return {
          success: true,
          result: extractResult(response),
          attempts
        };
      }

      onProgress({
        attempt: attempts,
        maxAttempts,
        status: 'processing'
      });

      if (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, interval));
      }

    } catch (error) {
      console.error(`[pollService] Error on attempt ${attempts}:`, error);
      throw error;
    }
  }

  throw new Error(`Timeout: Service did not complete after ${maxAttempts} attempts`);
};

// ============================================
// 📦 Legacy URL-Based Polling (Deprecated)
// ============================================

export interface PollingOptions {
  interval?: number;        // Poll every X milliseconds
  maxAttempts?: number;     // Maximum number of attempts
  onProgress?: (progress: PollingProgress) => void;   // Progress callback
  resultPath?: string;      // Path to check for results in response data
  statusPath?: string;      // Path to check for status in response data
  analysisType?: string;    // Specific analysis type to check (e.g., 'time_based', 'distribution')
  additionalPaths?: string[]; // Optional additional paths to include in response (e.g., ['data.computed.select_dataset'])
}

export interface PollingResult {
  success: boolean;
  results: any;
  parameters?: any;
  additionalData?: Record<string, any>; // Optional additional data from specified paths
}

/**
 * @deprecated Use `pollService` instead for better separation of concerns
 * 
 * Legacy polling function that works with URLs directly.
 * Consider migrating to `pollService` which works with service functions.
 */
export const pollJobResults = async (
  product: ProductType,
  path: string,
  options: PollingOptions = {}
): Promise<PollingResult> => {
  const {
    interval = 5000,        // Poll every 5 seconds
    maxAttempts = 60,       // 5 minutes timeout
    onProgress = () => {},  // Progress callback
    resultPath = 'data.computed.diagnose',  // Default path for results
    statusPath = 'status',  // Default path for status
    analysisType,           // Specific analysis type to check
    additionalPaths = []     // Optional additional paths to fetch
  } = options;

  let attempts = 0;

  while (attempts < maxAttempts) {
    try {
      const apiUrl = getPath(path, product);
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Get the result data using the configured path
      const resultData = getNestedValue(data, resultPath);
      
      if (!resultData) {
        throw new Error('Result data not found');
      }

      // Fetch additional paths if specified
      const additionalData: Record<string, any> = {};
      if (additionalPaths.length > 0) {
        additionalPaths.forEach(path => {
          const value = getNestedValue(data, path);
          if (value !== null && value !== undefined) {
            // Use the last part of the path as the key (e.g., 'select_dataset' from 'data.computed.select_dataset')
            const key = path.split('.').pop() || path;
            additionalData[key] = value;
          }
        });
      }

      // If specific analysis type is provided, check only that type
      if (analysisType) {
        const specificAnalysis = resultData[analysisType];
        
        if (!specificAnalysis) {
          throw new Error(`Analysis type '${analysisType}' not found`);
        }

        const status = getNestedValue(specificAnalysis, statusPath);
        
        onProgress({
          attempt: attempts + 1,
          maxAttempts,
          status: status || 'processing'
        });

        if (status === 'completed') {
          return {
            success: true,
            results: specificAnalysis,
            parameters: data.data?.parameters,
            additionalData: Object.keys(additionalData).length > 0 ? additionalData : undefined
          };
        }

        if (status === 'failed') {
          throw new Error(`Analysis '${analysisType}' failed`);
        }
      } else {
        // Check if any analysis is completed (original behavior)
        const hasCompletedAnalysis = Object.keys(resultData).some(key => {
          const analysis = resultData[key];
          return analysis && getNestedValue(analysis, statusPath) === 'completed';
        });

        const hasFailedAnalysis = Object.keys(resultData).some(key => {
          const analysis = resultData[key];
          return analysis && getNestedValue(analysis, statusPath) === 'failed';
        });

        onProgress({
          attempt: attempts + 1,
          maxAttempts,
          status: hasCompletedAnalysis ? 'completed' : hasFailedAnalysis ? 'failed' : 'processing'
        });

        if (hasCompletedAnalysis) {
          return {
            success: true,
            results: resultData,
            parameters: data.data?.parameters,
            additionalData: Object.keys(additionalData).length > 0 ? additionalData : undefined
          };
        }

        if (hasFailedAnalysis) {
          throw new Error('Analysis failed');
        }
      }

      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, interval));
      attempts++;
      
    } catch (error) {
      console.error('Polling error:', error);
      throw error;
    }
  }

  throw new Error('Timeout: Job did not complete in time');
};

/**
 * Helper function to get nested values from an object using dot notation
 */
const getNestedValue = (obj: any, path: string): any => {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : null;
  }, obj);
};