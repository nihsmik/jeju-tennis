import type { ApiResponse } from "./types";

const BASE = "/api/tennis";

export async function fetchTennis<T>(
  action: string,
  params?: Record<string, string>
): Promise<ApiResponse<T>> {
  const qs = new URLSearchParams({ action, ...(params ?? {}) });
  const res = await fetch(`${BASE}?${qs}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// SWR fetcher: key is [action, params?]
export async function swrFetcher<T>(
  key: [string, Record<string, string>?]
): Promise<T> {
  const [action, params] = key;
  const resp = await fetchTennis<T>(action, params);
  if (!resp.ok) {
    throw new Error(resp.error?.message ?? "API error");
  }
  return resp.data;
}
