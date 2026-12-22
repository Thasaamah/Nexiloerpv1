import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Search,
  TrendingUp,
  X,
} from 'lucide-react';
import { TOP_CUSTOMERS_DATA, DAILY_SALES_DATA } from '../data/mockData';
import {
  CalendarEvent,
  CashflowLineItem,
  ModuleRoute,
  QuotationRow,
} from '../types/erp';
import { exportToCsv, formatMoney, formatNumber } from '../utils/format';

interface ThreeBucketTheoryProps {
  scaleFactor: number;
  branch: string;
  companyName: string;
  openingCash: number;
  quotations: QuotationRow[];
  calendarEvents: CalendarEvent[];
  cashflowItems: CashflowLineItem[];
  onNavigate: (route: ModuleRoute) => void;
}

interface BucketDrillRow {
  id: string;
  ref: string;
  party: string;
  detail: string;
  date: string;
  status: string;
  amount: number;
  secondary?: number;
  targetRoute: ModuleRoute;
}

interface BucketDrillState {
  bucketLabel: 'Bucket 1 · Sales' | 'Bucket 2 · Invoice' | 'Bucket 3 · Cash';
  accentHeader: string;
  title: string;
  totalLabel: string;
  totalValue: string;
  countLabel: string;
  rows: BucketDrillRow[];
  ctaLabel: string;
  ctaRoute: ModuleRoute;
  emptyHint: string;
}

export const ThreeBucketTheory: React.FC<ThreeBucketTheoryProps> = ({
  scaleFactor,
  branch,
  companyName,
  openingCash,
  quotations,
  calendarEvents,
  cashflowItems,
  onNavigate,
}) => {
  const [drill, setDrill] = useState<BucketDrillState | null>(null);
  const [drillSearch, setDrillSearch] = useState('');

  /* ---------------------------------------------------------------------- */
  /* BUCKET 1: SALES (Enquiry, Quote, Pipeline, Order, Non Exec)            */
  /* ---------------------------------------------------------------------- */
  const quoteBoost = Math.max(0, quotations.length - 11);
  const salesBucket = useMemo(() => {
    const enquiries = Math.round(29 * scaleFactor);
    const quotesCount = Math.round((24 + quoteBoost) * scaleFactor);
    const quotesVal = Math.round(310822 * scaleFactor);
    const quotesGp = Math.round(310822 * scaleFactor);
    const pipelineCount = 0;
    const pipelineVal = 0;
    const ordersCount = Math.round(25 * scaleFactor);
    const ordersVal = Math.round(80832 * scaleFactor);
    const ordersGp = Math.round(80372 * scaleFactor);
    const nonExecCount = 0;
    const clients = Math.round(16 * scaleFactor);
    const newClients = 0;

    return {
      enquiries,
      quotesCount,
      quotesVal,
      quotesGp,
      pipelineCount,
      pipelineVal,
      ordersCount,
      ordersVal,
      ordersGp,
      nonExecCount,
      clients,
      newClients,
      quoteConvPct: enquiries > 0 ? Math.min(100, Math.round((quotesCount / enquiries) * 100)) : 0,
      orderConvPct: quotesCount > 0 ? Math.min(100, Math.round((ordersCount / quotesCount) * 100)) : 0,
    };
  }, [scaleFactor, quoteBoost]);

  /* ---------------------------------------------------------------------- */
  /* BUCKET 2: INVOICE (Forecast, Pending, Overdue, Invoiced, Actual GP)    */
  /* ---------------------------------------------------------------------- */
  const invoiceBucket = useMemo(() => {
    const invoicedCount = Math.round(30 * scaleFactor);
    const invoicedVal = Math.round(154246 * scaleFactor);
    const actualGp = Math.round(148446 * scaleFactor);
    const forecastedCount = 0;
    const forecastedVal = 0;
    const pendingCount = Math.round(4 * scaleFactor);
    const pendingVal = Math.round(6085 * scaleFactor);
    const overdueCount = 0;
    const overdueVal = 0;
    const receivableExpVal = 0;

    return {
      invoicedCount,
      invoicedVal,
      actualGp,
      forecastedCount,
      forecastedVal,
      pendingCount,
      pendingVal,
      overdueCount,
      overdueVal,
      receivableExpVal,
      gpMarginPct: invoicedVal > 0 ? ((actualGp / invoicedVal) * 100).toFixed(1) : '0.0',
      orderToInvoicePct:
        salesBucket.ordersVal > 0 ? Math.round((invoicedVal / salesBucket.ordersVal) * 100) : 0,
    };
  }, [scaleFactor, salesBucket.ordersVal]);

  /* ---------------------------------------------------------------------- */
  /* BUCKET 3: CASH (Live from 3-Month Cashflow Dashboard items!)           */
  /* ---------------------------------------------------------------------- */
  const cashBucket = useMemo(() => {
    const active = cashflowItems.filter((i) => i.included);
    const paymentExpectedItems = active.filter((i) => i.category === 'Payment Expected');
    const pdcReceivedItems = active.filter((i) => i.category === 'PDC Received');
    const pdcIssuedItems = active.filter((i) => i.category === 'PDC Issued');
    const expenseItems = active.filter((i) => i.category === 'EXPENSE');

    const paymentExpected = paymentExpectedItems.reduce((a, r) => a + r.amount, 0);
    const pdcReceived = pdcReceivedItems.reduce((a, r) => a + r.amount, 0);
    const pdcIssued = pdcIssuedItems.reduce((a, r) => a + r.amount, 0);
    const expenses = expenseItems.reduce((a, r) => a + r.amount, 0);

    const totalInflow = paymentExpected + pdcReceived;
    const totalOutflow = pdcIssued + expenses;
    const net3M = totalInflow - totalOutflow;
    const closingCash = openingCash + net3M;

    const collectedSoFar = 2811358.42;
    const efficiencyPct =
      paymentExpected > 0 ? Math.min(100, (collectedSoFar / paymentExpected) * 100) : 0;

    const highRiskItems = active.filter((i) => i.risk === 'HIGH' || i.risk === 'CRITICAL');
    const highRiskTotal = highRiskItems.reduce((a, r) => a + r.amount, 0);
    const overdue30Items = active.filter((i) => i.invAge > 30);
    const overdue30Total = overdue30Items.reduce((a, r) => a + r.amount, 0);

    const m1 = active.filter((i) => i.bucket === 'M1');
    const m1In = m1.filter((i) => i.type === 'Inflow').reduce((a, r) => a + r.amount, 0);
    const m1Out = m1.filter((i) => i.type === 'Outflow').reduce((a, r) => a + r.amount, 0);
    const m1Close = openingCash + m1In - m1Out;

    const m2 = active.filter((i) => i.bucket === 'M2');
    const m2In = m2.filter((i) => i.type === 'Inflow').reduce((a, r) => a + r.amount, 0);
    const m2Out = m2.filter((i) => i.type === 'Outflow').reduce((a, r) => a + r.amount, 0);
    const m2Close = m1Close + m2In - m2Out;

    const m3 = active.filter((i) => i.bucket === 'M3');
    const m3In = m3.filter((i) => i.type === 'Inflow').reduce((a, r) => a + r.amount, 0);
    const m3Out = m3.filter((i) => i.type === 'Outflow').reduce((a, r) => a + r.amount, 0);
    const m3Close = m2Close + m3In - m3Out;

    const shortageCount = [m1Close, m2Close, m3Close].filter((v) => v < 0).length;
    const riskRatio = active.length > 0 ? (highRiskItems.length / active.length) * 100 : 0;

    return {
      activeCount: active.length,
      paymentExpected,
      paymentExpectedItems,
      pdcReceived,
      pdcReceivedItems,
      pdcIssued,
      pdcIssuedItems,
      expenses,
      expenseItems,
      totalInflow,
      totalOutflow,
      net3M,
      closingCash,
      collectedSoFar,
      efficiencyPct,
      highRiskItems,
      highRiskTotal,
      riskRatio,
      overdue30Items,
      overdue30Total,
      m1Close,
      m2Close,
      m3Close,
      shortageCount,
    };
  }, [cashflowItems, openingCash]);

  /* ---------------------------------------------------------------------- */
  /* Drill-Down Openers                                                     */
  /* ---------------------------------------------------------------------- */

  const openSalesDrill = (stage: 'enquiries' | 'quotes' | 'pipeline' | 'orders' | 'clients') => {
    setDrillSearch('');
    if (stage === 'clients') {
      setDrill({
        bucketLabel: 'Bucket 1 · Sales',
        accentHeader: 'bg-[#1a3578]',
        title: 'Active Clients',
        totalLabel: 'Top Account Sales',
        totalValue: formatMoney(TOP_CUSTOMERS_DATA.reduce((a, c) => a + c.value * scaleFactor, 0), 'QAR', 0),
        countLabel: `${salesBucket.clients} active · ${salesBucket.newClients} new`,
        rows: TOP_CUSTOMERS_DATA.map((c, idx) => ({
          id: `sb-c-${idx}`,
          ref: `CUST-${String(idx + 1).padStart(3, '0')}`,
          party: c.name,
          detail: `Active account · ${branch}`,
          date: 'Dec 2026',
          status: 'ACTIVE',
          amount: Math.round(c.value * scaleFactor),
          targetRoute: 'masters' as const,
        })),
        ctaLabel: 'Open Customer Directory',
        ctaRoute: 'masters',
        emptyHint: 'No clients found for this selection.',
      });
      return;
    }

    if (stage === 'pipeline') {
      setDrill({
        bucketLabel: 'Bucket 1 · Sales',
        accentHeader: 'bg-[#1a3578]',
        title: 'Sales Pipeline',
        totalLabel: 'Pipeline Value',
        totalValue: 'QAR 0',
        countLabel: '0 deals',
        rows: [],
        ctaLabel: 'Create New Quotation',
        ctaRoute: 'quotation',
        emptyHint: 'There are no open pipeline deals separate from active quotations in this period.',
      });
      return;
    }

    const baseRows =
      stage === 'orders'
        ? quotations.filter((q) => q.status === 'CONFIRMED')
        : quotations;

    setDrill({
      bucketLabel: 'Bucket 1 · Sales',
      accentHeader: 'bg-[#1a3578]',
      title:
        stage === 'enquiries'
          ? 'Enquiries'
          : stage === 'quotes'
            ? 'Quotations'
            : 'Confirmed Orders',
      totalLabel: stage === 'orders' ? 'Order Value' : 'Quoted Value',
      totalValue: formatMoney(
        stage === 'orders' ? salesBucket.ordersVal : salesBucket.quotesVal,
        'QAR',
        0
      ),
      countLabel:
        stage === 'enquiries'
          ? `${salesBucket.enquiries} enquiries`
          : stage === 'quotes'
            ? `${salesBucket.quotesCount} quotes`
            : `${salesBucket.ordersCount} orders`,
      rows: baseRows.map((q) => ({
        id: `sb-${stage}-${q.id}`,
        ref: stage === 'enquiries' ? q.enqNo : stage === 'orders' ? q.docNo.replace('/QT/', '/SO/') : q.docNo,
        party: q.partyName,
        detail: `${q.description} · ${q.salesman}`,
        date: q.docDateDisplay.split(' ')[0],
        status: q.status,
        amount: q.grandTotal,
        secondary: q.grandTotal - q.cost,
        targetRoute: 'quotation' as const,
      })),
      ctaLabel: 'Open Quotation Module',
      ctaRoute: 'quotation',
      emptyHint: 'No matching sales records for this period.',
    });
  };

  const openInvoiceDrill = (stage: 'invoiced' | 'forecasted' | 'pending' | 'overdue') => {
    setDrillSearch('');
    if (stage === 'invoiced') {
      setDrill({
        bucketLabel: 'Bucket 2 · Invoice',
        accentHeader: 'bg-teal-700',
        title: 'Invoiced Documents',
        totalLabel: 'Invoiced Value',
        totalValue: formatMoney(invoiceBucket.invoicedVal, 'QAR', 0),
        countLabel: `${invoiceBucket.invoicedCount} invoices · ${invoiceBucket.gpMarginPct}% GP`,
        rows: DAILY_SALES_DATA.map((d, idx) => ({
          id: `ib-${idx}`,
          ref: `EVP/INV/26-${410 + idx}`,
          party: TOP_CUSTOMERS_DATA[idx % TOP_CUSTOMERS_DATA.length].name,
          detail: `Branch invoice · ${branch}`,
          date: `${d.date}-2026`,
          status: 'INVOICED',
          amount: Math.round(d.value * scaleFactor),
          secondary: Math.round(d.value * scaleFactor * (148446 / 154246)),
          targetRoute: 'reports' as const,
        })).reverse(),
        ctaLabel: 'Open Profit & Loss Report',
        ctaRoute: 'reports',
        emptyHint: 'No posted invoices for this selection.',
      });
      return;
    }

    if (stage === 'pending') {
      const pendingEvents = calendarEvents.filter(
        (e) => e.category === 'pending' || e.category === 'overdue'
      );
      setDrill({
        bucketLabel: 'Bucket 2 · Invoice',
        accentHeader: 'bg-teal-700',
        title: 'Pending to Forecast',
        totalLabel: 'Pending Value',
        totalValue: formatMoney(invoiceBucket.pendingVal, 'QAR', 0),
        countLabel: `${invoiceBucket.pendingCount} pending forecasts`,
        rows: pendingEvents.map((e) => ({
          id: `ib-p-${e.id}`,
          ref: e.docNo,
          party: e.partyName,
          detail: e.label,
          date: e.date,
          status: e.category.toUpperCase(),
          amount: e.amount,
          targetRoute: 'cashflow' as const,
        })),
        ctaLabel: 'Open 3M Cashflow Dashboard',
        ctaRoute: 'cashflow',
        emptyHint: 'No pending forecast events found.',
      });
      return;
    }

    setDrill({
      bucketLabel: 'Bucket 2 · Invoice',
      accentHeader: 'bg-teal-700',
      title: stage === 'forecasted' ? 'Forecasted to Invoice' : 'Overdue Forecast',
      totalLabel: 'Total Value',
      totalValue: 'QAR 0',
      countLabel: '0 documents',
      rows: [],
      ctaLabel: 'View Forecast Calendar',
      ctaRoute: 'home',
      emptyHint:
        stage === 'forecasted'
          ? 'No additional forecasted invoices queued for this period.'
          : 'Great — zero overdue invoice forecasts right now.',
    });
  };

  const openCashDrill = (
    kind:
      | 'expected'
      | 'pdcReceived'
      | 'pdcIssued'
      | 'expenses'
      | 'highRisk'
      | 'overdue30'
      | 'all'
  ) => {
    setDrillSearch('');
    const map: Record<typeof kind, { title: string; items: CashflowLineItem[]; total: number }> = {
      expected: {
        title: 'Payment Expected (Inflow)',
        items: cashBucket.paymentExpectedItems,
        total: cashBucket.paymentExpected,
      },
      pdcReceived: {
        title: 'PDC Received (Inflow)',
        items: cashBucket.pdcReceivedItems,
        total: cashBucket.pdcReceived,
      },
      pdcIssued: {
        title: 'PDC Issued (Outflow)',
        items: cashBucket.pdcIssuedItems,
        total: cashBucket.pdcIssued,
      },
      expenses: {
        title: 'Operating Expenses (Outflow)',
        items: cashBucket.expenseItems,
        total: cashBucket.expenses,
      },
      highRisk: {
        title: 'High & Critical Risk Payments',
        items: cashBucket.highRiskItems,
        total: cashBucket.highRiskTotal,
      },
      overdue30: {
        title: 'Overdue > 30 Days Line Items',
        items: cashBucket.overdue30Items,
        total: cashBucket.overdue30Total,
      },
      all: {
        title: 'All Active 3-Month Cashflow Items',
        items: cashflowItems.filter((i) => i.included),
        total: cashBucket.net3M,
      },
    };

    const chosen = map[kind];
    setDrill({
      bucketLabel: 'Bucket 3 · Cash',
      accentHeader: 'bg-[#0f172a]',
      title: chosen.title,
      totalLabel: kind === 'all' ? 'Net (3M)' : 'Bucket Total',
      totalValue: formatMoney(chosen.total, 'QAR', 2),
      countLabel: `${chosen.items.length} active line items`,
      rows: chosen.items.map((i) => ({
        id: i.id,
        ref: `${i.code} · ${i.bucket}`,
        party: i.item,
        detail: `${i.category} · Age ${i.invAge}d · ${i.risk}`,
        date: i.expDate,
        status: i.type.toUpperCase(),
        amount: i.amount,
        targetRoute: 'cashflow' as const,
      })),
      ctaLabel: 'Open Full 3M Cashflow Dashboard',
      ctaRoute: 'cashflow',
      emptyHint: 'No active cashflow items in this category. Enable items in Cashflow 3M.',
    });
  };

  const filteredDrillRows = useMemo(() => {
    if (!drill) return [];
    const q = drillSearch.trim().toLowerCase();
    if (!q) return drill.rows;
    return drill.rows.filter(
      (r) =>
        r.ref.toLowerCase().includes(q) ||
        r.party.toLowerCase().includes(q) ||
        r.detail.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
    );
  }, [drill, drillSearch]);

  return (
    <>
      <section className="space-y-3.5">
        {/* Clean Section Heading + Soft Mint Flow Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <h2 className="text-[19px] font-bold text-[#071e2b] dark:text-white tracking-tight">
            3-Bucket Framework
          </h2>
          <div className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-[#00696b] dark:text-teal-300 bg-[#e2f5f2] dark:bg-[#0d2d30] border border-[#c3e8e2] dark:border-[#1a4c51] rounded-lg px-3.5 py-1.5">
            <span>Sales</span>
            <ArrowRight className="w-3 h-3" />
            <span>Invoice</span>
            <ArrowRight className="w-3 h-3" />
            <span>Cash</span>
          </div>
        </div>

        {/* The 3 Buckets Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-stretch">
          {/* ---------------- BUCKET 1: SALES BUCKET ---------------- */}
          <article className="bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
            <div className="px-5 py-3 bg-[#015c5f] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-white/12 border border-white/20 text-white flex items-center justify-center shrink-0">
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-[14.5px] font-semibold text-white truncate">
                  01 Sales Bucket
                </h3>
              </div>
              <button
                type="button"
                onClick={() => openSalesDrill('clients')}
                className="text-[11.5px] font-medium text-teal-50/90 hover:text-white shrink-0 tabular-nums"
              >
                {salesBucket.clients} Clients
              </button>
            </div>

            <button
              type="button"
              onClick={() => openSalesDrill('quotes')}
              className="px-5 pt-4 pb-3 text-left border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                Quoted Value (Primary Demand)
              </p>
              <p className="mt-1 text-[26px] font-bold text-[#071e2b] dark:text-white tabular-nums tracking-tight leading-none">
                {formatMoney(salesBucket.quotesVal, 'QAR', 0)}
              </p>
            </button>

            <div className="px-5 divide-y divide-slate-100 dark:divide-slate-800 flex-1">
              {[
                {
                  label: 'Enquiries',
                  value: `${salesBucket.enquiries}`,
                  onClick: () => openSalesDrill('enquiries'),
                  tone: 'text-[#071e2b] dark:text-white',
                },
                {
                  label: 'Quotes',
                  value: `${salesBucket.quotesCount}`,
                  onClick: () => openSalesDrill('quotes'),
                  tone: 'text-[#071e2b] dark:text-white',
                },
                {
                  label: 'Pipeline',
                  value: formatMoney(salesBucket.pipelineVal, 'QAR', 0),
                  onClick: () => openSalesDrill('pipeline'),
                  tone: 'text-[#071e2b] dark:text-white',
                },
              ].map((row) => (
                <button
                  key={row.label}
                  type="button"
                  onClick={row.onClick}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:text-[#006e70] transition-colors group"
                >
                  <span className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#006e70] dark:group-hover:text-teal-300">
                    {row.label}
                  </span>
                  <span className={`text-[12.5px] font-bold tabular-nums ${row.tone}`}>
                    {row.value}
                  </span>
                </button>
              ))}
            </div>

            <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => openSalesDrill('orders')}
                className="text-[12px] font-semibold text-[#006e70] dark:text-teal-300 hover:underline inline-flex items-center gap-1.5"
              >
                <span>View details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>

          {/* ---------------- BUCKET 2: INVOICE BUCKET ---------------- */}
          <article className="bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
            <div className="px-5 py-3 bg-[#015c5f] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-white/12 border border-white/20 text-white flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-[14.5px] font-semibold text-white truncate">
                  02 Invoice Bucket
                </h3>
              </div>
              <span className="text-[11.5px] font-medium text-teal-50/90 shrink-0 tabular-nums">
                {invoiceBucket.invoicedCount} Bills
              </span>
            </div>

            <button
              type="button"
              onClick={() => openInvoiceDrill('invoiced')}
              className="px-5 pt-4 pb-3 text-left border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                Invoiced Value (Posted Billing)
              </p>
              <p className="mt-1 text-[26px] font-bold text-[#071e2b] dark:text-white tabular-nums tracking-tight leading-none">
                {formatMoney(invoiceBucket.invoicedVal, 'QAR', 0)}
              </p>
            </button>

            <div className="px-5 divide-y divide-slate-100 dark:divide-slate-800 flex-1">
              {[
                {
                  label: 'Actual Gross Profit',
                  value: formatMoney(invoiceBucket.actualGp, 'QAR', 0),
                  onClick: () => openInvoiceDrill('invoiced'),
                  tone: 'text-emerald-700 dark:text-emerald-400',
                },
                {
                  label: 'Gross Margin',
                  value: `${invoiceBucket.gpMarginPct}%`,
                  onClick: () => openInvoiceDrill('invoiced'),
                  tone: 'text-[#071e2b] dark:text-white',
                },
                {
                  label: 'Forecast to Invoice',
                  value: formatMoney(invoiceBucket.forecastedVal, 'QAR', 0),
                  onClick: () => openInvoiceDrill('forecasted'),
                  tone: 'text-[#071e2b] dark:text-white',
                },
              ].map((row) => (
                <button
                  key={row.label}
                  type="button"
                  onClick={row.onClick}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:text-[#006e70] transition-colors group"
                >
                  <span className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#006e70] dark:group-hover:text-teal-300">
                    {row.label}
                  </span>
                  <span className={`text-[12.5px] font-bold tabular-nums ${row.tone}`}>
                    {row.value}
                  </span>
                </button>
              ))}
            </div>

            <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => openInvoiceDrill('pending')}
                className="text-[12px] font-semibold text-[#006e70] dark:text-teal-300 hover:underline inline-flex items-center gap-1.5"
              >
                <span>View details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>

          {/* ---------------- BUCKET 3: CASH BUCKET ---------------- */}
          <article className="bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
            <div className="px-5 py-3 bg-[#015c5f] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-white/12 border border-white/20 text-white flex items-center justify-center shrink-0">
                  <Banknote className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-[14.5px] font-semibold text-white truncate">
                  03 Cash Bucket
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openCashDrill('expected')}
              className="px-5 pt-4 pb-3 text-left border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                Expected in 3 Months
              </p>
              <p className="mt-1 text-[26px] font-bold text-[#071e2b] dark:text-white tabular-nums tracking-tight leading-none">
                {formatMoney(cashBucket.paymentExpected, 'QAR', 0)}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0c8a55] transition-all duration-300"
                    style={{ width: `${cashBucket.efficiencyPct.toFixed(1)}%` }}
                  />
                </div>
                <span className="text-[11.5px] font-medium text-slate-600 dark:text-slate-300 shrink-0 tabular-nums">
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    {cashBucket.efficiencyPct.toFixed(1)}%
                  </strong>{' '}
                  collected
                </span>
              </div>
            </button>

            <div className="px-5 divide-y divide-slate-100 dark:divide-slate-800 flex-1">
              {[
                {
                  label: 'PDC Received (Inflow)',
                  value: formatMoney(cashBucket.pdcReceived, 'QAR', 0),
                  onClick: () => openCashDrill('pdcReceived'),
                  tone: 'text-emerald-700 dark:text-emerald-400',
                },
                {
                  label: 'PDC Issued (Outflow)',
                  value: formatMoney(cashBucket.pdcIssued, 'QAR', 0),
                  onClick: () => openCashDrill('pdcIssued'),
                  tone: 'text-rose-600 dark:text-rose-400',
                },
                {
                  label: 'Shortages',
                  value: `${cashBucket.shortageCount}`,
                  onClick: () => openCashDrill('highRisk'),
                  tone: 'text-[#071e2b] dark:text-white',
                },
              ].map((row) => (
                <button
                  key={row.label}
                  type="button"
                  onClick={row.onClick}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:text-[#006e70] transition-colors group"
                >
                  <span className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#006e70] dark:group-hover:text-teal-300">
                    {row.label}
                  </span>
                  <span className={`text-[12.5px] font-bold tabular-nums ${row.tone}`}>
                    {row.value}
                  </span>
                </button>
              ))}
            </div>

            <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => openCashDrill('all')}
                className="text-[12px] font-semibold text-[#006e70] dark:text-teal-300 hover:underline inline-flex items-center gap-1.5"
              >
                <span>View details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Shared Drill-Down Drawer for All 3 Buckets */}
      {drill && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]"
            onClick={() => setDrill(null)}
          />
          <aside className="relative w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className={`px-5 py-4 text-white flex items-start justify-between gap-4 ${drill.accentHeader}`}>
              <div>
                <p className="text-[11px] text-white/80 font-medium">
                  {drill.bucketLabel} · {companyName} · {branch}
                </p>
                <h3 className="text-base font-semibold mt-0.5">{drill.title}</h3>
                <p className="text-[11px] text-white/75 mt-0.5 font-mono">{drill.countLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setDrill(null)}
                className="p-1.5 rounded-md hover:bg-white/15"
                aria-label="Close drill-down drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-500">{drill.totalLabel}</p>
                <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {drill.totalValue}
                </p>
              </div>
              {filteredDrillRows.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    exportToCsv(
                      `${drill.title.toLowerCase().replace(/\s+/g, '-')}.csv`,
                      ['Reference', 'Party / Item', 'Details', 'Date', 'Status', 'Amount (QAR)'],
                      filteredDrillRows.map((r) => [
                        r.ref,
                        r.party,
                        r.detail,
                        r.date,
                        r.status,
                        r.amount.toFixed(2),
                      ])
                    )
                  }
                  className="h-8 px-3 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              )}
            </div>

            <div className="px-5 py-2.5 border-b border-slate-200">
              <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-md px-2.5 h-8">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={drillSearch}
                  onChange={(e) => setDrillSearch(e.target.value)}
                  placeholder="Search reference, party, or description..."
                  className="text-xs focus:outline-none w-full"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredDrillRows.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <p className="text-sm font-semibold text-slate-800">{drill.emptyHint}</p>
                </div>
              ) : (
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-2.5 px-4 text-left font-medium">Reference / Party</th>
                      <th className="py-2.5 px-3 text-left font-medium">Date · Status</th>
                      <th className="py-2.5 px-4 text-right font-medium">Amount (QAR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDrillRows.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => {
                          setDrill(null);
                          onNavigate(r.targetRoute);
                        }}
                        className="hover:bg-sky-50/50 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="font-mono font-semibold text-[#0284c7]">{r.ref}</div>
                          <div className="font-medium text-slate-900 mt-0.5">{r.party}</div>
                          <div className="text-[11px] text-slate-500 truncate max-w-[300px]">
                            {r.detail}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-mono text-[11px] text-slate-600">{r.date}</div>
                          <div className="text-[10.5px] font-semibold text-slate-700 mt-0.5">
                            {r.status}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                          {formatNumber(r.amount, 2)}
                          {r.secondary !== undefined && r.secondary > 0 && (
                            <div className="text-[10px] font-medium text-emerald-700">
                              GP {formatNumber(r.secondary, 0)}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setDrill(null)}
                className="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = drill.ctaRoute;
                  setDrill(null);
                  onNavigate(target);
                }}
                className={`px-4 py-2 rounded-md text-white text-xs font-semibold inline-flex items-center gap-1.5 ${drill.accentHeader}`}
              >
                <span>{drill.ctaLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
