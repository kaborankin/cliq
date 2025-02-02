// lib/api.ts
import { handleApiError } from "@/lib/utils/apiUtils";
import { APIError } from '@/types/index';

interface ApiConfig {
  baseUrl: string;
  authorize?: (headers: Record<string, string>) => Record<string, string>;
  logRequest?: boolean;
  summaryLog?: boolean;
  headers?: Record<string, string>;
  retry?: boolean;
}

interface ApiOptions extends Omit<RequestInit, 'headers'> {
    config: ApiConfig;
    headers?: Record<string, string>;
    logRequest?: boolean;
    summaryLog?: boolean;
    retry?: boolean;
}

export class CustomAPIError extends Error {
    status?: number;
    data?: unknown;
    rawBody?: string;
    constructor(message: string, status?: number, data?: unknown, rawBody?: string) {
        super(message);
        this.name = 'CustomAPIError';
        this.status = status;
        this.data = data;
        this.rawBody = rawBody;
        Object.setPrototypeOf(this, CustomAPIError.prototype);
    }
}

// Authorization strategies
const bearerTokenAuth = (apiKey: string) => (headers: Record<string, string>): Record<string, string> => {
  if (apiKey && apiKey.trim() !== '') {
    headers["Authorization"] = `Bearer ${apiKey}`;
      console.log(`[apiCall] Authorization header added with key: ${apiKey.slice(0, 6)}...${apiKey.slice(-4)}`)
  }
   return headers;
}

const noAuth = (headers: Record<string, string>): Record<string, string> => {
    return headers;
}

// Configuration object for different APIs
export const apiConfigs: Record<string, ApiConfig> = {
    printful: {
        baseUrl: 'https://api.printful.com',
        authorize: (headers: Record<string, string>) => {
            return bearerTokenAuth(process.env.PRINTFUL_API_KEY || '')(headers);
        },
        headers: { "Content-Type": "application/json; charset=utf-8" },
        retry: true,
    },
    printify: {
        baseUrl: 'https://api.printify.com/v1',
        authorize: (headers: Record<string, string>) => {
            const apiKey = process.env.PRINTIFY_API_KEY || '';
            console.log(`[apiConfigs.printify] PRINTIFY_API_KEY: ${apiKey.slice(0, 6)}...${apiKey.slice(-4)}`); // Log the API key
            return bearerTokenAuth(apiKey)(headers);
        },
        headers: { "Content-Type": "application/json; charset=utf-8" },
        retry: false
    },
    generic: {
        baseUrl: '',
        authorize: (headers: Record<string, string>) => {
            return noAuth(headers);
        },
        headers: { "Content-Type": "application/json; charset=utf-8" },
        retry: false
    }
};

function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


export const apiCall = async <T>(url: string, options: ApiOptions): Promise<T> => {
    const {config, headers: optionsHeaders, logRequest, summaryLog, retry = false} = options;
    const mergedHeaders = {
        ...(config.headers || {}),
        ...(optionsHeaders || {})
    }

    const authorizedHeaders = config.authorize ? config.authorize(mergedHeaders) : mergedHeaders;
    if (logRequest) {
        console.log(`[API Call] BaseURL: ${config.baseUrl}, Method: ${options.method || "GET"}, URL: ${url}`);
        console.log('[API Call] Request Headers:', authorizedHeaders);
        if (options.method !== 'GET' && options.body) {
            console.log('[API Call] Request Body:', options.body);
        }
    }

  let retryCount = 0;
    const maxRetries = 3; // Set a max retry value to avoid infinite loops

    while (retryCount <= maxRetries) {
       try {
            const response = await fetch(config.baseUrl + url, {
                ...options,
                headers: authorizedHeaders,
                cache: 'no-store',
            });
            if (logRequest) {
                console.log(`[API Call] Response Status: ${response.status} - ${response.statusText}`);
            }
              if (!response.ok) {
                let errorData: APIError = { message: response.statusText, status: response.status };
                let rawBody: string | undefined;
                try {
                  rawBody = await response.text();
                  errorData = JSON.parse(rawBody) as APIError;
                   if (logRequest) {
                       console.log('[API Call] Response JSON Error:', errorData);
                     }
                } catch (e) {
                     console.error("[API Call] Error parsing error JSON:", e);
                     if (logRequest) {
                       console.log('[API Call] Raw Response Body (JSON parse failed):', rawBody)
                      }
                    errorData = { message: `Invalid JSON response from API: ${response.statusText}`, status: response.status }
                }
                  if (response.status === 429 && retry && retryCount < maxRetries) { // only retry 429 if retry is set and under max limit.
                        const retryAfter = response.headers.get("retry-after") || 1;
                        const waitTime = (Number(retryAfter)) * 1000;

                        console.log(`[apiCall] Received 429. Retrying in ${waitTime} ms. Retry count ${retryCount}`);
                        retryCount++
                        await delay(waitTime)
                        continue;
                    }

                    throw new CustomAPIError(`API Error: ${response.status} - ${errorData.message}`, response.status, errorData, rawBody);
             }

                let responseData: unknown;
                try {
                    responseData = await response.json()
                     if (logRequest && !summaryLog ) {
                          console.log('[API Call] Response JSON Data:', responseData);
                      } else if (logRequest && summaryLog) {
                        console.log('[API Call] Response JSON Data: (Summary)', typeof responseData === 'object' && responseData !== null ? Object.keys(responseData).length : responseData )
                   }
                } catch (e) {
                      console.error('[API Call] Error parsing JSON Response Body', e);
                    throw new CustomAPIError(`API Error: Invalid JSON response: ${response.statusText}`, response.status);
                 }

                  return responseData as T; // Narrow to type T

        } catch (error) {
            if (error instanceof CustomAPIError) {
                handleApiError(error, `API Call Failed: ${url}`);
            } else if (error instanceof TypeError || error instanceof Error && error.message.startsWith('NetworkError')) {
                handleApiError(error, `API Call Failed (Network Error): ${url}`);
            } else {
                handleApiError(error, `API Call Failed (Unexpected Error): ${url}`);
            }
            throw error;
       }
    }
  // if it reaches this point it has failed all retry attempts.
    throw new CustomAPIError(`[apiCall] Max retries reached. API Call Failed: ${url}`, 429)

};