import React, { useState } from 'react';
import {
  Activity,
  Compass,
  FileCode2,
  FileJson2,
  GlobeLock,
  LayoutDashboard,
  Menu,
  Server,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import { loadApiConfig, saveApiConfig, type ApiClientConfig } from './services/pqcApi';
import type { PageId } from './types/pqc';
import { BackendConfigModal } from './components/BackendConfigModal';
import { DashboardPage } from './pages/DashboardPage';
import { TlsScannerPage } from './pages/TlsScannerPage';
import { RepoScannerPage } from './pages/RepoScannerPage';
import { RiskAnalysisPage } from './pages/RiskAnalysisPage';
import { MigrationAdvisorPage } from './pages/MigrationAdvisorPage';
import { BenchmarkPage } from './pages/BenchmarkPage';
import { CbomReportPage } from './pages/CbomReportPage';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tls', label: 'TLS Scanner', icon: GlobeLock },
  { id: 'repo', label: 'Repository Scanner', icon: FileCode2 },
  { id: 'risk', label: 'Risk Analysis', icon: Activity },
  { id: 'advisor', label: 'Migration Advisor', icon: Compass },
  { id: 'benchmark', label: 'Benchmarks', icon: TrendingUp },
  { id: 'cbom', label: 'CBOM Report', icon: FileJson2 },
];

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apiConfig, setApiConfig] = useState<ApiClientConfig>(() => loadApiConfig());
  const [apiModalOpen, setApiModalOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((item) => item.id === activePage) ?? NAV_ITEMS[0];

  const handleSelectPage = (page: PageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const handleSaveApiConfig = (nextConfig: ApiClientConfig) => {
    saveApiConfig(nextConfig);
    setApiConfig(nextConfig);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            apiConfig={apiConfig}
            onNavigate={handleSelectPage}
            onOpenApiSettings={() => setApiModalOpen(true)}
          />
        );
      case 'tls':
        return (
          <TlsScannerPage
            apiConfig={apiConfig}
            onOpenApiSettings={() => setApiModalOpen(true)}
          />
        );
      case 'repo':
        return (
          <RepoScannerPage
            apiConfig={apiConfig}
            onOpenApiSettings={() => setApiModalOpen(true)}
          />
        );
      case 'risk':
        return (
          <RiskAnalysisPage
            apiConfig={apiConfig}
            onOpenApiSettings={() => setApiModalOpen(true)}
          />
        );
      case 'advisor':
        return (
          <MigrationAdvisorPage
            apiConfig={apiConfig}
            onOpenApiSettings={() => setApiModalOpen(true)}
          />
        );
      case 'benchmark':
        return (
          <BenchmarkPage
            apiConfig={apiConfig}
            onOpenApiSettings={() => setApiModalOpen(true)}
          />
        );
      case 'cbom':
        return (
          <CbomReportPage
            apiConfig={apiConfig}
            onOpenApiSettings={() => setApiModalOpen(true)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center gap-2.5 border-b border-slate-200">
          <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0" aria-hidden="true" />
          <span className="font-display text-base font-bold tracking-tight text-navy-900 whitespace-nowrap">
            Q-PQC Scanner
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPage(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-teal-300' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <div className="font-medium text-slate-700">NIST PQC Reference</div>
          <div>FIPS 203 · FIPS 204 · FIPS 205</div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-white border-r border-slate-200 h-full flex flex-col z-50">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-600" aria-hidden="true" />
                <span className="font-display text-base font-bold text-navy-900">
                  Q-PQC Scanner
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPage(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-teal-300' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-navy-900 whitespace-nowrap hidden sm:inline">
                Q-PQC Scanner
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-700 truncate">
                {currentNav.label}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setApiModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Server className="w-3.5 h-3.5 text-teal-600 shrink-0" aria-hidden="true" />
            <span>
              {apiConfig.mode === 'fastapi' ? 'FastAPI Connected' : 'Demo Data · Configure API'}
            </span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {renderPage()}
        </main>
      </div>

      <BackendConfigModal
        isOpen={apiModalOpen}
        config={apiConfig}
        onClose={() => setApiModalOpen(false)}
        onSave={handleSaveApiConfig}
      />
    </div>
  );
}
