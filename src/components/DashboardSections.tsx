import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LabelList,
  Legend,
  ComposedChart,
  Line,
} from 'recharts';
import {
  ArrowUpRight,
  Banknote,
  Boxes,
  FolderKanban,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  PackageCheck,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  Wallet,
} from 'lucide-react';
import {
  CUSTOMER_AGEING_DATA,
  DAILY_PURCHASE_DATA,
  DAILY_SALES_DATA,
  INITIAL_PROJECTS,
  INITIAL_PURCHASE_ORDERS,
  PROFIT_LOSS_DATA,
  SALESMAN_TARGET_ACTUAL,
  SUPPLIER_AGEING_DATA,
  TOP_CATEGORY_DATA,
  TOP_CUSTOMERS_DATA,
} from '../data/mockData';
import { ModuleRoute, ProductItem } from '../types/erp';
import { formatMoney, formatNumber } from '../utils/format';

/* -------------------------------------------------------------------------- */
/* Shared Modern Card Primitives (Clean airy aesthetic inspired by reference) */
/* -------------------------------------------------------------------------- */

interface ModernCardProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  expandable?: boolean;
}

export const ModernCard: React.FC<ModernCardProps> = ({
  title,
  subtitle,
  action,
  children,
  className = '',
  expandable = true,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {expanded && (
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px] z-40"
          onClick={() => setExpanded(false)}
        />
      )}
      <div
        className={`bg-white dark:bg-[#0f172a] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col ${
          expanded ? 'fixed inset-5 z-50 shadow-2xl' : ''
        } ${className}`}
      >
        <div className="px-5 py-3 bg-gradient-to-r from-[#04474c] to-[#007478] text-white border-b border-[#00585c]/40 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold tracking-tight text-white truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] text-teal-100/85 mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {action}
            {expandable && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="p-1.5 rounded-md text-teal-100 hover:text-white hover:bg-white/15 transition-colors"
                aria-label={`Toggle expand ${title}`}
              >
                {expanded ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </div>
        <div className={`p-4 flex-1 min-h-0 ${expanded ? 'overflow-auto' : ''}`}>{children}</div>
      </div>
    </>
  );
};

interface ModernKpiProps {
  label: string;
  value: string;
  sub: string;
  accentBar: string;
  valueColor: string;
  iconBg: string;
  icon: React.ReactNode;
  onClick?: () => void;
}

export const ModernKpiCard: React.FC<ModernKpiProps> = ({
  label,
  value,
  sub,
  accentBar,
  valueColor,
  iconBg,
  icon,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`relative text-left bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden px-4 py-4 transition-all hover:border-[#006e70]/35 dark:hover:border-teal-500/40 hover:shadow-sm group w-full ${
      onClick ? 'cursor-pointer' : 'cursor-default'
    }`}
  >
    <div className={`absolute top-0 left-0 right-0 h-[3px] ${accentBar}`} />
    <div className="flex items-center gap-3.5">
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${iconBg}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 truncate">
          {label}
        </p>
        <p
          className={`mt-0.5 text-xl lg:text-[22px] font-bold tabular-nums tracking-tight leading-tight ${valueColor}`}
        >
          {value}
        </p>
        {sub && (
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {sub}
          </p>
        )}
      </div>
    </div>
  </button>
);

const SectionHeading: React.FC<{
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, subtitle, actionLabel, onAction }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#04474c] via-[#006468] to-[#007478] text-white rounded-xl px-5 py-3 shadow-xs border border-[#00585c]/40">
    <div>
      <h2 className="text-[15px] font-bold text-white tracking-tight">{title}</h2>
      {subtitle && <p className="text-[11px] text-teal-100/85 mt-0.5">{subtitle}</p>}
    </div>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-1.5 rounded-lg transition-colors"
      >
        <span>{actionLabel}</span>
        <ArrowUpRight className="w-3.5 h-3.5" />
      </button>
    )}
  </div>
);

/* Compact currency formatters for donut center totals */
function compactQar(amount: number) {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(1)}K`;
  return String(Math.round(amount));
}

/* -------------------------------------------------------------------------- */
/* 1. SALES CHARTS SECTION                                                    */
/* -------------------------------------------------------------------------- */

export const SalesChartsSection: React.FC<{
  scaleFactor: number;
  selectedBranch: string;
  onNavigate: (route: ModuleRoute) => void;
}> = ({ scaleFactor, selectedBranch, onNavigate }) => {
  const dailySalesScaled = useMemo(
    () => DAILY_SALES_DATA.map((d) => ({ ...d, value: Math.round(d.value * scaleFactor) })),
    [scaleFactor]
  );
  const topCustomersScaled = useMemo(
    () => TOP_CUSTOMERS_DATA.map((c) => ({ ...c, value: Math.round(c.value * scaleFactor) })),
    [scaleFactor]
  );
  const topMaxCustomer = topCustomersScaled[0]?.value || 1;
  const totalSalesSum = dailySalesScaled.reduce((a, p) => a + p.value, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ModernCard
          title="Daily Sales Trend"
          subtitle={`${selectedBranch} · Total QAR ${formatNumber(totalSalesSum)}`}
          className="lg:col-span-7"
        >
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={dailySalesScaled} margin={{ top: 20, right: 8, left: -12, bottom: 26 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="date"
                angle={-45}
                textAnchor="end"
                tick={{ fontSize: 10, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#64748b' }}
                tickFormatter={(v) => compactQar(Number(v))}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(val: unknown) => [`QAR ${formatNumber(Number(val))}`, 'Sales']}
                contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }}
              />
              <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={26}>
                <LabelList
                  dataKey="value"
                  position="top"
                  formatter={(v: unknown) => (Number(v) >= 5000 ? compactQar(Number(v)) : '')}
                  style={{ fontSize: 9.5, fill: '#334155', fontWeight: 600 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ModernCard>

        <ModernCard
          title="Salesman Target vs Actual"
          subtitle="Quota attainment breakdown"
          className="lg:col-span-5"
          action={
            <button
              type="button"
              onClick={() => onNavigate('quotation')}
              className="text-[11px] font-medium text-white bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-1 rounded-md transition-colors"
            >
              Quotes
            </button>
          }
        >
          <div className="space-y-4">
            <ResponsiveContainer width="100%" height={155}>
              <BarChart
                data={SALESMAN_TARGET_ACTUAL}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10.5, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val: unknown, name: unknown) => [
                    `QAR ${formatNumber(Number(val))}`,
                    String(name),
                  ]}
                  contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }}
                />
                <Bar dataKey="target" name="Target" fill="#e2e8f0" radius={[4, 4, 0, 0]} maxBarSize={30} />
                <Bar dataKey="actual" name="Actual" fill="#0d9488" radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              {SALESMAN_TARGET_ACTUAL.map((row) => {
                const pct = Math.round((row.actual / row.target) * 100);
                return (
                  <div key={row.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800">{row.name}</span>
                      <span className="font-mono text-[11px] tabular-nums text-slate-600">
                        <strong className="text-slate-900">{formatNumber(row.actual)}</strong> / {formatNumber(row.target)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-teal-600 transition-all"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ModernCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ModernCard
          title="Top Customers by Sales Value"
          subtitle="Leading accounts in current period"
          className="lg:col-span-7"
          action={
            <button
              type="button"
              onClick={() => onNavigate('masters')}
              className="text-[11px] font-medium text-white bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-1 rounded-md transition-colors"
            >
              All Customers
            </button>
          }
        >
          <div className="space-y-2.5 max-h-[295px] overflow-y-auto pr-1">
            {topCustomersScaled.slice(0, 10).map((c) => {
              const pct = Math.max(4, Math.round((c.value / topMaxCustomer) * 100));
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => onNavigate('masters')}
                  className="w-full text-left group grid grid-cols-12 items-center gap-3 py-0.5 hover:bg-slate-50 rounded-md px-1 -mx-1 transition-colors"
                >
                  <span className="col-span-5 text-xs font-medium text-slate-700 truncate group-hover:text-slate-950">
                    {c.name}
                  </span>
                  <div className="col-span-5 h-3.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: c.color }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-mono text-[11px] font-semibold tabular-nums text-slate-800">
                    {formatNumber(c.value)}
                  </span>
                </button>
              );
            })}
          </div>
        </ModernCard>

        <ModernCard
          title="Top Categories by Sales"
          subtitle="Share across revenue lines"
          className="lg:col-span-5"
        >
          <div className="space-y-4 pt-2">
            {TOP_CATEGORY_DATA.map((cat) => {
              const total = TOP_CATEGORY_DATA.reduce((a, b) => a + b.value, 0);
              const pct = Math.round((cat.value / total) * 100);
              const valScaled = Math.round(cat.value * scaleFactor);
              return (
                <div key={cat.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{cat.name}</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      QAR <strong className="text-slate-900">{formatNumber(valScaled)}</strong> · {pct}%
                    </span>
                  </div>
                  <div className="h-4 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(4, pct)}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </ModernCard>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. INVENTORY DASHBOARD SECTION (Inspired directly by attached screenshot)  */
/* -------------------------------------------------------------------------- */

const INV_CATEGORY_COLORS: Record<string, string> = {
  'RAW MATERIALS': '#1d4ed8',
  Branding: '#7c3aed',
  Fabrication: '#b45309',
  Signage: '#15803d',
};

export const InventoryDashboardSection: React.FC<{
  products: ProductItem[];
  inventoryCounts: { low: number; normal: number; high: number };
  onNavigate: (route: ModuleRoute) => void;
}> = ({ products, inventoryCounts, onNavigate }) => {
  const [subTab, setSubTab] = useState<'overview' | 'alerts' | 'locations'>('overview');

  const computed = useMemo(() => {
    const itemsWithVal = products.map((p) => ({
      ...p,
      totalValue: p.stockQty * p.unitCost,
    }));
    const totalValue = itemsWithVal.reduce((a, b) => a + b.totalValue, 0);
    const totalSkus = inventoryCounts.low + inventoryCounts.normal + inventoryCounts.high;

    const catMap: Record<string, number> = {};
    const locMap: Record<string, { value: number; skus: number; low: number }> = {};

    for (const item of itemsWithVal) {
      catMap[item.category] = (catMap[item.category] || 0) + item.totalValue;
      if (!locMap[item.warehouse]) {
        locMap[item.warehouse] = { value: 0, skus: 0, low: 0 };
      }
      locMap[item.warehouse].value += item.totalValue;
      locMap[item.warehouse].skus += 1;
      if (item.status === 'Low Stock') locMap[item.warehouse].low += 1;
    }

    const categories = Object.entries(catMap)
      .map(([name, value]) => ({
        name,
        value,
        color: INV_CATEGORY_COLORS[name] || '#475569',
      }))
      .sort((a, b) => b.value - a.value);

    const locations = Object.entries(locMap)
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.value - a.value);

    const highestItems = [...itemsWithVal].sort((a, b) => b.totalValue - a.totalValue);
    const lowStockItems = itemsWithVal.filter((i) => i.status === 'Low Stock');

    return { totalValue, totalSkus, categories, locations, highestItems, lowStockItems };
  }, [products, inventoryCounts]);

  const maxCatVal = computed.categories[0]?.value || 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#04474c] via-[#006468] to-[#007478] text-white rounded-xl px-4 py-3 shadow-xs border border-[#00585c]/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/20 text-white flex items-center justify-center shrink-0">
            <Boxes className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-[15px] font-bold text-white tracking-tight">
              Store Stock Dashboard
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-white/15 border border-white/20 rounded-lg p-0.5">
            {(
              [
                ['overview', 'Overview'],
                ['alerts', `Low Stock (${computed.lowStockItems.length})`],
                ['locations', `Locations (${computed.locations.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSubTab(key)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  subTab === key
                    ? 'bg-white text-[#00585c] shadow-xs font-semibold'
                    : 'text-teal-50 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-1.5 rounded-lg transition-colors"
          >
            <span>Manage Stock</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4-Column Store KPI Row matching sample screenshot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ModernKpiCard
          label="Total Inventory Value"
          value={formatMoney(computed.totalValue, 'QAR', 2)}
          sub="Across all stores at unit cost"
          accentBar="bg-blue-600"
          valueColor="text-blue-700"
          iconBg="bg-blue-50 text-blue-700"
          icon={<Banknote className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('inventory')}
        />
        <ModernKpiCard
          label="Total Line Items"
          value={formatNumber(computed.totalSkus)}
          sub={`${inventoryCounts.low} low · ${inventoryCounts.normal} normal · ${inventoryCounts.high} high`}
          accentBar="bg-emerald-600"
          valueColor="text-emerald-700"
          iconBg="bg-emerald-50 text-emerald-700"
          icon={<PackageCheck className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('inventory')}
        />
        <ModernKpiCard
          label="Categories"
          value={formatNumber(computed.categories.length)}
          sub="Active material & product lines"
          accentBar="bg-violet-600"
          valueColor="text-violet-700"
          iconBg="bg-violet-50 text-violet-700"
          icon={<Layers className="w-4.5 h-4.5" />}
          onClick={() => setSubTab('overview')}
        />
        <ModernKpiCard
          label="Storage Locations"
          value={formatNumber(computed.locations.length)}
          sub="D-RING, Salwa Road & Industrial Area"
          accentBar="bg-amber-500"
          valueColor="text-amber-700"
          iconBg="bg-amber-50 text-amber-700"
          icon={<MapPin className="w-4.5 h-4.5" />}
          onClick={() => setSubTab('locations')}
        />
      </div>

      {subTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Value by Category Donut with Center Total */}
            <ModernCard
              title="Value by Category"
              subtitle="Share of total stock value"
              className="lg:col-span-5"
            >
              <div className="flex flex-col sm:flex-row items-center gap-3 h-full">
                <div className="relative w-full sm:w-[54%] h-[225px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={computed.categories}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={58}
                        outerRadius={88}
                        paddingAngle={1.5}
                      >
                        {computed.categories.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} stroke="#fff" strokeWidth={1.5} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: unknown, name: unknown) => [
                          formatMoney(Number(val)),
                          String(name),
                        ]}
                        contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                      QAR {compactQar(computed.totalValue)}
                    </span>
                    <span className="text-[10px] text-slate-500">Total Value</span>
                  </div>
                </div>

                <div className="w-full sm:w-[46%] space-y-2.5 text-xs">
                  {computed.categories.map((cat) => (
                    <div key={cat.name} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-[3px] shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="text-slate-700 font-medium truncate">{cat.name}</span>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-slate-800 tabular-nums shrink-0">
                        {formatNumber(cat.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </ModernCard>

            {/* Top Categories by Stock Value horizontal progress bar tracks */}
            <ModernCard
              title="Top Categories by Stock Value"
              subtitle="Ranked by total valuation on hand"
              className="lg:col-span-7"
            >
              <div className="space-y-4 pt-1">
                {computed.categories.map((cat) => {
                  const pct = Math.max(4, Math.round((cat.value / maxCatVal) * 100));
                  const share =
                    computed.totalValue > 0
                      ? ((cat.value / computed.totalValue) * 100).toFixed(1)
                      : '0.0';
                  return (
                    <div
                      key={cat.name}
                      className="grid grid-cols-12 items-center gap-3 text-xs"
                    >
                      <span className="col-span-4 sm:col-span-3 font-medium text-slate-700 truncate">
                        {cat.name}
                      </span>
                      <div className="col-span-5 sm:col-span-6 h-4 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: cat.color }}
                        />
                      </div>
                      <span className="col-span-3 text-right font-mono text-[11px] font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatMoney(cat.value, 'QAR', 0)}{' '}
                        <span className="text-slate-400 font-normal">({share}%)</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </ModernCard>
          </div>

          {/* Highest Value Items in Stock table */}
          <ModernCard
            title="Highest Value Items in Stock"
            subtitle="Ranked by quantity × unit cost across all warehouses"
            action={
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="text-xs font-medium text-white bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-1 rounded-md transition-colors"
              >
                Full Inventory
              </button>
            }
            expandable={false}
          >
            <div className="overflow-x-auto -mx-4 -mb-4">
              <table className="w-full text-xs border-collapse min-w-[740px]">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-y border-slate-100 text-[11px]">
                    <th className="py-2.5 px-4 text-left font-medium w-10">#</th>
                    <th className="py-2.5 px-3 text-left font-medium">Item</th>
                    <th className="py-2.5 px-3 text-left font-medium">SKU</th>
                    <th className="py-2.5 px-3 text-left font-medium">Category</th>
                    <th className="py-2.5 px-3 text-right font-medium">Qty</th>
                    <th className="py-2.5 px-3 text-right font-medium">Rate</th>
                    <th className="py-2.5 px-4 text-right font-medium">Total Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {computed.highestItems.slice(0, 7).map((item, idx) => (
                    <tr
                      key={item.sku}
                      onClick={() => onNavigate('inventory')}
                      className="hover:bg-slate-50/90 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-4 font-mono text-slate-400">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{item.name}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">{item.sku}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className="text-[11px] font-medium"
                          style={{ color: INV_CATEGORY_COLORS[item.category] || '#334155' }}
                        >
                          {item.category}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                        {formatNumber(item.stockQty)} {item.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                        {formatMoney(item.unitCost)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-emerald-700">
                        {formatMoney(item.totalValue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ModernCard>
        </>
      )}

      {subTab === 'alerts' && (
        <ModernCard
          title="Low Stock Reorder Alerts"
          subtitle="Items currently below minimum reorder threshold"
          expandable={false}
        >
          {computed.lowStockItems.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              All tracked SKUs are above reorder level.
            </p>
          ) : (
            <div className="overflow-x-auto -mx-4 -mb-4">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-y border-slate-100">
                    <th className="py-2.5 px-4 text-left font-medium">SKU / Item</th>
                    <th className="py-2.5 px-3 text-left font-medium">Warehouse</th>
                    <th className="py-2.5 px-3 text-right font-medium">On Hand</th>
                    <th className="py-2.5 px-3 text-right font-medium">Reorder Level</th>
                    <th className="py-2.5 px-4 text-right font-medium">Est. Restock Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {computed.lowStockItems.map((item) => {
                    const deficit = Math.max(0, item.reorderLevel - item.stockQty);
                    return (
                      <tr
                        key={item.sku}
                        onClick={() => onNavigate('inventory')}
                        className="hover:bg-amber-50/40 cursor-pointer"
                      >
                        <td className="py-2.5 px-4">
                          <div className="font-mono text-[11px] text-amber-700 font-semibold">
                            {item.sku}
                          </div>
                          <div className="font-medium text-slate-900">{item.name}</div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{item.warehouse}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-700 tabular-nums">
                          {item.stockQty} {item.unit}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-600 tabular-nums">
                          {item.reorderLevel} {item.unit}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {formatMoney(deficit * item.unitCost)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </ModernCard>
      )}

      {subTab === 'locations' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {computed.locations.map((loc) => {
            const share =
              computed.totalValue > 0 ? Math.round((loc.value / computed.totalValue) * 100) : 0;
            return (
              <button
                key={loc.name}
                type="button"
                onClick={() => onNavigate('inventory')}
                className="text-left bg-white rounded-xl border border-slate-200 p-4 hover:border-slate-300 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{loc.name}</span>
                  <span className="font-mono text-xs text-slate-500">{share}% share</span>
                </div>
                <p className="font-mono text-lg font-bold text-blue-700 tabular-nums">
                  {formatMoney(loc.value, 'QAR', 0)}
                </p>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: `${share}%` }} />
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>{loc.skus} tracked SKUs</span>
                  <span aria-hidden="true">·</span>
                  <span className={loc.low > 0 ? 'text-amber-700 font-medium' : 'text-emerald-700'}>
                    {loc.low} low stock
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. PURCHASE DASHBOARD SECTION                                              */
/* -------------------------------------------------------------------------- */

export const PurchaseDashboardSection: React.FC<{
  scaleFactor: number;
  selectedBranch: string;
  onNavigate: (route: ModuleRoute) => void;
}> = ({ scaleFactor, selectedBranch, onNavigate }) => {
  const dailyPurchaseScaled = useMemo(
    () => DAILY_PURCHASE_DATA.map((d) => ({ ...d, value: Math.round(d.value * scaleFactor) })),
    [scaleFactor]
  );
  const totalSupplierAgeing = SUPPLIER_AGEING_DATA.reduce((a, b) => a + b.amount, 0);
  const totalPoVal = INITIAL_PURCHASE_ORDERS.reduce((a, p) => a + p.totalAmount, 0);
  const receivedVal = INITIAL_PURCHASE_ORDERS.filter((p) => p.status === 'RECEIVED').reduce(
    (a, p) => a + p.totalAmount,
    0
  );
  const pendingCount = INITIAL_PURCHASE_ORDERS.filter((p) => p.status === 'PENDING').length;

  return (
    <div className="space-y-4">
      <SectionHeading
        title="Purchase & Supplier Overview"
        actionLabel="Open Purchase Orders"
        onAction={() => onNavigate('purchase')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ModernKpiCard
          label="Active PO Value"
          value={formatMoney(totalPoVal, 'QAR', 0)}
          sub={`${INITIAL_PURCHASE_ORDERS.length} active purchase orders`}
          accentBar="bg-teal-600"
          valueColor="text-teal-700"
          iconBg="bg-teal-50 text-teal-700"
          icon={<ShoppingCart className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('purchase')}
        />
        <ModernKpiCard
          label="Received Goods"
          value={formatMoney(receivedVal, 'QAR', 0)}
          sub="Delivered & posted to stock"
          accentBar="bg-emerald-600"
          valueColor="text-emerald-700"
          iconBg="bg-emerald-50 text-emerald-700"
          icon={<PackageCheck className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('purchase')}
        />
        <ModernKpiCard
          label="Pending Approval"
          value={String(pendingCount)}
          sub="Purchase orders awaiting sign-off"
          accentBar="bg-amber-500"
          valueColor="text-amber-700"
          iconBg="bg-amber-50 text-amber-700"
          icon={<AlertTriangle className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('purchase')}
        />
        <ModernKpiCard
          label="Total Supplier Ageing"
          value={formatMoney(totalSupplierAgeing, 'QAR', 0)}
          sub="43% aged above 180 days"
          accentBar="bg-rose-600"
          valueColor="text-rose-700"
          iconBg="bg-rose-50 text-rose-700"
          icon={<Wallet className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('cashflow')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ModernCard
          title="Daily Purchase"
          subtitle={`Procurement activity in ${selectedBranch}`}
          className="lg:col-span-7"
        >
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dailyPurchaseScaled} margin={{ top: 18, right: 8, left: -12, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="date"
                angle={-35}
                textAnchor="end"
                tick={{ fontSize: 10, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#64748b' }}
                tickFormatter={(v) => compactQar(Number(v))}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(val: unknown) => [`QAR ${formatNumber(Number(val))}`, 'Purchase']}
                contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }}
              />
              <Bar dataKey="value" fill="#0d9488" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </ModernCard>

        <ModernCard
          title="Supplier - Ageing Summary"
          subtitle="Payables distribution by days"
          className="lg:col-span-5"
        >
          <div className="flex flex-col sm:flex-row items-center gap-2 h-full">
            <div className="relative w-full sm:w-[54%] h-[225px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={SUPPLIER_AGEING_DATA}
                    dataKey="amount"
                    nameKey="bucket"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={1.2}
                  >
                    {SUPPLIER_AGEING_DATA.map((entry) => (
                      <Cell key={entry.bucket} fill={entry.color} stroke="#fff" strokeWidth={1.5} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown, name: unknown) => [
                      formatMoney(Number(val)),
                      String(name),
                    ]}
                    contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                  {compactQar(totalSupplierAgeing)}
                </span>
                <span className="text-[9.5px] text-slate-500">QAR Due</span>
              </div>
            </div>
            <div className="w-full sm:w-[46%] space-y-1.5 text-[11px]">
              {SUPPLIER_AGEING_DATA.map((s) => (
                <div key={s.bucket} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-[2px] shrink-0" style={{ backgroundColor: s.color }} />
                    <span className="text-slate-700 truncate">{s.bucket}</span>
                  </div>
                  <span className="font-mono text-slate-600 tabular-nums shrink-0">{s.percent}%</span>
                </div>
              ))}
            </div>
          </div>
        </ModernCard>
      </div>

      <ModernCard
        title="Recent Purchase Orders"
        expandable={false}
      >
        <div className="overflow-x-auto -mx-4 -mb-4">
          <table className="w-full text-xs border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-y border-slate-100 text-[11px]">
                <th className="py-2.5 px-4 text-left font-medium">PO #</th>
                <th className="py-2.5 px-3 text-left font-medium">Supplier</th>
                <th className="py-2.5 px-3 text-left font-medium">Category</th>
                <th className="py-2.5 px-3 text-left font-medium">Expected</th>
                <th className="py-2.5 px-3 text-center font-medium">Status</th>
                <th className="py-2.5 px-4 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {INITIAL_PURCHASE_ORDERS.map((po) => (
                <tr
                  key={po.poNo}
                  onClick={() => onNavigate('purchase')}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="py-2.5 px-4 font-mono font-semibold text-[#0284c7]">{po.poNo}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-900">{po.supplier}</td>
                  <td className="py-2.5 px-3 text-slate-600">{po.category}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">{po.expectedDate}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`text-[11px] font-semibold ${
                        po.status === 'RECEIVED'
                          ? 'text-emerald-700'
                          : po.status === 'APPROVED'
                            ? 'text-blue-700'
                            : 'text-amber-700'
                      }`}
                    >
                      {po.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {formatMoney(po.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ModernCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. ACCOUNTS & FINANCE DASHBOARD SECTION                                    */
/* -------------------------------------------------------------------------- */

export const AccountsDashboardSection: React.FC<{
  onNavigate: (route: ModuleRoute) => void;
}> = ({ onNavigate }) => {
  const totalCustAgeing = CUSTOMER_AGEING_DATA.reduce((a, b) => a + b.amount, 0);
  const totalSuppAgeing = SUPPLIER_AGEING_DATA.reduce((a, b) => a + b.amount, 0);
  const totalNetProfitH2 = PROFIT_LOSS_DATA.reduce((a, b) => a + b.netProfit, 0);

  return (
    <div className="space-y-4">
      <SectionHeading
        title="Accounts & Finance"
        actionLabel="Open 3M Cashflow Dashboard"
        onAction={() => onNavigate('cashflow')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ModernKpiCard
          label="Customer Receivables"
          value={formatMoney(totalCustAgeing, 'QAR', 0)}
          sub="43% aged over 180 days"
          accentBar="bg-blue-600"
          valueColor="text-blue-700"
          iconBg="bg-blue-50 text-blue-700"
          icon={<Banknote className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('cashflow')}
        />
        <ModernKpiCard
          label="Supplier Payables"
          value={formatMoney(totalSuppAgeing, 'QAR', 0)}
          sub="Across open vendor bills & PDCs"
          accentBar="bg-amber-500"
          valueColor="text-amber-700"
          iconBg="bg-amber-50 text-amber-700"
          icon={<Wallet className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('cashflow')}
        />
        <ModernKpiCard
          label="Net Profit (H2 2026)"
          value={formatMoney(totalNetProfitH2, 'QAR', 0)}
          sub="Jul–Dec cumulative earnings"
          accentBar="bg-emerald-600"
          valueColor="text-emerald-700"
          iconBg="bg-emerald-50 text-emerald-700"
          icon={<TrendingUp className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('reports')}
        />
        <ModernKpiCard
          label="3M Cashflow Net"
          value="-QAR 1,696,693"
          sub="M1 & M3 shortage · click to simulate"
          accentBar="bg-rose-600"
          valueColor="text-rose-700"
          iconBg="bg-rose-50 text-rose-700"
          icon={<AlertTriangle className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('cashflow')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ModernCard
          title="Profit & Loss Trend"
          subtitle="6-month revenue, expenses & net profit"
          className="lg:col-span-6"
          action={
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-[11px] font-medium text-white bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-1 rounded-md transition-colors"
            >
              Full Statement
            </button>
          }
        >
          <ResponsiveContainer width="100%" height={250}>
            <ComposedChart data={PROFIT_LOSS_DATA} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val: unknown, name: unknown) => [formatMoney(Number(val), 'QAR', 0), String(name)]}
                contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="revenue" name="Revenue" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={24} />
              <Bar dataKey="expenses" name="Expenses" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={24} />
              <Line type="monotone" dataKey="netProfit" name="Net Profit" stroke="#16a34a" strokeWidth={2.5} dot={{ r: 3.5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </ModernCard>

        <ModernCard
          title="Customer - Ageing Summary"
          subtitle="Receivable days distribution"
          className="lg:col-span-6"
        >
          <div className="flex flex-col sm:flex-row items-center gap-3 h-full">
            <div className="relative w-full sm:w-[54%] h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={CUSTOMER_AGEING_DATA}
                    dataKey="amount"
                    nameKey="bucket"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={1.2}
                  >
                    {CUSTOMER_AGEING_DATA.map((entry) => (
                      <Cell key={entry.bucket} fill={entry.color} stroke="#fff" strokeWidth={1.5} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown, name: unknown) => [formatMoney(Number(val)), String(name)]}
                    contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                  QAR {compactQar(totalCustAgeing)}
                </span>
                <span className="text-[9.5px] text-slate-500">Receivable</span>
              </div>
            </div>
            <div className="w-full sm:w-[46%] space-y-2 text-[11.5px]">
              {CUSTOMER_AGEING_DATA.map((s) => (
                <div key={s.bucket} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-[3px] shrink-0" style={{ backgroundColor: s.color }} />
                    <span className="text-slate-700 truncate">{s.bucket}</span>
                  </div>
                  <span className="font-mono text-slate-600 tabular-nums shrink-0">{s.percent}%</span>
                </div>
              ))}
            </div>
          </div>
        </ModernCard>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. PROJECT MANAGEMENT DASHBOARD SECTION                                    */
/* -------------------------------------------------------------------------- */

export const ProjectsDashboardSection: React.FC<{
  onNavigate: (route: ModuleRoute) => void;
}> = ({ onNavigate }) => {
  const totalBudget = INITIAL_PROJECTS.reduce((a, p) => a + p.budget, 0);
  const totalSpent = INITIAL_PROJECTS.reduce((a, p) => a + p.spent, 0);
  const avgCompletion = Math.round(
    INITIAL_PROJECTS.reduce((a, p) => a + p.completion, 0) / INITIAL_PROJECTS.length
  );
  const atRisk = INITIAL_PROJECTS.filter((p) => p.status === 'At Risk').length;

  return (
    <div className="space-y-4">
      <SectionHeading
        title="Project Management"
        actionLabel="Open Projects Module"
        onAction={() => onNavigate('projects')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ModernKpiCard
          label="Active Projects"
          value={String(INITIAL_PROJECTS.length)}
          sub="Across branding, retail & signage"
          accentBar="bg-indigo-600"
          valueColor="text-indigo-700"
          iconBg="bg-indigo-50 text-indigo-700"
          icon={<FolderKanban className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('projects')}
        />
        <ModernKpiCard
          label="Total Contract Budget"
          value={formatMoney(totalBudget, 'QAR', 0)}
          sub="Approved client scope value"
          accentBar="bg-blue-600"
          valueColor="text-blue-700"
          iconBg="bg-blue-50 text-blue-700"
          icon={<Banknote className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('projects')}
        />
        <ModernKpiCard
          label="Budget Spent"
          value={formatMoney(totalSpent, 'QAR', 0)}
          sub={`${Math.round((totalSpent / totalBudget) * 100)}% of total budget used`}
          accentBar="bg-emerald-600"
          valueColor="text-emerald-700"
          iconBg="bg-emerald-50 text-emerald-700"
          icon={<TrendingUp className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('projects')}
        />
        <ModernKpiCard
          label="Avg. Completion"
          value={`${avgCompletion}%`}
          sub={`${atRisk} project flagged at risk`}
          accentBar="bg-amber-500"
          valueColor="text-amber-700"
          iconBg="bg-amber-50 text-amber-700"
          icon={<AlertTriangle className="w-4.5 h-4.5" />}
          onClick={() => onNavigate('projects')}
        />
      </div>

      <ModernCard
        title="Project Delivery Ledger"
        expandable={false}
      >
        <div className="overflow-x-auto -mx-4 -mb-4">
          <table className="w-full text-xs border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-y border-slate-100 text-[11px]">
                <th className="py-2.5 px-4 text-left font-medium">Project</th>
                <th className="py-2.5 px-3 text-left font-medium">Client</th>
                <th className="py-2.5 px-3 text-right font-medium">Budget</th>
                <th className="py-2.5 px-3 text-right font-medium">Spent</th>
                <th className="py-2.5 px-3 text-left font-medium w-44">Completion</th>
                <th className="py-2.5 px-4 text-center font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {INITIAL_PROJECTS.map((pr) => (
                <tr
                  key={pr.code}
                  onClick={() => onNavigate('projects')}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="py-2.5 px-4">
                    <div className="font-mono text-[11px] font-semibold text-[#0284c7]">{pr.code}</div>
                    <div className="font-medium text-slate-900">{pr.name}</div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{pr.client}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900">
                    {formatMoney(pr.budget, 'QAR', 0)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                    {formatMoney(pr.spent, 'QAR', 0)}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            pr.status === 'At Risk'
                              ? 'bg-rose-500'
                              : pr.status === 'Completed'
                                ? 'bg-emerald-500'
                                : 'bg-indigo-600'
                          }`}
                          style={{ width: `${pr.completion}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] tabular-nums w-8 text-right text-slate-700">
                        {pr.completion}%
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <span
                      className={`text-[11px] font-semibold ${
                        pr.status === 'Completed'
                          ? 'text-emerald-700'
                          : pr.status === 'At Risk'
                            ? 'text-rose-600'
                            : 'text-blue-700'
                      }`}
                    >
                      {pr.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ModernCard>
    </div>
  );
};
