export interface HealthResponse {
  status: string;
  service: string;
  version: string;
}

export interface ApiStatusState {
  isConnected: boolean;
  health: HealthResponse | null;
  error: string | null;
  latencyMs: number | null;
}
