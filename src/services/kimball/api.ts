/**
 * Kainam KIMBALL Platform - Base API Client
 *
 * Centralized HTTP client for all API communications.
 * Handles authentication, error handling, and response transformation.
 */

import { env } from "@/lib/env";
import { API_CONFIG } from "./urls";

/**
 * API Response wrapper
 */
export interface ApiResponse<T = any> {
  data: T;
  status: number;
  message?: string;
}

/**
 * API Error structure
 */
export interface ApiError {
  message: string;
  status: number;
  details?: any;
}

/**
 * Request options
 */
export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "OPTIONS";
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
}

/**
 * Base API client class
 */
class APIClient {
  private baseURL: string;
  private timeout: number;

  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    // Increase default timeout to 2 minutes (120000ms) or use env variable
    this.timeout = parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '1200000', 10);

    if (this.baseURL.includes("localhost:3000")) {
    
    }
  }

  /**
   * Make HTTP request
   */
  private async request<T>(url: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    const { method = "GET", headers = {}, body, timeout = this.timeout } = options;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    // Prepare headers with API key if available
    const requestHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      ...headers,
    };

    // Add API key if configured (CRITICAL for production backend)
    if (env.API_KEY) {
      requestHeaders["X-API-Key"] = env.API_KEY;
    } else {
      console.warn("[API CLIENT] ⚠️ No API key - backend may reject request");
    }

    // Build FULL URL with base
    const fullUrl = url.startsWith("http") ? url : `${this.baseURL}${url}`;

    try {
      const response = await fetch(fullUrl, {
        method,
        headers: requestHeaders,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Handle non-JSON responses
      const contentType = response.headers.get("content-type");
      const isJson = contentType?.includes("application/json");

      if (!response.ok) {
        let errorData: any = null;
        try {
          errorData = isJson ? await response.json() : await response.text();
        } catch (e) {
          console.error("e:", e)
          errorData = response.statusText;
        }

        const error: ApiError = {
          message: errorData?.detail || errorData?.message || `HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
          details: errorData,
        };

        // If validation errors (array), log each one
        if (Array.isArray(error.message)) {
          error.message.forEach((err: any, idx: number) => {
            console.error(`  ${idx + 1}.`, err);
          });
        } else if (Array.isArray(error.details?.detail)) {
          error.details.detail.forEach((err: any, idx: number) => {
            console.error(`  ${idx + 1}.`, JSON.stringify(err, null, 2));
          });
        }

        throw error;
      }

      const data = isJson ? await response.json() : await response.text();

      return {
        data,
        status: response.status,
      };
    } catch (error: any) {
      clearTimeout(timeoutId);

      if (error.name === "AbortError") {
        throw {
          message: "Request timeout",
          status: 408,
        } as ApiError;
      }

      // Re-throw API errors
      if (error.status) {
        throw error as ApiError;
      }

      // Network or other errors
      throw {
        message: error.message || "Network error",
        status: 0,
        details: error,
      } as ApiError;
    }
  }

  /**
   * GET request
   */
  async get<T>(url: string, options?: Omit<RequestOptions, "method" | "body">): Promise<T> {
    const response = await this.request<T>(url, { ...options, method: "GET" });
    return response.data;
  }

  /**
   * POST request
   */
  async post<T>(url: string, body?: any, options?: Omit<RequestOptions, "method" | "body">): Promise<T> {
    const response = await this.request<T>(url, { ...options, method: "POST", body });
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T>(url: string, body?: any, options?: Omit<RequestOptions, "method" | "body">): Promise<T> {
    const response = await this.request<T>(url, { ...options, method: "PUT", body });
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T>(url: string, options?: Omit<RequestOptions, "method" | "body">): Promise<T> {
    const response = await this.request<T>(url, { ...options, method: "DELETE" });
    return response.data;
  }
}

/**
 * Singleton API client instance
 */
export const apiClient = new APIClient();

/**
 * Export API error type
 */
// export { ApiError };
