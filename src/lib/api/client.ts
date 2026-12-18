import { API_BASE_URL } from "@/lib/api/config";

// Backend envelope contract from Docs/06-API-CLIENT-AND-DATA-FLOW.md.
export type ApiMeta = {
  page?: number;
  limit?: number;
  total?: number;
  nextCursor?: string | null;
};

export type ApiSuccess<T> = {
  success: true;
  data: T;
  meta?: ApiMeta;
};

export type ApiFailure = {
  success: false;
  error: { code: string; message: string; details?: unknown };
};

// Normalized client error so feature components never parse raw backend payloads.
export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(
    message: string,
    options: { status: number; code: string; details?: unknown },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
  }
}

const STATUS_MESSAGES: Record<number, string> = {
  400: "The request could not be processed. Please check your input.",
  401: "Please log in again to continue.",
  403: "You do not have permission to perform this action.",
  404: "The requested item could not be found.",
  409: "This item was changed elsewhere. Please refresh and try again.",
  422: "Some fields need your attention. Please review and try again.",
  429: "Too many attempts. Please wait a moment and try again.",
  500: "Something went wrong on the server. Please try again.",
};

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: BodyInit | Record<string, unknown>;
};

type EnvelopeResult<T> = { data: T; meta?: ApiMeta };

// What: single HTTP transport shared by every PulseAid business API call.
// Why: keeps base URL, `/api/v1` prefix, credentials, JSON parsing and error
// normalization in one place while components stay free of raw fetch.
// How: prefixes the path, sends session cookies, converts plain objects to JSON,
// and unwraps the backend `{ success, data, meta }` envelope.
async function requestEnvelope<T>(
  path: string,
  options: RequestOptions = {},
): Promise<EnvelopeResult<T>> {
  const { body, headers, ...rest } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const isPlainObject =
    body !== undefined && !isFormData && typeof body === "object" && body !== null;

  const url = `${API_BASE_URL}/api/v1${path.startsWith("/") ? path : `/${path}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(isPlainObject ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body:
        body === undefined
          ? undefined
          : isPlainObject
            ? JSON.stringify(body)
            : (body as BodyInit),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      "Could not reach the PulseAid server. Check your connection and try again.",
      { status: 0, code: "NETWORK_ERROR" },
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiSuccess<T>
    | ApiFailure
    | null;

  if (!response.ok || payload?.success === false) {
    const failure = payload && payload.success === false ? payload : null;
    throw new ApiError(
      failure?.error?.message ||
        STATUS_MESSAGES[response.status] ||
        "Something went wrong. Please try again.",
      {
        status: response.status,
        code: failure?.error?.code || `HTTP_${response.status}`,
        details: failure?.error?.details,
      },
    );
  }

  if (payload && typeof payload === "object" && "data" in payload) {
    return { data: payload.data as T, meta: payload.meta };
  }

  return { data: payload as T };
}

// Standard business call: returns only the unwrapped `data` value.
export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const result = await requestEnvelope<T>(path, options);
  return result.data;
}

// Paginated/list call: keeps the envelope `meta` alongside the `data` payload.
export async function apiFetchPage<T>(
  path: string,
  options: RequestOptions = {},
): Promise<EnvelopeResult<T>> {
  return requestEnvelope<T>(path, options);
}
