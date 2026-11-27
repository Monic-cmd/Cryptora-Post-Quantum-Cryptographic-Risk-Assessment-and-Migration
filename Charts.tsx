import React, { useState } from 'react';
import type { AlgorithmExposureMetric, BenchmarkAlgorithm } from '../types/pqc';

interface DonutSegment {
  label: string;
  value: number;
  color: string;
  description: string;
}

export function ReadinessDonutChart({
  total,
  vulnerable,
  hybrid,
  safe,
}: {
  total: number;
  vulnerable: number;
  hybrid: number;
  safe: number;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const segments: DonutSegment[] = [
    {
      label: 'Quantum-Vulnerable',
      value: vulnerable,
      color: '#DC2626',
      description: 'Broken by Shor’s algorithm (RSA, ECDSA, ECDH)',
    },
    {
      label: 'Hybrid Transition',
      value: hybrid,
      color: '#1D406E',
      description: 'Dual classical + PQC key exchange deployed',
    },
    {
      label: 'Quantum-Safe',
      value: safe,
      color: '#0D9488',
      description: 'NIST FIPS 203/204/205 or 256-bit symmetric',
    },
  ];

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = total > 0 ? total : 1;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-44 h-44 shrink-0">
        <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90" role="img" aria-label="Post-quantum readiness breakdown chart">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="18"
          />
          {segments.map((seg, idx) => {
            const fraction = seg.value / safeTotal;
            const dashLength = fraction * circumference;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += dashLength;
            const isHovered = hoveredIdx === idx;
            return (
              <circle
                key={seg.label}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHovered ? 22 : 18}
                strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                strokeDashoffset={dashOffset}
                className="transition-all duration-150 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-2xl font-bold text-slate-900 tabular-nums">
            {hoveredIdx !== null ? segments[hoveredIdx].value : total}
          </span>
          <span className="text-xs text-slate-500 max-w-[90px] leading-tight">
            {hoveredIdx !== null ? segments[hoveredIdx].label : 'Total Assets'}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-3">
        {segments.map((seg, idx) => {
          const pct = Math.round((seg.value / safeTotal) * 100);
          return (
            <div
              key={seg.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`p-2.5 rounded-md border transition-colors cursor-default ${
                hoveredIdx === idx
                  ? 'border-slate-300 bg-slate-50'
                  : 'border-transparent hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    {seg.label}
                  </span>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                  {seg.value} ({pct}%)
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 pl-4.5">{seg.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AlgorithmExposureBarChart({
  data,
}: {
  data: AlgorithmExposureMetric[];
}) {
  const [hoveredAlg, setHoveredAlg] = useState<string | null>(null);
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  const barColor = (status: AlgorithmExposureMetric['status']) => {
    switch (status) {
      case 'quantum-safe':
        return 'bg-teal-600';
      case 'hybrid':
        return 'bg-navy-700';
      case 'weak-symmetric':
        return 'bg-amber-600';
      case 'vulnerable':
      default:
        return 'bg-red-600';
    }
  };

  return (
    <div className="space-y-3.5" role="list" aria-label="Cryptographic assets by algorithm">
      {data.map((item) => {
        const widthPct = Math.max(4, Math.round((item.count / maxCount) * 100));
        const active = hoveredAlg === item.algorithm;
        return (
          <div
            key={item.algorithm}
            role="listitem"
            onMouseEnter={() => setHoveredAlg(item.algorithm)}
            onMouseLeave={() => setHoveredAlg(null)}
            className="space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono font-medium text-slate-900 truncate">
                  {item.algorithm}
                </span>
                <span className="text-slate-400 hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-500 hidden sm:inline truncate">
                  {item.family}
                </span>
              </div>
              <span className="font-mono font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                {item.count} assets
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-sm overflow-hidden">
              <div
                className={`h-full rounded-sm transition-opacity duration-150 ${barColor(item.status)} ${
                  hoveredAlg && !active ? 'opacity-50' : 'opacity-100'
                }`}
                style={{ width: `${widthPct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BenchmarkBarChart({
  algorithms,
  metric,
}: {
  algorithms: BenchmarkAlgorithm[];
  metric: 'sizes' | 'latency';
}) {
  if (algorithms.length === 0) return null;

  if (metric === 'sizes') {
    const maxVal = Math.max(
      ...algorithms.flatMap((a) => [a.publicKeyBytes, a.ciphertextOrSignatureBytes]),
      1
    );

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-navy-800 inline-block" aria-hidden="true" />
            <span>Public Key (Bytes)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-teal-600 inline-block" aria-hidden="true" />
            <span>Ciphertext / Signature (Bytes)</span>
          </div>
        </div>

        <div className="space-y-4">
          {algorithms.map((alg) => {
            const pkPct = Math.max(1.5, (alg.publicKeyBytes / maxVal) * 100);
            const ctPct = Math.max(1.5, (alg.ciphertextOrSignatureBytes / maxVal) * 100);
            return (
              <div key={alg.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-semibold text-slate-900 truncate">
                      {alg.name}
                    </span>
                    <span className="text-slate-500 whitespace-nowrap">
                      {alg.family === 'Classical' ? 'Classical' : alg.standardRef}
                    </span>
                  </div>
                  <span className="font-mono text-slate-600 tabular-nums whitespace-nowrap">
                    PK: {alg.publicKeyBytes.toLocaleString()} B · Payload:{' '}
                    {alg.ciphertextOrSignatureBytes.toLocaleString()} B
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="w-full h-2 bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-navy-800 rounded-sm"
                      style={{ width: `${pkPct}%` }}
                    />
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-sm"
                      style={{ width: `${ctPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Latency view
  const maxLatency = Math.max(
    ...algorithms.flatMap((a) => [a.keygenMs, a.encapsOrSignMs, a.decapsOrVerifyMs]),
    0.1
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs bg-navy-800 inline-block" aria-hidden="true" />
          <span>KeyGen (ms)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs bg-teal-600 inline-block" aria-hidden="true" />
          <span>Encaps / Sign (ms)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs bg-slate-500 inline-block" aria-hidden="true" />
          <span>Decaps / Verify (ms)</span>
        </div>
      </div>

      <div className="space-y-4">
        {algorithms.map((alg) => {
          const kgPct = Math.max(1.5, (alg.keygenMs / maxLatency) * 100);
          const signPct = Math.max(1.5, (alg.encapsOrSignMs / maxLatency) * 100);
          const verPct = Math.max(1.5, (alg.decapsOrVerifyMs / maxLatency) * 100);
          return (
            <div key={alg.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-mono font-semibold text-slate-900 truncate">
                  {alg.name}
                </span>
                <span className="font-mono text-slate-600 tabular-nums whitespace-nowrap">
                  {alg.keygenMs.toFixed(2)} / {alg.encapsOrSignMs.toFixed(2)} /{' '}
                  {alg.decapsOrVerifyMs.toFixed(2)} ms
                </span>
              </div>
              <div className="space-y-1">
                <div className="w-full h-1.5 bg-slate-100 rounded-sm overflow-hidden">
                  <div className="h-full bg-navy-800 rounded-sm" style={{ width: `${kgPct}%` }} />
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-sm overflow-hidden">
                  <div className="h-full bg-teal-600 rounded-sm" style={{ width: `${signPct}%` }} />
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-sm overflow-hidden">
                  <div className="h-full bg-slate-500 rounded-sm" style={{ width: `${verPct}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
