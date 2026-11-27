import {
  DEMO_BENCHMARKS,
  DEMO_CBOM_REPORT,
  DEMO_DASHBOARD_SUMMARY,
  DEMO_MIGRATION_ADVISOR,
  DEMO_REPO_SCAN,
  DEMO_RISK_ANALYSIS,
  DEMO_TLS_PRESETS,
} from '../data/demoData';
import type {
  ApiConnectionMode,
  BenchmarkResponse,
  CbomResponse,
  DashboardSummary,
  MigrationAdvisorResponse,
  RepoScanResponse,
  RiskAnalysisResponse,
  TlsScanResult,
} from '../types/pqc';

export interface ApiClientConfig {
  mode: ApiConnectionMode;
  baseUrl: string;
}

export class PqcApiError extends Error {
  status?: number;
  endpoint: string;

  constructor(message: string, endpoint: string, status?: number) {
    super(message);
    this.name = 'PqcApiError';
    this.endpoint = endpoint;
    this.status = status;
  }
}

const DEFAULT_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const STORAGE_KEY = 'qpqc_api_config';

export function loadApiConfig(): ApiClientConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ApiClientConfig>;
      return {
        mode: parsed.mode === 'fastapi' ? 'fastapi' : 'demo',
        baseUrl: typeof parsed.baseUrl === 'string' && parsed.baseUrl.trim()
          ? parsed.baseUrl.trim().replace(/\/+$/, '')
          : DEFAULT_API_BASE_URL,
      };
    }
  } catch {
    // Fall back safely if storage is unavailable
  }
  return {
    mode: 'demo',
    baseUrl: DEFAULT_API_BASE_URL,
  };
}

export function saveApiConfig(config: ApiClientConfig): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        mode: config.mode,
        baseUrl: config.baseUrl.trim().replace(/\/+$/, ''),
      })
    );
  } catch {
    // Ignore storage write errors
  }
}

async function fetchFastApi<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit
): Promise<T> {
  const url = `${baseUrl.replace(/\/+$/, '')}${path}`;
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new PqcApiError(
      `Unable to reach FastAPI backend at ${url}. Verify the server is running and CORS is enabled, or switch back to Demo Data mode.`,
      path
    );
  }

  if (!response.ok) {
    let detail = `FastAPI returned HTTP ${response.status}`;
    try {
      const errBody = (await response.json()) as { detail?: string };
      if (errBody?.detail) {
        detail = `${detail}: ${errBody.detail}`;
      }
    } catch {
      // Keep generic HTTP error
    }
    throw new PqcApiError(detail, path, response.status);
  }

  return (await response.json()) as T;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const pqcApi = {
  async checkHealth(baseUrl: string): Promise<{ status: string; version?: string }> {
    return fetchFastApi<{ status: string; version?: string }>(baseUrl, '/health');
  },

  async getDashboardSummary(config: ApiClientConfig): Promise<DashboardSummary> {
    if (config.mode === 'fastapi') {
      return fetchFastApi<DashboardSummary>(config.baseUrl, '/api/v1/dashboard/summary');
    }
    await delay(180);
    return DEMO_DASHBOARD_SUMMARY;
  },

  async scanTlsHost(
    config: ApiClientConfig,
    hostname: string,
    port: number
  ): Promise<TlsScanResult> {
    const cleanHost = hostname.trim().toLowerCase();
    if (!cleanHost) {
      throw new PqcApiError('Please enter a valid hostname before scanning.', '/api/v1/tls/scan');
    }

    if (config.mode === 'fastapi') {
      return fetchFastApi<TlsScanResult>(config.baseUrl, '/api/v1/tls/scan', {
        method: 'POST',
        body: JSON.stringify({ hostname: cleanHost, port }),
      });
    }

    await delay(320);

    // Strictly return pre-authored sample profiles only; never fabricate live scan output
    const matchedPreset = DEMO_TLS_PRESETS[cleanHost];
    if (matchedPreset) {
      return {
        ...matchedPreset,
        port,
      };
    }

    throw new PqcApiError(
      `Live TLS scanning is disabled in Demo Data mode. Select one of the sample demo profiles (${Object.keys(DEMO_TLS_PRESETS).join(', ')}) or connect a Python FastAPI backend to perform a real TLS handshake for "${cleanHost}".`,
      '/api/v1/tls/scan'
    );
  },

  async getRepoFindings(config: ApiClientConfig): Promise<RepoScanResponse> {
    if (config.mode === 'fastapi') {
      return fetchFastApi<RepoScanResponse>(config.baseUrl, '/api/v1/repo/findings');
    }
    await delay(180);
    return DEMO_REPO_SCAN;
  },

  async getRiskAnalysis(config: ApiClientConfig): Promise<RiskAnalysisResponse> {
    if (config.mode === 'fastapi') {
      return fetchFastApi<RiskAnalysisResponse>(config.baseUrl, '/api/v1/risk/analysis');
    }
    await delay(180);
    return DEMO_RISK_ANALYSIS;
  },

  async getMigrationRecommendations(
    config: ApiClientConfig
  ): Promise<MigrationAdvisorResponse> {
    if (config.mode === 'fastapi') {
      return fetchFastApi<MigrationAdvisorResponse>(
        config.baseUrl,
        '/api/v1/advisor/recommendations'
      );
    }
    await delay(150);
    return DEMO_MIGRATION_ADVISOR;
  },

  async getBenchmarks(config: ApiClientConfig): Promise<BenchmarkResponse> {
    if (config.mode === 'fastapi') {
      return fetchFastApi<BenchmarkResponse>(config.baseUrl, '/api/v1/benchmarks');
    }
    await delay(160);
    return DEMO_BENCHMARKS;
  },

  async getCbomReport(config: ApiClientConfig): Promise<CbomResponse> {
    if (config.mode === 'fastapi') {
      return fetchFastApi<CbomResponse>(config.baseUrl, '/api/v1/cbom');
    }
    await delay(160);
    return DEMO_CBOM_REPORT;
  },
};
