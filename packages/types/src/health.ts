export interface HealthStatus {
  message: string;
  status: 'ok';
  timestamp: string;
}

export interface DbHealthStatus {
  database: 'up';
  latencyMs: number;
  timestamp: string;
}
