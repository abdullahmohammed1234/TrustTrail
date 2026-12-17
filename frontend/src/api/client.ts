import type {
  ApiErrorBody,
  HealthResponse,
  InvestigationRequest,
  InvestigationResponse,
} from "./types";
import { ApiClientError } from "./types";
import { isValidInvestigationResponse } from "./validate";

const DEFAULT_BASE = "http://127.0.0.1:5000";

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined;
  const base = (raw && raw.trim()) || DEFAULT_BASE;
  return base.replace(/\/$/, "");
}

async function parseError(res: Response): Promise<ApiClientError> {
  let code = "INTERNAL_ERROR";
  let message = "The investigation service returned an unexpected error.";
  let details: ApiErrorBody["error"]["details"] = [];

  try {
    const body = (await res.json()) as ApiErrorBody;
    if (body?.error?.code) code = body.error.code;
    if (body?.error?.message) message = body.error.message;
    if (Array.isArray(body?.error?.details)) details = body.error.details;
  } catch {
    // Non-JSON error body — keep safe defaults (never include response text that may echo input).
  }

  return new ApiClientError(code, message, res.status, details ?? []);
}

export async function checkHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const url = `${getApiBaseUrl()}/api/health`;
  let res: Response;
  try {
    res = await fetch(url, { method: "GET", signal });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new ApiClientError(
      "NETWORK_ERROR",
      "Cannot reach the TrustTrail API. Confirm the backend is running and VITE_API_BASE_URL is correct.",
      0,
    );
  }
  if (!res.ok) {
    throw await parseError(res);
  }
  return (await res.json()) as HealthResponse;
}

const INVESTIGATE_TIMEOUT_MS = 20_000;

export async function investigate(
  request: InvestigationRequest,
  signal?: AbortSignal,
): Promise<InvestigationResponse> {
  const url = `${getApiBaseUrl()}/api/investigate`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), INVESTIGATE_TIMEOUT_MS);
  const onOuterAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", onOuterAbort, { once: true });
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    if (controller.signal.aborted && !signal?.aborted) {
      throw new ApiClientError(
        "NETWORK_ERROR",
        "The investigation request timed out. Confirm the Flask API is running and try again.",
        0,
      );
    }
    throw new ApiClientError(
      "NETWORK_ERROR",
      "Cannot reach the TrustTrail API. Confirm the backend is running and VITE_API_BASE_URL is correct.",
      0,
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onOuterAbort);
  }

  if (!res.ok) {
    throw await parseError(res);
  }

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw new ApiClientError(
      "INTERNAL_ERROR",
      "Received a non-JSON response from the investigation service.",
      res.status,
    );
  }

  if (!isValidInvestigationResponse(data)) {
    throw new ApiClientError(
      "INTERNAL_ERROR",
      "Received an unexpected response from the investigation service.",
      res.status,
    );
  }
  return data;
}
