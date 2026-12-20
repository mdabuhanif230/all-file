"use client";

/**
 * Typed fetch wrapper for the Express API.
 * - obtains a JWT from /api/token (issued from the Better Auth session)
 * - retries once after refreshing the token on 401
 * - surfaces server error messages instead of generic strings
 */

let cachedToken: string | null = null;
let tokenPromise: Promise<string | null> | null = null;

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

async function fetchToken(): Promise<string | null> {
  if (!tokenPromise) {
    tokenPromise = (async () => {
      try {
        const res = await fetch("/api/token", { cache: "no-store" });
        if (!res.ok) return null;
        const data = await res.json();
        cachedToken = data.token ?? null;
        return cachedToken;
      } catch {
        return null;
      } finally {
        tokenPromise = null;
      }
    })();
  }
  return tokenPromise;
}

export function clearToken() {
  cachedToken = null;
}

export async function getToken(): Promise<string | null> {
  if (cachedToken) return cachedToken;
  return fetchToken();
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** send FormData as-is (file uploads) */
  formData?: FormData;
  /** skip Authorization header (public endpoints) */
  anonymous?: boolean;
  query?: Record<string, string | number | boolean | undefined | null>;
}

export async function apiRequest<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, formData, anonymous, query, headers, ...rest } = options;

  const url = new URL(API_URL + (path.startsWith("/") ? path : `/${path}`));
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
    });
  }

  const send = async (token: string | null): Promise<Response> =>
    fetch(url.toString(), {
      ...rest,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(formData || body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(headers as Record<string, string>),
      },
      body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });

  let token = anonymous ? null : await getToken();
  let response = await send(token);

  // expired/invalid token → refresh once from the Better Auth session and retry
  if (response.status === 401 && !anonymous && !path.startsWith("/auth")) {
    clearToken();
    token = await fetchToken();
    response = await send(token);
  }

  const text = await response.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }

  if (!response.ok) {
    const message = (data.message as string) || `Request failed (${response.status})`;
    const error = new ApiError(message, response.status);
    if (response.status === 401 || response.status === 403) {
      (error as ApiError & { code?: string }).code =
        (data.message as string)?.includes("blocked") ? "blocked" : "auth";
    }
    throw error;
  }

  return data as T;
}

export const api = {
  get: <T = unknown>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T = unknown>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  put: <T = unknown>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  patch: <T = unknown>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T = unknown>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "DELETE", body }),
  upload: <T = unknown>(path: string, formData: FormData, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "POST", formData }),
};

/**
 * Authenticated file download (private product files).
 * Fetches with the JWT, then triggers a browser save with the server's filename.
 */
export async function downloadFile(path: string, fallbackName: string) {
  const token = await getToken();
  const url = API_URL + (path.startsWith("/") ? path : `/${path}`);
  let response = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });

  if (response.status === 401) {
    clearToken();
    const fresh = await fetchToken();
    response = await fetch(url, { headers: fresh ? { Authorization: `Bearer ${fresh}` } : {} });
  }
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    let message = `Download failed (${response.status})`;
    try {
      message = JSON.parse(text).message ?? message;
    } catch {
      /* keep generic */
    }
    throw new ApiError(message, response.status);
  }

  const disposition = response.headers.get("content-disposition") ?? "";
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
  const filename = match ? decodeURIComponent(match[1]) : fallbackName;

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
  return filename;
}

/** Absolute URL for server-hosted images (/uploads/... or remote links) */
export function mediaUrl(path?: string | null): string {
  if (!path) return "";
  if (/^(https?:)?\/\//.test(path) || path.startsWith("data:") || path.startsWith("blob:")) return path;
  const base = API_URL.replace(/\/api\/?$/, "");
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
}
