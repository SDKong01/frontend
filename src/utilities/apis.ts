import { getAccessToken } from "@/contexts/auth/reducers";
import axios, { AxiosRequestConfig, AxiosResponse, CancelToken } from "axios";
import qs from "query-string";
import {
    ProductType,
    RequestParams,
    SerializedParams,
    ApiError,
    ProductUrls,
    HttpStatusCode
} from '@/types/api';

// Track authentication retry attempts to prevent infinite loops
let authRetryCount = 0;
let isRefreshingToken = false; // Prevent multiple simultaneous token refresh attempts

const getHttpHeaders = async (contentType: string | undefined = undefined, customHeaders?: Record<string, string>): Promise<AxiosRequestConfig> => {
    let authToken = null;

    try {
        if (typeof window !== 'undefined' && !isRefreshingToken) {
            const token = await getAccessToken();
            if (token) {
                authToken = `Bearer ${token}`;
                authRetryCount = 0;
            }
        }
    } catch (error) {
        console.warn('Failed to get OIDC token:', error);
        if (!isRefreshingToken) {
            isRefreshingToken = true;
        }
    }

    // Fallback to legacy token for backward compatibility
    if (!authToken && typeof window !== 'undefined') {
        const legacyToken = localStorage.getItem("token");
        if (legacyToken) {
            authToken = `Token ${legacyToken}`;
        }
    }

    const headers: Record<string, string> = {
        "Content-Type": contentType || "application/json",
    };

    if (authToken) {
        headers.Accept = "application/json";
        headers.Authorization = authToken;
    }

    // Merge custom headers, overriding defaults if conflicts exist
    if (customHeaders) {
        Object.assign(headers, customHeaders);
    }

    return { headers };
};

export const getPath = (path: string, product: ProductType): string => {
    const product_urls: ProductUrls = {
        senna: process.env.NEXT_PUBLIC_SENNA_API_URL || "",
        monza: process.env.NEXT_PUBLIC_MONZA_API_URL || "",
        kimball: process.env.NEXT_PUBLIC_KIMBALL_API_URL || "",
    }

    return path.startsWith("http://") || path.startsWith("https://")
        ? path
        : `${product_urls[product]}/${path}`;
};

const get = async <T = unknown>(
    path: string,
    params?: {
        [key: string]: string | number | Date | CancelToken | string[] | boolean;
    },
    product: "senna" | "monza" | "kimball" = "senna",
    customHeaders?: Record<string, string>
): Promise<AxiosResponse<T>> => {
    const headers = await getHttpHeaders(undefined, customHeaders);
    return axios
        .get(getPath(path, product), {
            params,
            ...headers,
            paramsSerializer: {
                serialize: (params: RequestParams) => {
                    const _params: SerializedParams = {};
                    Object.keys(params).forEach((key) => {
                        const value = params[key];
                        if (value instanceof Date) {
                            _params[key] = value.toISOString();
                        } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' || Array.isArray(value)) {
                            _params[key] = value;
                        }
                    });
                    return qs.stringify(_params, { encode: false });
                },
            },
        })
        .catch(detectError);
};

const getFile = async (path: string, product: "senna" | "monza" | "kimball" = "senna", customHeaders?: Record<string, string>): Promise<AxiosResponse> => {
    const headers = await getHttpHeaders(undefined, customHeaders);
    return axios.get(getPath(path, product), { ...headers, responseType: "blob" }).catch(detectError);
};

const uploadFile = async (path: string, data: FormData, product: "senna" | "monza" | "kimball" = "senna", customHeaders?: Record<string, string>): Promise<AxiosResponse> => {
    const headers = await getHttpHeaders("multipart/form-data", customHeaders);
    return axios
        .post(getPath(path, product), data, headers)
        .catch(detectError);
};

const del = async (path: string, product: "senna" | "monza" | "kimball" = "senna", customHeaders?: Record<string, string>): Promise<AxiosResponse> => {
    const headers = await getHttpHeaders(undefined, customHeaders);
    return axios.delete(getPath(path, product), headers).catch(detectError);
};

const post = async <T = unknown>(
    path: string,
    data: unknown,
    requestConfig?: AxiosRequestConfig,
    product: "senna" | "monza" | "kimball" = "senna",
    customHeaders?: Record<string, string>
): Promise<AxiosResponse<T>> => {
    const contentType = requestConfig?.headers?.['Content-Type'] as string;
    const headers = await getHttpHeaders(contentType, customHeaders);
    // Merge requestConfig headers with auth headers (customHeaders take priority)
    const mergedConfig = {
        ...requestConfig,
        headers: {
            ...headers.headers,
            ...requestConfig?.headers
        }
    };
    return axios.post(getPath(path, product), data, mergedConfig).catch(detectError);
};

const put = async (
    path: string, 
    data?: unknown, 
    contentType: string | undefined = undefined, 
    setProgress?: (progress: number) => void, 
    product: "senna" | "monza" | "kimball" = "senna",
    customHeaders?: Record<string, string>
): Promise<AxiosResponse> => {
    const headers = await getHttpHeaders(contentType, customHeaders);
    const config = {
        ...headers,
        onUploadProgress: (progressEvent: import("axios").AxiosProgressEvent) => {
            const total = progressEvent.total ?? 0;
            const loaded = progressEvent.loaded ?? 0;
            const percent = total > 0
                ? Math.round((loaded * 100) / total)
                : 0;
            if (setProgress) {
                setProgress(percent);
            }
            console.log(`Upload progress: ${percent}%`);
        },
    };
    return axios.put(getPath(path, product), data, config).catch(detectError);
};

const patch = async <T = unknown>(
    path: string, 
    data?: unknown, 
    product: "senna" | "monza" | "kimball" = "senna",
    customHeaders?: Record<string, string>
): Promise<AxiosResponse> => {
    const headers = await getHttpHeaders(undefined, customHeaders);
    return axios.patch(getPath(path, product), data, headers).catch(detectError);
};

const detectMaintenance = (error: ApiError): boolean => {
    const authErrorList = ["maintenance-mode-exception"];
    const errorDetails = error.response?.data?.error?.detail;
    const isMatchedAuthError = Array.isArray(errorDetails) 
        ? errorDetails.some((item) => authErrorList.includes(item?.key))
        : false;

    if (error.response?.status === HttpStatusCode.BAD_REQUEST && isMatchedAuthError) {
        localStorage.removeItem("token");
        window.dispatchEvent(new Event("token-removed"));
        return true;
    }

    return false;
};

const detectError = (error: ApiError): Promise<never> => {
    if (detectMaintenance(error)) {
        window.location.href = "/maintenance";
        return Promise.reject(error);
    }

    if (error.response?.status === 401) {
        // Check if this is ANY Keycloak/OIDC related request
        const isKeycloakRequest = error.config?.url?.includes('keycloak') ||
                                error.config?.url?.includes('/realms/') ||
                                error.config?.url?.includes('protocol/openid-connect') ||
                                error.config?.url?.includes('/auth/realms/') ||
                                error.request?.responseURL?.includes('keycloak') ||
                                error.request?.responseURL?.includes('/realms/') ||
                                error.request?.responseURL?.includes('protocol/openid-connect') ||
                                // Check for OIDC library requests
                                error.config?.headers?.['X-Requested-With'] === 'XMLHttpRequest' ||
                                error.config?.url?.includes('openid-connect');

        const isInAuthFlow = typeof window !== 'undefined' && (
            window.location.pathname.includes('/auth/callback') ||
            window.location.pathname.includes('/auth/') ||
            window.location.search.includes('state=') ||
            window.location.search.includes('code=') ||
            (window as any).__KAINAM_IN_AUTH_CALLBACK
        );
        
        // NEVER interfere with ANY Keycloak/OIDC requests
        if (isKeycloakRequest || isInAuthFlow) {
            console.warn('OIDC/Keycloak request failed - letting OIDC library handle this completely');
            return Promise.reject(error);
        }
        
        console.error('Unauthorized access (401) on API request. Authentication required.');
        
        // Only handle our own API requests
        const isOurApiRequest = error.config?.url && (
            error.config.url.includes(process.env.NEXT_PUBLIC_SENNA_API_URL!) ||
            error.config.url.includes(process.env.NEXT_PUBLIC_MONZA_API_URL!) ||
            error.config.url.includes(process.env.NEXT_PUBLIC_KIMBALL_API_URL!)
        );

        if (isOurApiRequest) {
            // Just clear tokens and reject - let components handle redirect
            localStorage.removeItem("token");
            window.dispatchEvent(new Event("token-removed"));
            
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('returnUrl', window.location.pathname);
            }
            
            return Promise.reject(new Error('Authentication required'));
        }
    }

    console.log("API error:", error.message);
    return Promise.reject(error);
};

// Reset retry count on successful authentication
const resetAuthRetryCount = () => {
    authRetryCount = 0;
    isRefreshingToken = false;
};

const getResponseError = (err: ApiError): string => {
    if (err.response?.status === HttpStatusCode.INTERNAL_SERVER_ERROR)
        return "We're sorry, but there was an error processing your request. Please try again later.";

    if (err.response?.status === HttpStatusCode.UNAUTHORIZED) return "Request user don't have access permission.";

    const errorData = err.response?.data?.error;
    if (errorData?.message) {
        return errorData.message;
    }
    if (errorData?.detail && typeof errorData.detail === 'object' && 'message' in errorData.detail) {
        return (errorData.detail as { message?: string }).message || 'Unknown error occurred';
    }
    return 'Unknown error occurred';
};

export { del, get, getFile, getResponseError, patch, post, put, uploadFile, resetAuthRetryCount };