import {
  BenchmarkResponse,
  MapDataResponse,
  SolveRequest,
  SolveResponse,
} from "@/types/routing";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "خطای ارتباط با سرور" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  getMap: () => request<MapDataResponse>("/api/map"),
  solve: (payload: SolveRequest) =>
    request<SolveResponse>("/api/solve", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  benchmark: (payload: {
    start_city: string;
    initial_battery: number;
    dls_limit: number;
  }) =>
    request<BenchmarkResponse>("/api/benchmark", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};