import React, { useState } from 'react';
import { CheckCircle2, Server, X, AlertCircle, Loader2 } from 'lucide-react';
import { pqcApi, type ApiClientConfig } from '../services/pqcApi';

interface BackendConfigModalProps {
  isOpen: boolean;
  config: ApiClientConfig;
  onClose: () => void;
  onSave: (nextConfig: ApiClientConfig) => void;
}

const FASTAPI_ENDPOINTS = [
  { method: 'GET', path: '/health', purpose: 'Backend health & version probe' },
  { method: 'GET', path: '/api/v1/dashboard/summary', purpose: 'Aggregated asset & risk metrics' },
  { method: 'POST', path: '/api/v1/tls/scan', purpose: 'Live TLS handshake & certificate inspection' },
  { method: 'GET', path: '/api/v1/repo/findings', purpose: 'AST / regex cryptographic API scan results' },
  { method: 'GET', path: '/api/v1/risk/analysis', purpose: 'HNDL Mosca theorem risk inventory' },
  { method: 'GET', path: '/api/v1/advisor/recommendations', purpose: 'NIST FIPS 203/204/205 migration rules' },
  { method: 'GET', path: '/api/v1/benchmarks', purpose: 'liboqs classical vs. PQC benchmark suite' },
  { method: 'GET', path: '/api/v1/cbom', purpose: 'CycloneDX 1.6 CBOM JSON export' },
];

export function BackendConfigModal({
  isOpen,
  config,
  onClose,
  onSave,
}: BackendConfigModalProps) {
  const [mode, setMode] = useState(config.mode);
  const [baseUrl, setBaseUrl] = useState(config.baseUrl);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await pqcApi.checkHealth(baseUrl);
      setTestResult({
        ok: true,
        message: `Connected successfully (${res.status}${res.version ? ` · v${res.version}` : ''}).`,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : 'Connection failed.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      mode,
      baseUrl: baseUrl.trim().replace(/\/+$/, '') || 'http://localhost:8000',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-config-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <Server className="w-4 h-4 text-navy-800" aria-hidden="true" />
            <h2 id="api-config-title" className="text-base font-semibold text-slate-900">
              Data Source & Python FastAPI Configuration
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close configuration dialog"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleApply} className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Active Data Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('demo')}
                className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                  mode === 'demo'
                    ? 'border-navy-800 bg-navy-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900">Sample Demo Data</div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Uses realistic, pre-authored demonstration data. Live TLS handshakes are disabled.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('fastapi')}
                className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                  mode === 'fastapi'
                    ? 'border-teal-600 bg-teal-50/50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900">Python FastAPI REST API</div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Routes all scanner, risk, benchmark, and CBOM requests to your FastAPI service.
                </p>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="fastapi-url" className="block text-xs font-semibold text-slate-700">
              FastAPI Base URL
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="fastapi-url"
                type="url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="http://localhost:8000"
                className="flex-1 px-3.5 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing || !baseUrl.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-navy-900 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                Test /health
              </button>
            </div>

            {testResult && (
              <div
                className={`mt-2 flex items-start gap-2 text-xs p-3 rounded-md border ${
                  testResult.ok
                    ? 'bg-teal-50 border-teal-200 text-teal-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">
              Expected FastAPI REST Contract
            </div>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2 px-3 font-medium">Method</th>
                    <th className="py-2 px-3 font-medium">Endpoint</th>
                    <th className="py-2 px-3 font-medium">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FASTAPI_ENDPOINTS.map((ep) => (
                    <tr key={ep.path} className="hover:bg-slate-50/70">
                      <td className="py-2 px-3 font-mono font-semibold text-navy-800 whitespace-nowrap">
                        {ep.method}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-700 whitespace-nowrap">
                        {ep.path}
                      </td>
                      <td className="py-2 px-3 text-slate-600">{ep.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-navy-900 rounded-md hover:bg-navy-800 transition-colors cursor-pointer"
            >
              Save Data Source
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
