import React, { useMemo, useState } from 'react';
import {
  Boxes,
  FolderKanban,
  Globe,
  Landmark,
  Layers,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { COUNTRIES, I18N } from '../data/countryData';
import {
  CUSTOMER_AGEING_DATA,
  INITIAL_PROJECTS,
  INITIAL_PURCHASE_ORDERS,
  SALESMEN,
} from '../data/mockData';
import {
  CalendarEvent,
  CashflowLineItem,
  CompanyId,
  CompanyInfo,
  CountryCode,
  LanguageCode,
  ModuleRoute,
  ProductItem,
  QuotationRow,
} from '../types/erp';
import { formatMoney } from '../utils/format';
import { CalendarWidget } from './CalendarWidget';
import { SalesSummaryLedger } from './SalesSummaryLedger';
import { ThreeBucketTheory } from './ThreeBucketTheory';
import {
  AccountsDashboardSection,
  InventoryDashboardSection,
  ModernKpiCard,
  ProjectsDashboardSection,
  PurchaseDashboardSection,
  SalesChartsSection,
} from './DashboardSections';

type DashboardModule = 'buckets' | 'sales' | 'purchase' | 'inventory' | 'accounts' | 'projects';

const ALL_MODULES: DashboardModule[] = [
  'buckets',
  'sales',
  'purchase',
  'inventory',
  'accounts',
  'projects',
];

const MODULE_META: {
  id: DashboardModule;
  label: string;
  icon: React.FC<{ className?: string }>;
  activeClass: string;
}[] = [
  { id: 'buckets', label: '3 Buckets', icon: Layers, activeClass: 'bg-slate-900 text-white border-slate-900' },
  { id: 'sales', label: 'Sales', icon: TrendingUp, activeClass: 'bg-[#1a3578] text-white border-[#1a3578]' },
  { id: 'purchase', label: 'Purchase', icon: ShoppingCart, activeClass: 'bg-teal-700 text-white border-teal-700' },
  { id: 'inventory', label: 'Inventory', icon: Boxes, activeClass: 'bg-blue-700 text-white border-blue-700' },
  { id: 'accounts', label: 'Accounts', icon: Landmark, activeClass: 'bg-emerald-700 text-white border-emerald-700' },
  { id: 'projects', label: 'Projects', icon: FolderKanban, activeClass: 'bg-indigo-700 text-white border-indigo-700' },
];

interface HomeDashboardProps {
  companies: CompanyInfo[];
  selectedCompany: CompanyInfo;
  onCompanyChange: (id: CompanyId) => void;
  selectedBranch: string;
  onBranchChange: (b: string) => void;
  quotations: QuotationRow[];
  calendarEvents: CalendarEvent[];
  products: ProductItem[];
  cashflowItems: CashflowLineItem[];
  onAddCalendarEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  onDeleteCalendarEvent: (id: string) => void;
  inventoryCounts: { low: number; normal: number; high: number };
  selectedCountry: CountryCode;
  onCountryChange: (code: CountryCode) => void;
  language: LanguageCode;
  onOpenCountryReport: () => void;
  onNavigate: (route: ModuleRoute) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  companies,
  selectedCompany,
  onCompanyChange,
  selectedBranch,
  onBranchChange,
  quotations,
  calendarEvents,
  products,
  cashflowItems,
  onAddCalendarEvent,
  onDeleteCalendarEvent,
  inventoryCounts,
  selectedCountry,
  onCountryChange,
  language,
  onOpenCountryReport,
  onNavigate,
}) => {
  const t = I18N[language];
  const countryProfile = COUNTRIES.find((c) => c.code === selectedCountry) || COUNTRIES[0];
  const [fromDate, setFromDate] = useState('2026-12-01');
  const [toDate, setToDate] = useState('2026-12-31');
  const [salesman, setSalesman] = useState('All Salesmen');
  const [selectedModules, setSelectedModules] = useState<DashboardModule[]>(ALL_MODULES);
  const [lastRefreshed, setLastRefreshed] = useState('22 Dec 2026');

  const isAllSelected = selectedModules.length === ALL_MODULES.length;

  // Smart toggle: if all 5 are active and user clicks one, isolate that module in 1 click.
  // Otherwise toggle that module in/out of the active combination (keeping at least 1 selected).
  const toggleModule = (mod: DashboardModule) => {
    setSelectedModules((prev) => {
      if (prev.length === ALL_MODULES.length) {
        return [mod];
      }
      if (prev.includes(mod)) {
        const next = prev.filter((m) => m !== mod);
        return next.length === 0 ? ALL_MODULES : next;
      }
      return [...prev, mod];
    });
  };

  const toggleOnly = (mod: DashboardModule) => {
    setSelectedModules([mod]);
  };

  const scaleFactor = useMemo(() => {
    let factor = countryProfile.shareFactor;
    if (selectedCompany.id === 'thasaamah') factor *= 1.18;
    if (selectedBranch === 'SALWA ROAD') factor *= 0.62;
    if (selectedBranch === 'INDUSTRIAL AREA') factor *= 0.48;
    if (selectedBranch === 'WEST BAY') factor *= 0.74;
    if (selectedBranch === 'LUSAIL') factor *= 0.56;
    if (salesman === 'SHIBU IBRAHIM') factor *= 0.71;
    if (salesman === 'Soorya') factor *= 0.22;
    if (salesman === 'Mahroof Ali Mon') factor *= 0.07;
    return factor;
  }, [countryProfile.shareFactor, selectedCompany.id, selectedBranch, salesman]);

  const showBuckets = selectedModules.includes('buckets');
  const showSales = selectedModules.includes('sales');
  const showPurchase = selectedModules.includes('purchase');
  const showInventory = selectedModules.includes('inventory');
  const showAccounts = selectedModules.includes('accounts');
  const showProjects = selectedModules.includes('projects');

  const handleRefresh = () => {
    setLastRefreshed(
      new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    );
  };

  // Summary metrics for the Combined Executive Pulse when 2+ modules are active
  const invoicedVal = Math.round(154246 * scaleFactor);
  const purchaseVal = INITIAL_PURCHASE_ORDERS.reduce((a, p) => a + p.totalAmount, 0);
  const inventoryVal = useMemo(
    () => products.reduce((a, p) => a + p.stockQty * p.unitCost, 0),
    [products]
  );
  const receivablesVal = CUSTOMER_AGEING_DATA.reduce((a, b) => a + b.amount, 0);
  const projectBudgetVal = INITIAL_PROJECTS.reduce((a, p) => a + p.budget, 0);

  return (
    <div className="px-4 lg:px-7 py-5 space-y-5 max-w-[1680px] mx-auto">
      {/* Executive Header Row */}
      <section className="space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] lg:text-[24px] font-bold text-[#071e2b] dark:text-white tracking-tight leading-tight">
              {t.dashboardTitle}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Updated {lastRefreshed} · All amounts in {countryProfile.currency}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a]">
              <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-teal-300 shrink-0" />
              <select
                aria-label="Select Country"
                value={selectedCountry}
                onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                className="bg-transparent text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code} className="text-slate-900">
                    {c.name} ({c.currency})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenCountryReport}
              className="h-9 px-3.5 rounded-lg bg-[#16346e] hover:bg-[#112a59] text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t.countryReportBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              className="h-9 px-3.5 rounded-lg border border-[#c8dcfb] dark:border-sky-500/40 bg-[#ebf3ff] dark:bg-sky-500/15 hover:bg-[#dceaff] dark:hover:bg-sky-500/25 text-xs font-semibold text-[#1a56b8] dark:text-sky-300 inline-flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t.refresh}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('cashflow')}
              className="h-9 px-3.5 rounded-lg bg-[#0b1a2e] hover:bg-[#162943] text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors border border-[#0b1a2e] dark:border-slate-700"
            >
              <Landmark className="w-3.5 h-3.5 text-teal-300" />
              <span>{t.cashflowCta}</span>
            </button>
          </div>
        </div>

        {/* Underline Module Tab Strip */}
        <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedModules(ALL_MODULES)}
            className={`relative px-3.5 py-2.5 text-[12.5px] font-semibold whitespace-nowrap transition-colors border-b-2 -mb-px ${
              isAllSelected
                ? 'border-[#006e70] text-[#006e70] dark:border-teal-400 dark:text-teal-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            All Modules
          </button>

          {MODULE_META.map((mod) => {
            const active = selectedModules.includes(mod.id) && !isAllSelected;
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => toggleModule(mod.id)}
                onDoubleClick={() => toggleOnly(mod.id)}
                className={`relative px-3.5 py-2.5 text-[12.5px] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors border-b-2 -mb-px ${
                  active
                    ? 'border-[#006e70] text-[#006e70] dark:border-teal-400 dark:text-teal-300 font-semibold'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{mod.label}</span>
              </button>
            );
          })}
        </div>

        {/* 5-Column Context Filter Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">From</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#006e70]/25 focus:border-[#006e70]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">To</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#006e70]/25 focus:border-[#006e70]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Company</span>
            <select
              value={selectedCompany.id}
              onChange={(e) => onCompanyChange(e.target.value as CompanyId)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#006e70]/25 focus:border-[#006e70]"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id === 'everprint' ? 'Everprint Advertising' : c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Branch</span>
            <select
              value={selectedBranch}
              onChange={(e) => onBranchChange(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#006e70]/25 focus:border-[#006e70]"
            >
              {selectedCompany.branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Salesman</span>
            <select
              value={salesman}
              onChange={(e) => setSalesman(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#006e70]/25 focus:border-[#006e70]"
            >
              {SALESMEN.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Combined Executive Pulse Strip */}
      {selectedModules.length >= 2 && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {showSales && (
            <ModernKpiCard
              label="Invoiced Sales"
              value={formatMoney(invoicedVal, 'QAR', 0)}
              sub=""
              accentBar="bg-blue-600"
              valueColor="text-[#071e2b] dark:text-white"
              iconBg="bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400"
              icon={<TrendingUp className="w-5 h-5" />}
              onClick={() => toggleOnly('sales')}
            />
          )}
          {showPurchase && (
            <ModernKpiCard
              label="Active Purchase Orders"
              value={formatMoney(purchaseVal, 'QAR', 0)}
              sub={`${INITIAL_PURCHASE_ORDERS.length} orders`}
              accentBar="bg-emerald-500"
              valueColor="text-[#071e2b] dark:text-white"
              iconBg="bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
              icon={<ShoppingBag className="w-5 h-5" />}
              onClick={() => toggleOnly('purchase')}
            />
          )}
          {showInventory && (
            <ModernKpiCard
              label="Store Stock Value"
              value={formatMoney(inventoryVal, 'QAR', 0)}
              sub={`${inventoryCounts.low} low stock alerts`}
              accentBar="bg-blue-600"
              valueColor="text-[#071e2b] dark:text-white"
              iconBg="bg-indigo-50 dark:bg-indigo-500/15 text-blue-600 dark:text-blue-400"
              icon={<Boxes className="w-5 h-5" />}
              onClick={() => toggleOnly('inventory')}
            />
          )}
          {showAccounts && (
            <ModernKpiCard
              label="Customer Receivables"
              value={formatMoney(receivablesVal, 'QAR', 0)}
              sub=""
              accentBar="bg-teal-600"
              valueColor="text-[#071e2b] dark:text-white"
              iconBg="bg-[#e3f5f3] dark:bg-teal-500/15 text-[#006e70] dark:text-teal-300"
              icon={<Landmark className="w-5 h-5" />}
              onClick={() => toggleOnly('accounts')}
            />
          )}
          {!showSales && !showPurchase && showProjects && (
            <ModernKpiCard
              label="Project Portfolio"
              value={formatMoney(projectBudgetVal, 'QAR', 0)}
              sub={`${INITIAL_PROJECTS.length} active projects`}
              accentBar="bg-indigo-600"
              valueColor="text-[#071e2b] dark:text-white"
              iconBg="bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-400"
              icon={<FolderKanban className="w-5 h-5" />}
              onClick={() => toggleOnly('projects')}
            />
          )}
        </section>
      )}

      {/* 3-BUCKET THEORY FRAMEWORK (Sales -> Invoice -> Cash live from 3M Cashflow) */}
      {showBuckets && (
        <ThreeBucketTheory
          scaleFactor={scaleFactor}
          branch={selectedBranch}
          companyName={selectedCompany.name}
          openingCash={selectedCompany.defaultOpeningCash}
          quotations={quotations}
          calendarEvents={calendarEvents}
          cashflowItems={cashflowItems}
          onNavigate={onNavigate}
        />
      )}

      {/* SALES MODULE */}
      {showSales && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Sales Performance & Pipeline
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Interactive funnel & stage ledger, daily sales trend, top customers & quota attainment
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quotation')}
              className="text-xs font-semibold text-[#1a3578] hover:underline"
            >
              Open Quotations
            </button>
          </div>

          <SalesSummaryLedger
            scaleFactor={scaleFactor}
            branch={selectedBranch}
            companyName={selectedCompany.name}
            salesman={salesman}
            fromDate={fromDate}
            toDate={toDate}
            quotations={quotations}
            calendarEvents={calendarEvents}
            onNavigate={onNavigate}
          />

          <SalesChartsSection
            scaleFactor={scaleFactor}
            selectedBranch={selectedBranch}
            onNavigate={onNavigate}
          />
        </section>
      )}

      {/* INVENTORY MODULE (Store Stock Dashboard matching reference image) */}
      {showInventory && (
        <section>
          <InventoryDashboardSection
            products={products}
            inventoryCounts={inventoryCounts}
            onNavigate={onNavigate}
          />
        </section>
      )}

      {/* PURCHASE MODULE */}
      {showPurchase && (
        <section>
          <PurchaseDashboardSection
            scaleFactor={scaleFactor}
            selectedBranch={selectedBranch}
            onNavigate={onNavigate}
          />
        </section>
      )}

      {/* ACCOUNTS & FINANCE MODULE */}
      {showAccounts && (
        <section>
          <AccountsDashboardSection onNavigate={onNavigate} />
        </section>
      )}

      {/* PROJECT MANAGEMENT MODULE */}
      {showProjects && (
        <section>
          <ProjectsDashboardSection onNavigate={onNavigate} />
        </section>
      )}

      {/* FORECAST CALENDAR (Shown for Sales or Accounts) */}
      {(showSales || showAccounts) && (
        <section>
          <CalendarWidget
            events={calendarEvents}
            companyId={selectedCompany.id}
            onAddEvent={onAddCalendarEvent}
            onDeleteEvent={onDeleteCalendarEvent}
          />
        </section>
      )}
    </div>
  );
};
