import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Database,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShieldHalf,
} from 'lucide-react';
import type { ApiSourceMeta, QuantumReadinessStatus, RiskPriority } from '../types/pqc';

export function ReadinessLabel({ status }: { status: QuantumReadinessStatus }) {
  switch (status) {
    case 'quantum-safe':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" aria-hidden="true" />
          Quantum-Safe
        </span>
      );
    case 'hybrid':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-800 whitespace-nowrap">
          <ShieldHalf className="w-3.5 h-3.5 text-navy-700 shrink-0" aria-hidden="true" />
          Hybrid PQC
        </span>
      );
    case 'weak-symmetric':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
          Weak Primitive
        </span>
      );
    case 'vulnerable':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
          <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
          Quantum-Vulnerable
        </span>
      );
  }
}

export function PriorityLabel({ priority }: { priority: RiskPriority }) {
  const styles: Record<RiskPriority, { text: string; label: string }> = {
    P0: { text: 'text-red-700 font-semibold', label: 'P0 · Immediate' },
    P1: { text: 'text-amber-700 font-semibold', label: 'P1 · Short-Term' },
    P2: { text: 'text-navy-800 font-medium', label: 'P2 · Medium-Term' },
    P3: { text: 'text-slate-600 font-medium', label: 'P3 · Monitor' },
  };
  const cfg = styles[priority];
  return <span className={`text-xs whitespace-nowrap tabular-nums ${cfg.text}`}>{cfg.label}</span>;
}

export function DemoDataNotice({
  meta,
  onOpenApiSettings,
}: {
  meta?: ApiSourceMeta;
  onOpenApiSettings: () => void;
}) {
  if (!meta) return null;

  if (!meta.isDemoData) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-600">
        <div className="flex items-center gap-2 min-w-0">
          <Database className="w-3.5 h-3.5 text-teal-600 shrink-0" aria-hidden="true" />
          <span className="font-medium text-slate-900">FastAPI Backend</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-slate-500 truncate">{meta.endpoint}</span>
        </div>
        <button
          type="button"
          onClick={onOpenApiSettings}
          className="text-teal-700 hover:text-teal-900 font-medium underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Configure Endpoint
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-navy-50 border border-slate-200 rounded-lg text-xs text-slate-700">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
        <Database className="w-3.5 h-3.5 text-navy-800 shrink-0" aria-hidden="true" />
        <span className="font-semibold text-navy-900">Demo Data Mode</span>
        <span aria-hidden="true">·</span>
        <span>{meta.sourceLabel}</span>
        <span aria-hidden="true" className="hidden sm:inline">·</span>
        <span className="font-mono text-slate-500 hidden sm:inline">{meta.endpoint}</span>
      </div>
      <button
        type="button"
        onClick={onOpenApiSettings}
        className="text-navy-800 hover:text-teal-700 font-medium underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
      >
        Connect FastAPI Backend
      </button>
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
  onOpenApiSettings,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  onOpenApiSettings?: () => void;
}) {
  return (
    <div
      role="alert"
      className="bg-white border border-red-200 rounded-lg p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">{message}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onOpenApiSettings && (
          <button
            type="button"
            onClick={onOpenApiSettings}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            API Settings
          </button>
        )}
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-navy-900 rounded-md hover:bg-navy-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden" aria-busy="true" aria-label="Loading data">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div className="h-4 w-48 bg-slate-200 rounded" />
        <div className="h-4 w-24 bg-slate-100 rounded" />
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="h-3.5 bg-slate-100 rounded w-1/3" />
            <div className="h-3.5 bg-slate-100 rounded w-1/4" />
            <div className="h-3.5 bg-slate-100 rounded w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
