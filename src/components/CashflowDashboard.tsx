import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Download,
  Plus,
  RefreshCw,
  RotateCcw,
  Scale,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CashflowBucket,
  CashflowCategory,
  CashflowLineItem,
  CashflowType,
  CompanyId,
  CompanyInfo,
  CurrencyCode,
  RiskLevel,
} from '../types/erp';
import { exportToCsv, formatMoney, formatNumber } from '../utils/format';

interface CashflowDashboardProps {
  companies: CompanyInfo[];
  selectedCompany: CompanyInfo;
  onCompanyChange: (id: CompanyId) => void;
  items: CashflowLineItem[];
  onToggleItem: (id: string) => void;
  onToggleAllVisible: (ids: string[], included: boolean) => void;
  onAddItem: (item: Omit<CashflowLineItem, 'id'>) => void;
  onResetItems: () => void;
  onNotify: (msg: string) => void;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const CashflowDashboard: React.FC<CashflowDashboardProps> = ({
  companies,
  selectedCompany,
  onCompanyChange,
  items,
  onToggleItem,
  onToggleAllVisible,
  onAddItem,
  onResetItems,
  onNotify,
}) => {
  const [monthIdx, setMonthIdx] = useState(11); // December
  const [year, setYear] = useState('2026');
  const [openingCashInput, setOpeningCashInput] = useState('1081551.32');
  const [currency, setCurrency] = useState<CurrencyCode>('QAR');
  const [refreshStamp, setRefreshStamp] = useState('12:48:52 PM');

  // Monthly breakdown expand/collapse rows
  const [inflowExpanded, setInflowExpanded] = useState(true);
  const [outflowExpanded, setOutflowExpanded] = useState(true);

  // Interactive shortage simulation mode
  const [simulateActive, setSimulateActive] = useState(false);
  const [collectionDelayPct, setCollectionDelayPct] = useState(25);

  // Table Filters (all preserved)
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | CashflowType>('ALL');
  const [bucketFilter, setBucketFilter] = useState<'ALL' | CashflowBucket>('ALL');
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [ageSort, setAgeSort] = useState<'DEFAULT' | 'ASC' | 'DESC'>('DEFAULT');
  const [ageOp, setAgeOp] = useState<'>=' | '<=' | '>' | '='>('>=');
  const [ageFrom, setAgeFrom] = useState('');

  // Add item modal (preserved)
  const [showAdd, setShowAdd] = useState(false);
  const [newCode, setNewCode] = useState('121010999');
  const [newItemName, setNewItemName] = useState('');
  const [newCategory, setNewCategory] = useState<CashflowCategory>('Payment Expected');
  const [newBucket, setNewBucket] = useState<CashflowBucket>('M1');
  const [newAmount, setNewAmount] = useState('250000');
  const [newDate, setNewDate] = useState('2026-12-28');
  const [newAge, setNewAge] = useState('0');
  const [newRisk, setNewRisk] = useState<RiskLevel>('NORMAL');

  const lineItemsRef = useRef<HTMLElement | null>(null);

  const openingCash = Number(openingCashInput) || 0;

  const monthTitle = (offset: number) => {
    const d = new Date(Number(year), monthIdx + offset, 1);
    return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  };

  // Start month <input type="month"> value
  const startMonthValue = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
  const handleStartMonthChange = (val: string) => {
    const [y, m] = val.split('-');
    if (y && m) {
      setYear(y);
      setMonthIdx(Math.max(0, Math.min(11, Number(m) - 1)));
    }
  };

  // Compute M1, M2, M3 from included line items (with optional live shortage stress test)
  const buckets = useMemo(() => {
    const factor = simulateActive ? Math.max(0, (100 - collectionDelayPct) / 100) : 1;

    const calcBucket = (b: CashflowBucket, open: number, label: string) => {
      const active = items.filter((i) => i.bucket === b && i.included);
      const rawExpected = active
        .filter((i) => i.category === 'Payment Expected')
        .reduce((a, r) => a + r.amount, 0);
      const paymentExpected = rawExpected * factor;
      const pdcReceived = active
        .filter((i) => i.category === 'PDC Received')
        .reduce((a, r) => a + r.amount, 0);
      const pdcIssued = active
        .filter((i) => i.category === 'PDC Issued')
        .reduce((a, r) => a + r.amount, 0);
      const expense = active
        .filter((i) => i.category === 'EXPENSE')
        .reduce((a, r) => a + r.amount, 0);

      const totalIn = paymentExpected + pdcReceived;
      const totalOut = pdcIssued + expense;
      const net = totalIn - totalOut;
      const close = open + net;

      return {
        bucket: b,
        label,
        open,
        close,
        paymentExpected,
        pdcReceived,
        pdcIssued,
        expense,
        totalIn,
        totalOut,
        net,
        shortage: close < 0,
      };
    };

    const m1 = calcBucket('M1', openingCash, monthTitle(0));
    const m2 = calcBucket('M2', m1.close, monthTitle(1));
    const m3 = calcBucket('M3', m2.close, monthTitle(2));
    return [m1, m2, m3];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, openingCash, simulateActive, collectionDelayPct, monthIdx, year]);

  const totalIn3M = buckets.reduce((a, b) => a + b.totalIn, 0);
  const totalOut3M = buckets.reduce((a, b) => a + b.totalOut, 0);
  const net3M = totalIn3M - totalOut3M;

  // Peak shortage (most negative closing cash across M1..M3)
  const peakShortage = useMemo(() => {
    const lowest = buckets.reduce((min, b) => (b.close < min.close ? b : min), buckets[0]);
    if (lowest && lowest.close < 0) {
      return { amount: Math.abs(lowest.close), month: lowest.label, hasShortage: true };
    }
    return { amount: lowest?.close ?? 0, month: lowest?.label ?? '', hasShortage: false };
  }, [buckets]);

  // Collection intelligence metrics
  const expectedTotal = useMemo(
    () =>
      items
        .filter((i) => i.included && i.category === 'Payment Expected')
        .reduce((a, r) => a + r.amount, 0),
    [items]
  );
  const collectedSoFar = 2811358.42;
  const efficiencyPct =
    expectedTotal > 0 ? Math.min(100, (collectedSoFar / expectedTotal) * 100) : 0;

  const highRiskItems = useMemo(
    () => items.filter((i) => i.included && (i.risk === 'HIGH' || i.risk === 'CRITICAL')),
    [items]
  );
  const highRiskTotal = useMemo(
    () => highRiskItems.reduce((a, r) => a + r.amount, 0),
    [highRiskItems]
  );
  const riskRatioPct = items.length ? (highRiskItems.length / items.length) * 100 : 0;
  const overdue30Amt = useMemo(
    () => items.filter((i) => i.included && i.invAge > 30).reduce((a, r) => a + r.amount, 0),
    [items]
  );
  const largestOutstanding = useMemo(() => {
    const inflows = items.filter((i) => i.included && i.type === 'Inflow');
    return inflows.length ? Math.max(...inflows.map((i) => i.amount)) : 0;
  }, [items]);

  const activeCount = items.filter((i) => i.included).length;

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const ageNum = ageFrom.trim() !== '' ? Number(ageFrom) : null;

    const list = items.filter((row) => {
      if (typeFilter !== 'ALL' && row.type !== typeFilter) return false;
      if (bucketFilter !== 'ALL' && row.bucket !== bucketFilter) return false;
      if (riskFilter !== 'ALL' && row.risk !== riskFilter) return false;
      if (q) {
        const hit =
          row.code.toLowerCase().includes(q) ||
          row.item.toLowerCase().includes(q) ||
          row.category.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (ageNum !== null && !Number.isNaN(ageNum)) {
        if (ageOp === '>=' && !(row.invAge >= ageNum)) return false;
        if (ageOp === '<=' && !(row.invAge <= ageNum)) return false;
        if (ageOp === '>' && !(row.invAge > ageNum)) return false;
        if (ageOp === '=' && !(row.invAge === ageNum)) return false;
      }
      return true;
    });

    if (ageSort === 'ASC') return [...list].sort((a, b) => a.invAge - b.invAge);
    if (ageSort === 'DESC') return [...list].sort((a, b) => b.invAge - a.invAge);
    return list;
  }, [items, search, typeFilter, bucketFilter, riskFilter, ageSort, ageOp, ageFrom]);

  const allVisibleIncluded =
    filteredItems.length > 0 && filteredItems.every((i) => i.included);

  const handleRefresh = () => {
    const now = new Date();
    setRefreshStamp(
      now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
    onNotify('Cashflow forecast recalculated from active line items.');
  };

  const handleExport = () => {
    exportToCsv(
      'cashflow-3m-forecast.csv',
      [
        'Included',
        'Code',
        'Item',
        'Category',
        'Type',
        'Exp Date',
        'Bucket',
        'Inv Age',
        'Risk',
        `Amount (${currency})`,
      ],
      filteredItems.map((r) => [
        r.included ? 'YES' : 'NO',
        r.code,
        r.item,
        r.category,
        r.type,
        r.expDate,
        r.bucket,
        r.invAge,
        r.risk,
        r.amount.toFixed(2),
      ])
    );
    onNotify(`Exported ${filteredItems.length} cashflow line items.`);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    const type: CashflowType =
      newCategory === 'Payment Expected' || newCategory === 'PDC Received'
        ? 'Inflow'
        : 'Outflow';
    onAddItem({
      code: newCode.trim() || '121010000',
      item: newItemName.trim(),
      category: newCategory,
      type,
      expDate: newDate,
      bucket: newBucket,
      invAge: Number(newAge) || 0,
      amount: Number(newAmount) || 0,
      risk: newRisk,
      included: true,
      companyId: selectedCompany.id,
    });
    setNewItemName('');
    setShowAdd(false);
    onNotify('Added custom line item to cashflow simulation.');
  };

  const riskBadge = (risk: RiskLevel) => {
    if (risk === 'CRITICAL')
      return 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40';
    if (risk === 'HIGH')
      return 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40';
    return 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40';
  };

  const scrollToDetails = () => {
    lineItemsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Pure SVG donut ring math
  const donutSize = 96;
  const donutStroke = 10;
  const donutRadius = (donutSize - donutStroke) / 2;
  const donutCirc = 2 * Math.PI * donutRadius;
  const donutOffset = donutCirc * (1 - Math.max(0, Math.min(100, efficiencyPct)) / 100);

  const fmtCell = (val: number) => (val === 0 ? '—' : formatNumber(val, 2));

  return (
    <div className="min-h-full bg-[#f3f8f8] dark:bg-[#090f1d] text-slate-900 dark:text-slate-100 px-4 lg:px-6 py-5 transition-colors">
      <div className="max-w-[1440px] mx-auto space-y-4">
        {/* Title Row */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] lg:text-[26px] font-bold tracking-tight text-[#071e2b] dark:text-white leading-tight">
              Cash flow forecast
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {monthTitle(0)} – {monthTitle(2)} · All amounts in {currency}
              {refreshStamp ? ` · ${refreshStamp}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSimulateActive((v) => !v)}
              className={`h-9 px-3.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-colors ${
                simulateActive
                  ? 'bg-rose-50 border-rose-300 text-rose-700 dark:bg-rose-500/20 dark:border-rose-500/50 dark:text-rose-200'
                  : 'bg-white dark:bg-[#0f172a] border-slate-200/90 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{simulateActive ? 'Stop simulation' : 'Simulate shortage'}</span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              className="h-9 px-4 rounded-lg bg-[#015c5f] hover:bg-[#014a4c] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        {/* Optional Live Shortage Simulator Controls */}
        {simulateActive && (
          <div className="rounded-xl bg-rose-50/90 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-500/40 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-rose-900 dark:text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>
                <strong>Shortage stress test active:</strong> Reducing expected customer collections by{' '}
                <strong className="tabular-nums">{collectionDelayPct}%</strong>. Toggle individual line items below for exact testing.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={80}
                step={5}
                value={collectionDelayPct}
                onChange={(e) => setCollectionDelayPct(Number(e.target.value))}
                className="w-32 accent-rose-600 cursor-pointer"
                aria-label="Collection delay percentage"
              />
              <span className="text-xs font-bold tabular-nums text-rose-700 dark:text-rose-300 w-9 text-right">
                -{collectionDelayPct}%
              </span>
              <button
                type="button"
                onClick={() => {
                  setSimulateActive(false);
                  setCollectionDelayPct(25);
                }}
                className="text-xs font-semibold text-rose-700 dark:text-rose-300 hover:underline"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {/* Single Horizontal Filter Strip */}
        <section className="bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 rounded-2xl px-4 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-wrap items-center gap-x-5 gap-y-2.5">
          <label className="flex items-center gap-2.5 min-w-0">
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Company
            </span>
            <select
              value={selectedCompany.id}
              onChange={(e) => onCompanyChange(e.target.value as CompanyId)}
              className="h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f] min-w-[180px]"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2.5">
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Start month
            </span>
            <input
              type="month"
              value={startMonthValue}
              onChange={(e) => handleStartMonthChange(e.target.value)}
              className="h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
            />
          </label>

          <label className="flex items-center gap-2.5">
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Opening cash
            </span>
            <input
              type="number"
              step="0.01"
              value={openingCashInput}
              onChange={(e) => setOpeningCashInput(e.target.value)}
              className="h-9 w-36 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
            />
          </label>

          <label className="flex items-center gap-2.5">
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Currency
            </span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
            >
              <option value="QAR">QAR</option>
              <option value="USD">USD</option>
              <option value="AED">AED</option>
              <option value="EUR">EUR</option>
            </select>
          </label>

          <div className="ml-auto flex items-center gap-3 pl-3 xl:border-l border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={scrollToDetails}
              className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline tabular-nums whitespace-nowrap"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>
                {activeCount}/{items.length} active
              </span>
            </button>
          </div>
        </section>

        {/* 4 Summary KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Total Inflow */}
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 rounded-2xl px-4 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <ArrowDownToLine className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                Total inflow
              </p>
              <p className="mt-0.5 text-[20px] font-bold tabular-nums text-[#071e2b] dark:text-white leading-tight truncate">
                {formatNumber(totalIn3M, 2)}
              </p>
            </div>
          </div>

          {/* Total Outflow */}
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 rounded-2xl px-4 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <ArrowUpFromLine className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                Total outflow
              </p>
              <p className="mt-0.5 text-[20px] font-bold tabular-nums text-[#071e2b] dark:text-white leading-tight truncate">
                {formatNumber(totalOut3M, 2)}
              </p>
            </div>
          </div>

          {/* Net Cash Flow */}
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 rounded-2xl px-4 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                Net cash flow
              </p>
              <p
                className={`mt-0.5 text-[20px] font-bold tabular-nums leading-tight truncate ${
                  net3M < 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {formatNumber(net3M, 2)}
              </p>
            </div>
          </div>

          {/* Peak Shortage */}
          <div
            className={`rounded-2xl px-4 py-4 border shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex items-center gap-3.5 ${
              peakShortage.hasShortage
                ? 'bg-[#fff2f4] dark:bg-rose-950/35 border-[#f8d0d6] dark:border-rose-500/40'
                : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-500/40'
            }`}
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                peakShortage.hasShortage
                  ? 'bg-white/80 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400'
                  : 'bg-white/80 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium text-slate-600 dark:text-slate-300">
                {peakShortage.hasShortage ? 'Peak shortage' : 'Lowest closing cash'}
              </p>
              <p
                className={`mt-0.5 text-[20px] font-bold tabular-nums leading-tight truncate ${
                  peakShortage.hasShortage
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {formatNumber(peakShortage.amount, 2)}
              </p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                {peakShortage.month}
              </p>
            </div>
          </div>
        </section>

        {/* Monthly Breakdown Matrix Card */}
        <section className="bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="px-5 py-4 flex items-center justify-between gap-3">
            <h2 className="text-[17px] font-bold text-[#071e2b] dark:text-white tracking-tight">
              Monthly breakdown
            </h2>
            <button
              type="button"
              onClick={scrollToDetails}
              className="text-xs font-semibold text-[#006e70] dark:text-teal-300 hover:underline inline-flex items-center gap-1"
            >
              <span>View details</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="px-5 pb-5 overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse rounded-xl overflow-hidden text-[12.5px]">
              <thead>
                <tr className="bg-[#f0f5f7] dark:bg-slate-800/75 text-slate-700 dark:text-slate-200">
                  <th className="py-2.5 px-4 text-left font-semibold text-xs w-[31%]">
                    Cash flow item
                  </th>
                  {buckets.map((b) => (
                    <th key={b.bucket} className="py-2.5 px-4 text-right font-semibold text-xs w-[23%]">
                      <div className="inline-flex items-center justify-end gap-2">
                        <span>{b.label}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            b.shortage
                              ? 'bg-[#ffe8ec] text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/35'
                              : 'bg-[#e3f7eb] text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/35'
                          }`}
                        >
                          {b.shortage ? 'Shortage' : 'Surplus'}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {/* Opening cash */}
                <tr>
                  <td className="py-3 px-4 font-semibold text-[#071e2b] dark:text-white">
                    Opening cash
                  </td>
                  {buckets.map((b) => (
                    <td
                      key={b.bucket}
                      className={`py-3 px-4 text-right font-bold tabular-nums ${
                        b.open < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-[#071e2b] dark:text-white'
                      }`}
                    >
                      {formatNumber(b.open, 2)}
                    </td>
                  ))}
                </tr>

                {/* Total inflow */}
                <tr
                  onClick={() => setInflowExpanded((v) => !v)}
                  className="cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-semibold text-[#071e2b] dark:text-white">
                    <span className="inline-flex items-center gap-1.5">
                      {inflowExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <span>Total inflow</span>
                    </span>
                  </td>
                  {buckets.map((b) => (
                    <td
                      key={b.bucket}
                      className="py-3 px-4 text-right font-bold tabular-nums text-emerald-600 dark:text-emerald-400"
                    >
                      {formatNumber(b.totalIn, 2)}
                    </td>
                  ))}
                </tr>

                {inflowExpanded && (
                  <>
                    <tr className="bg-slate-50/35 dark:bg-slate-900/30">
                      <td className="py-2.5 pl-10 pr-4 text-slate-600 dark:text-slate-300">
                        Expected payments
                      </td>
                      {buckets.map((b) => (
                        <td
                          key={b.bucket}
                          className="py-2.5 px-4 text-right tabular-nums text-slate-700 dark:text-slate-200"
                        >
                          {fmtCell(b.paymentExpected)}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-slate-50/35 dark:bg-slate-900/30">
                      <td className="py-2.5 pl-10 pr-4 text-slate-600 dark:text-slate-300">
                        PDC received
                      </td>
                      {buckets.map((b) => (
                        <td
                          key={b.bucket}
                          className="py-2.5 px-4 text-right tabular-nums text-slate-700 dark:text-slate-200"
                        >
                          {fmtCell(b.pdcReceived)}
                        </td>
                      ))}
                    </tr>
                  </>
                )}

                {/* Total outflow */}
                <tr
                  onClick={() => setOutflowExpanded((v) => !v)}
                  className="cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-semibold text-[#071e2b] dark:text-white">
                    <span className="inline-flex items-center gap-1.5">
                      {outflowExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <span>Total outflow</span>
                    </span>
                  </td>
                  {buckets.map((b) => (
                    <td
                      key={b.bucket}
                      className="py-3 px-4 text-right font-bold tabular-nums text-rose-600 dark:text-rose-400"
                    >
                      {formatNumber(b.totalOut, 2)}
                    </td>
                  ))}
                </tr>

                {outflowExpanded && (
                  <>
                    <tr className="bg-slate-50/35 dark:bg-slate-900/30">
                      <td className="py-2.5 pl-10 pr-4 text-slate-600 dark:text-slate-300">
                        PDC issued
                      </td>
                      {buckets.map((b) => (
                        <td
                          key={b.bucket}
                          className="py-2.5 px-4 text-right tabular-nums text-slate-700 dark:text-slate-200"
                        >
                          {fmtCell(b.pdcIssued)}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-slate-50/35 dark:bg-slate-900/30">
                      <td className="py-2.5 pl-10 pr-4 text-slate-600 dark:text-slate-300">
                        Expenses
                      </td>
                      {buckets.map((b) => (
                        <td
                          key={b.bucket}
                          className="py-2.5 px-4 text-right tabular-nums text-slate-700 dark:text-slate-200"
                        >
                          {fmtCell(b.expense)}
                        </td>
                      ))}
                    </tr>
                  </>
                )}

                {/* Net cash flow */}
                <tr>
                  <td className="py-3 px-4 font-semibold text-[#071e2b] dark:text-white">
                    Net cash flow
                  </td>
                  {buckets.map((b) => (
                    <td
                      key={b.bucket}
                      className={`py-3 px-4 text-right font-bold tabular-nums ${
                        b.net < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {formatNumber(b.net, 2)}
                    </td>
                  ))}
                </tr>

                {/* Closing cash highlighted row */}
                <tr className="bg-[#e6f4f0] dark:bg-[#0d2d30]">
                  <td className="py-3.5 px-4 font-bold text-[#071e2b] dark:text-white rounded-bl-xl">
                    Closing cash
                  </td>
                  {buckets.map((b, idx) => (
                    <td
                      key={b.bucket}
                      className={`py-3.5 px-4 text-right font-bold tabular-nums ${
                        idx === 2 ? 'rounded-br-xl' : ''
                      } ${
                        b.close < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {formatNumber(b.close, 2)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Bottom 2-Column Collection Performance & Payment Risk Cards */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Collection Performance */}
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h2 className="text-[16px] font-bold text-[#071e2b] dark:text-white tracking-tight">
              Collection performance
            </h2>
            <div className="mt-4 flex flex-wrap sm:flex-nowrap items-center gap-6">
              {/* Circular Donut Ring Gauge */}
              <div className="relative w-24 h-24 shrink-0">
                <svg
                  width={donutSize}
                  height={donutSize}
                  viewBox={`0 0 ${donutSize} ${donutSize}`}
                  className="-rotate-90"
                  aria-label={`Collection efficiency ${efficiencyPct.toFixed(1)}%`}
                >
                  <circle
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={donutRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={donutStroke}
                    className="text-[#dce6e6] dark:text-slate-700/70"
                  />
                  <circle
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={donutRadius}
                    fill="none"
                    stroke="#0b7a5e"
                    strokeWidth={donutStroke}
                    strokeLinecap="round"
                    strokeDasharray={donutCirc}
                    strokeDashoffset={donutOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[16px] font-bold tabular-nums text-[#006e70] dark:text-teal-300">
                    {efficiencyPct.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="hidden sm:block w-px h-14 bg-slate-200 dark:bg-slate-700" />

              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Expected</p>
                <p className="mt-1 text-[20px] font-bold tabular-nums text-[#071e2b] dark:text-white leading-tight">
                  {formatNumber(expectedTotal, 2)}
                </p>
              </div>

              <div className="hidden sm:block w-px h-14 bg-slate-200 dark:bg-slate-700" />

              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Collected</p>
                <p className="mt-1 text-[20px] font-bold tabular-nums text-[#071e2b] dark:text-white leading-tight">
                  {formatNumber(collectedSoFar, 2)}
                </p>
              </div>
            </div>
          </div>

          {/* Payment Risk */}
          <div className="bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[#071e2b] dark:text-white tracking-tight">
                Payment risk
              </h2>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                Largest: {formatMoney(largestOutstanding, currency)}
              </span>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-5">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-7 h-7" />
              </div>

              <div className="hidden sm:block w-px h-12 bg-slate-200 dark:bg-slate-700" />

              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  High-risk payments
                </p>
                <p className="mt-1 text-[20px] font-bold tabular-nums text-[#071e2b] dark:text-white leading-tight">
                  {highRiskItems.length}
                </p>
                <p className="text-[10.5px] text-slate-400 tabular-nums">
                  {formatNumber(highRiskTotal, 2)} {currency}
                </p>
              </div>

              <div className="hidden sm:block w-px h-12 bg-slate-200 dark:bg-slate-700" />

              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  Risk ratio
                </p>
                <p className="mt-1 text-[20px] font-bold tabular-nums text-amber-600 dark:text-amber-400 leading-tight">
                  {riskRatioPct.toFixed(1)}%
                </p>
              </div>

              <div className="hidden sm:block w-px h-12 bg-slate-200 dark:bg-slate-700" />

              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  Overdue &gt;30 days
                </p>
                <p className="mt-1 text-[20px] font-bold tabular-nums text-[#071e2b] dark:text-white leading-tight">
                  {formatNumber(overdue30Amt, 2)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Full Preserved Line Items Interactive Table (All 9 columns + all filters) */}
        <section
          ref={lineItemsRef}
          className="bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)] rounded-2xl overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-[15px] font-bold text-[#071e2b] dark:text-white tracking-tight">
                Line Items
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#e6f4f2] dark:bg-[#006e70]/25 text-[#005d61] dark:text-teal-200 text-[11px] font-semibold tabular-nums">
                {filteredItems.length} rows
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setShowAdd(true)}
                className="h-8 px-3 rounded-lg bg-[#015c5f] hover:bg-[#014a4c] text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item
              </button>
              <button
                type="button"
                onClick={handleExport}
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium inline-flex items-center gap-1 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetItems();
                  setSimulateActive(false);
                  onNotify('Reset all line items to default active state.');
                }}
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium inline-flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* All Preserved Filter Controls */}
          <div className="px-5 py-2.5 bg-[#f7fafa] dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Search code / item / category"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-52 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'ALL' | CashflowType)}
              className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
            >
              <option value="ALL">All Types</option>
              <option value="Inflow">Inflow</option>
              <option value="Outflow">Outflow</option>
            </select>
            <select
              value={bucketFilter}
              onChange={(e) => setBucketFilter(e.target.value as 'ALL' | CashflowBucket)}
              className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
            >
              <option value="ALL">All Buckets</option>
              <option value="M1">M1</option>
              <option value="M2">M2</option>
              <option value="M3">M3</option>
            </select>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as 'ALL' | RiskLevel)}
              className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
            >
              <option value="ALL">All Risk</option>
              <option value="NORMAL">NORMAL</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
            <select
              value={ageSort}
              onChange={(e) => setAgeSort(e.target.value as 'DEFAULT' | 'ASC' | 'DESC')}
              className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
            >
              <option value="DEFAULT">Age Sort</option>
              <option value="ASC">Age Low → High</option>
              <option value="DESC">Age High → Low</option>
            </select>
            <select
              value={ageOp}
              onChange={(e) => setAgeOp(e.target.value as '>=' | '<=' | '>' | '=')}
              className="h-8 px-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
            >
              <option value=">=">&gt;=</option>
              <option value="<=">&lt;=</option>
              <option value=">">&gt;</option>
              <option value="=">=</option>
            </select>
            <input
              type="number"
              placeholder="Age From"
              value={ageFrom}
              onChange={(e) => setAgeFrom(e.target.value)}
              className="h-8 w-24 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 tabular-nums"
            />
          </div>

          <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
            <table className="w-full text-xs border-collapse min-w-[980px]">
              <thead className="sticky top-0 bg-[#f0f5f7] dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 z-10">
                <tr>
                  <th className="py-2.5 px-3 text-center w-12">
                    <input
                      type="checkbox"
                      checked={allVisibleIncluded}
                      onChange={(e) =>
                        onToggleAllVisible(
                          filteredItems.map((i) => i.id),
                          e.target.checked
                        )
                      }
                      className="rounded accent-[#015c5f] cursor-pointer"
                      aria-label="Toggle all visible line items"
                    />
                  </th>
                  <th className="py-2.5 px-3 text-left font-semibold">Code</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Item</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Category</th>
                  <th className="py-2.5 px-3 text-center font-semibold">Type</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Exp Date</th>
                  <th className="py-2.5 px-3 text-center font-semibold">Bucket</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Inv Age</th>
                  <th className="py-2.5 px-4 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredItems.map((row) => (
                  <tr
                    key={row.id}
                    className={`transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/45 ${
                      row.included ? '' : 'opacity-45'
                    }`}
                  >
                    <td className="py-2.5 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={row.included}
                        onChange={() => onToggleItem(row.id)}
                        className="rounded accent-[#015c5f] cursor-pointer"
                        aria-label={`Include ${row.item}`}
                      />
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                      {row.code}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-slate-800 dark:text-slate-100 font-medium">
                          {row.item}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold tracking-wide ${riskBadge(
                            row.risk
                          )}`}
                        >
                          {row.risk}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          row.type === 'Inflow'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35'
                            : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35'
                        }`}
                      >
                        {row.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.expDate}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold tabular-nums bg-[#e6f4f2] text-[#005d61] border border-[#c8e3e3] dark:bg-[#006e70]/25 dark:border-[#1f5c63] dark:text-teal-300">
                        {row.bucket}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-600 dark:text-slate-300">
                      {row.invAge}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {formatMoney(row.amount, currency)}
                    </td>
                  </tr>
                ))}
                {filteredItems.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400">
                      No cashflow line items match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Add Line Item Modal (preserved) */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={() => setShowAdd(false)}
          />
          <form
            onSubmit={handleAddSubmit}
            className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-[#015c5f] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">Add Cashflow Line Item</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1 rounded-md text-teal-100 hover:text-white hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    Account Code
                  </span>
                  <input
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Bucket</span>
                  <select
                    value={newBucket}
                    onChange={(e) => setNewBucket(e.target.value as CashflowBucket)}
                    className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
                  >
                    <option value="M1">M1</option>
                    <option value="M2">M2</option>
                    <option value="M3">M3</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  Line Item Description
                </span>
                <input
                  required
                  placeholder="e.g. Client Advance Receipt"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Category</span>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CashflowCategory)}
                    className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
                  >
                    <option value="Payment Expected">Payment Expected</option>
                    <option value="PDC Received">PDC Received</option>
                    <option value="PDC Issued">PDC Issued</option>
                    <option value="EXPENSE">EXPENSE</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    Amount ({currency})
                  </span>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <label className="block space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Exp Date</span>
                  <input
                    required
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Inv Age</span>
                  <input
                    type="number"
                    min="0"
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Risk</span>
                  <select
                    value={newRisk}
                    onChange={(e) => setNewRisk(e.target.value as RiskLevel)}
                    className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#015c5f]/25 focus:border-[#015c5f]"
                  >
                    <option value="NORMAL">NORMAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </label>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#015c5f] hover:bg-[#014a4c] text-white font-semibold transition-colors"
                >
                  Add Line Item
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
