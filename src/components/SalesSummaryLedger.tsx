import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Download,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import { TOP_CUSTOMERS_DATA, DAILY_SALES_DATA } from '../data/mockData';
import { CalendarEvent, ModuleRoute, QuotationRow } from '../types/erp';
import { exportToCsv, formatMoney, formatNumber } from '../utils/format';

interface SalesSummaryLedgerProps {
  scaleFactor: number;
  branch: string;
  companyName: string;
  salesman: string;
  fromDate: string;
  toDate: string;
  quotations: QuotationRow[];
  calendarEvents: CalendarEvent[];
  onNavigate: (route: ModuleRoute) => void;
}

interface DrillRow {
  id: string;
  ref: string;
  party: string;
  detail: string;
  date: string;
  status: string;
  value: number;
  gp: number;
  targetRoute: ModuleRoute;
}

interface DrillState {
  section: 'Sales Order' | 'Sales Invoice';
  title: string;
  metricFocus: 'count' | 'value' | 'gp' | 'stage';
  summaryCount: number;
  summaryValue: number | null;
  summaryGp: number | null;
  rows: DrillRow[];
  ctaLabel: string;
  ctaRoute: ModuleRoute;
}

export const SalesSummaryLedger: React.FC<SalesSummaryLedgerProps> = ({
  scaleFactor,
  branch,
  companyName,
  salesman,
  fromDate,
  toDate,
  quotations,
  calendarEvents,
  onNavigate,
}) => {
  const [drill, setDrill] = useState<DrillState | null>(null);
  const [drillSearch, setDrillSearch] = useState('');

  const quoteCountBoost = Math.max(0, quotations.length - 11);

  // Scaled Sales Order Metrics (preserving exact original baseline numbers)
  const so = useMemo(() => {
    const enquiries = Math.round(29 * scaleFactor);
    const quotesCount = Math.round((24 + quoteCountBoost) * scaleFactor);
    const ordersCount = Math.round(25 * scaleFactor);
    const pipelineCount = 0;
    const nonExecCount = 0;
    const clients = Math.round(16 * scaleFactor);
    const newClients = 0;

    const quoteVal = Math.round(310822 * scaleFactor);
    const orderVal = Math.round(80832 * scaleFactor);
    const pipelineVal = 0;
    const nonExecVal = 0;

    const quoteGp = Math.round(310822 * scaleFactor);
    const orderGp = Math.round(80372 * scaleFactor);
    const pipelineGp = 0;
    const nonExecGp = 0;

    return {
      enquiries,
      quotesCount,
      ordersCount,
      pipelineCount,
      nonExecCount,
      clients,
      newClients,
      quoteVal,
      orderVal,
      pipelineVal,
      nonExecVal,
      quoteGp,
      orderGp,
      pipelineGp,
      nonExecGp,
    };
  }, [scaleFactor, quoteCountBoost]);

  // Scaled Sales Invoice Metrics (preserving exact original baseline numbers)
  const si = useMemo(() => {
    const invoicedCount = Math.round(30 * scaleFactor);
    const forecastedCount = 0;
    const pendingCount = Math.round(4 * scaleFactor);
    const overdueCount = 0;
    const receivableCount = 0;

    const invoicedVal = Math.round(154246 * scaleFactor);
    const forecastedVal = 0;
    const pendingVal = Math.round(6085 * scaleFactor);
    const overdueVal = 0;
    const receivableVal = 0;

    const actualGp = Math.round(148446 * scaleFactor);
    const forecastedGp = 0;
    const pendingGp = 0;
    const overdueGp = 0;
    const receivableGp = 0;

    return {
      invoicedCount,
      forecastedCount,
      pendingCount,
      overdueCount,
      receivableCount,
      invoicedVal,
      forecastedVal,
      pendingVal,
      overdueVal,
      receivableVal,
      actualGp,
      forecastedGp,
      pendingGp,
      overdueGp,
      receivableGp,
    };
  }, [scaleFactor]);

  // Conversion ratios for visual funnel bars
  const quoteConvPct = so.enquiries > 0 ? Math.min(100, Math.round((so.quotesCount / so.enquiries) * 100)) : 0;
  const orderConvPct = so.quotesCount > 0 ? Math.min(100, Math.round((so.ordersCount / so.quotesCount) * 100)) : 0;
  const orderGpPct = so.orderVal > 0 ? ((so.orderGp / so.orderVal) * 100).toFixed(1) : '0.0';
  const invoiceGpPct = si.invoicedVal > 0 ? ((si.actualGp / si.invoicedVal) * 100).toFixed(1) : '0.0';
  const totalInvStageVal = si.invoicedVal + si.pendingVal + si.forecastedVal + si.overdueVal + si.receivableVal;
  const invoicedSharePct = totalInvStageVal > 0 ? Math.round((si.invoicedVal / totalInvStageVal) * 100) : 0;
  const pendingSharePct = totalInvStageVal > 0 ? 100 - invoicedSharePct : 0;

  // Build authentic drill-down datasets from real state
  const openSalesOrderDrill = (
    stage: 'enquiries' | 'quotes' | 'orders' | 'pipeline' | 'nonExec' | 'clients' | 'newClients',
    metricFocus: DrillState['metricFocus']
  ) => {
    setDrillSearch('');
    if (stage === 'enquiries') {
      const rows: DrillRow[] = quotations.map((q) => ({
        id: `enq-${q.id}`,
        ref: q.enqNo,
        party: q.partyName,
        detail: q.description,
        date: q.docDateDisplay.split(' ')[0],
        status: q.status === 'CONFIRMED' ? 'Converted to Order' : 'Quoted',
        value: q.grandTotal,
        gp: q.grandTotal - q.cost,
        targetRoute: 'quotation',
      }));
      setDrill({
        section: 'Sales Order',
        title: 'Enquiries Breakdown',
        metricFocus,
        summaryCount: so.enquiries,
        summaryValue: so.quoteVal,
        summaryGp: so.quoteGp,
        rows,
        ctaLabel: 'Open Quotations Module',
        ctaRoute: 'quotation',
      });
      return;
    }

    if (stage === 'quotes') {
      const rows: DrillRow[] = quotations.map((q) => ({
        id: `qt-${q.id}`,
        ref: q.docNo,
        party: q.partyName,
        detail: `${q.description} · ${q.salesman}`,
        date: q.docDateDisplay.split(' ')[0],
        status: q.status,
        value: q.grandTotal,
        gp: q.grandTotal - q.cost,
        targetRoute: 'quotation',
      }));
      setDrill({
        section: 'Sales Order',
        title: metricFocus === 'gp' ? 'Quoted Gross Profit' : metricFocus === 'value' ? 'Value of Quotes' : 'Quotes Breakdown',
        metricFocus,
        summaryCount: so.quotesCount,
        summaryValue: so.quoteVal,
        summaryGp: so.quoteGp,
        rows,
        ctaLabel: 'Open Quotations Module',
        ctaRoute: 'quotation',
      });
      return;
    }

    if (stage === 'orders') {
      const confirmed = quotations.filter((q) => q.status === 'CONFIRMED');
      const rows: DrillRow[] = (confirmed.length ? confirmed : quotations).map((q) => ({
        id: `ord-${q.id}`,
        ref: q.docNo.replace('/QT/', '/SO/'),
        party: q.partyName,
        detail: `${q.description} · ${q.salesman}`,
        date: q.docDateDisplay.split(' ')[0],
        status: 'ORDER CONFIRMED',
        value: q.grandTotal,
        gp: q.grandTotal - q.cost,
        targetRoute: 'quotation',
      }));
      setDrill({
        section: 'Sales Order',
        title: metricFocus === 'gp' ? 'GP of Orders' : metricFocus === 'value' ? 'Value of Orders' : 'Confirmed Orders',
        metricFocus,
        summaryCount: so.ordersCount,
        summaryValue: so.orderVal,
        summaryGp: so.orderGp,
        rows,
        ctaLabel: 'Manage Orders & Quotes',
        ctaRoute: 'quotation',
      });
      return;
    }

    if (stage === 'clients') {
      const rows: DrillRow[] = TOP_CUSTOMERS_DATA.map((c, idx) => ({
        id: `cli-${idx}`,
        ref: `CUST-${String(idx + 1).padStart(3, '0')}`,
        party: c.name,
        detail: `Active account · ${branch}`,
        date: 'Dec 2026',
        status: 'ACTIVE',
        value: Math.round(c.value * scaleFactor),
        gp: Math.round(c.value * scaleFactor * 0.94),
        targetRoute: 'masters',
      }));
      setDrill({
        section: 'Sales Order',
        title: 'Active Clients',
        metricFocus: 'count',
        summaryCount: so.clients,
        summaryValue: rows.reduce((a, r) => a + r.value, 0),
        summaryGp: null,
        rows,
        ctaLabel: 'Open Customer Directory',
        ctaRoute: 'masters',
      });
      return;
    }

    // Zero-value stages (Pipeline, Non Exec, New Clients) still open cleanly with helpful context
    const emptyTitles: Record<string, string> = {
      pipeline: 'Sales Pipeline',
      nonExec: 'Non Exec Orders',
      newClients: 'New Clients Acquired',
    };
    setDrill({
      section: 'Sales Order',
      title: emptyTitles[stage] || stage,
      metricFocus,
      summaryCount: 0,
      summaryValue: stage === 'newClients' ? null : 0,
      summaryGp: stage === 'newClients' ? null : 0,
      rows: [],
      ctaLabel: stage === 'newClients' ? 'Open Customer Directory' : 'Create New Quotation',
      ctaRoute: stage === 'newClients' ? 'masters' : 'quotation',
    });
  };

  const openInvoiceDrill = (
    stage: 'invoiced' | 'forecasted' | 'pending' | 'overdue' | 'receivable',
    metricFocus: DrillState['metricFocus']
  ) => {
    setDrillSearch('');
    if (stage === 'invoiced') {
      const rows: DrillRow[] = DAILY_SALES_DATA.map((d, idx) => {
        const val = Math.round(d.value * scaleFactor);
        const party = TOP_CUSTOMERS_DATA[idx % TOP_CUSTOMERS_DATA.length].name;
        return {
          id: `inv-${idx}`,
          ref: `EVP/INV/26-${String(410 + idx)}`,
          party,
          detail: `Branch invoice · ${branch}`,
          date: `${d.date}-2026`,
          status: 'INVOICED',
          value: val,
          gp: Math.round(val * (148446 / 154246)),
          targetRoute: 'reports' as const,
        };
      }).reverse();
      setDrill({
        section: 'Sales Invoice',
        title: metricFocus === 'gp' ? 'Actual Gross Profit' : metricFocus === 'value' ? 'Invoiced Value' : 'Invoiced Documents',
        metricFocus,
        summaryCount: si.invoicedCount,
        summaryValue: si.invoicedVal,
        summaryGp: si.actualGp,
        rows,
        ctaLabel: 'Open Profit & Loss Report',
        ctaRoute: 'reports',
      });
      return;
    }

    if (stage === 'pending') {
      const pendingEvs = calendarEvents.filter((e) => e.category === 'pending' || e.category === 'overdue').slice(0, 6);
      const rows: DrillRow[] = pendingEvs.map((e) => ({
        id: `pend-${e.id}`,
        ref: e.docNo,
        party: e.partyName,
        detail: e.label,
        date: e.date,
        status: e.category === 'overdue' ? 'ACTION NEEDED' : 'PENDING FORECAST',
        value: e.amount,
        gp: 0,
        targetRoute: 'cashflow',
      }));
      setDrill({
        section: 'Sales Invoice',
        title: metricFocus === 'gp' ? 'Pending Gross Profit' : metricFocus === 'value' ? 'Pending Forecast Value' : 'Pending to Forecast',
        metricFocus,
        summaryCount: si.pendingCount,
        summaryValue: si.pendingVal,
        summaryGp: si.pendingGp,
        rows,
        ctaLabel: 'Open Cashflow Forecast',
        ctaRoute: 'cashflow',
      });
      return;
    }

    const emptyTitles: Record<string, string> = {
      forecasted: 'Forecasted to Invoice',
      overdue: 'Overdue Forecast',
      receivable: 'Receivable Expectation',
    };
    setDrill({
      section: 'Sales Invoice',
      title: emptyTitles[stage] || stage,
      metricFocus,
      summaryCount: 0,
      summaryValue: 0,
      summaryGp: 0,
      rows: [],
      ctaLabel: 'Inspect 3M Cashflow',
      ctaRoute: 'cashflow',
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

  const soRows = [
    {
      key: 'enquiries' as const,
      label: 'Enquiries',
      sub: 'Inbound requests',
      count: so.enquiries,
      value: null as number | null,
      gp: null as number | null,
      active: so.enquiries > 0,
    },
    {
      key: 'quotes' as const,
      label: 'Quotes',
      sub: `${quoteConvPct}% of enquiries`,
      count: so.quotesCount,
      value: so.quoteVal,
      gp: so.quoteGp,
      active: so.quotesCount > 0,
    },
    {
      key: 'orders' as const,
      label: 'Orders',
      sub: `${orderConvPct}% of quotes`,
      count: so.ordersCount,
      value: so.orderVal,
      gp: so.orderGp,
      active: so.ordersCount > 0,
    },
    {
      key: 'pipeline' as const,
      label: 'Pipeline',
      sub: 'Open forecast deals',
      count: so.pipelineCount,
      value: so.pipelineVal,
      gp: so.pipelineGp,
      active: so.pipelineCount > 0,
    },
    {
      key: 'nonExec' as const,
      label: 'Non Exec',
      sub: 'Deferred or on hold',
      count: so.nonExecCount,
      value: so.nonExecVal,
      gp: so.nonExecGp,
      active: so.nonExecCount > 0,
    },
  ];

  const siRows = [
    {
      key: 'invoiced' as const,
      label: 'Invoiced',
      sub: `${invoiceGpPct}% realized margin`,
      count: si.invoicedCount,
      value: si.invoicedVal,
      gp: si.actualGp,
      active: si.invoicedCount > 0,
    },
    {
      key: 'forecasted' as const,
      label: 'Forecasted to Invoice',
      sub: 'Scheduled billing',
      count: si.forecastedCount,
      value: si.forecastedVal,
      gp: si.forecastedGp,
      active: si.forecastedCount > 0,
    },
    {
      key: 'pending' as const,
      label: 'Pending to Forecast',
      sub: 'Awaiting billing date',
      count: si.pendingCount,
      value: si.pendingVal,
      gp: si.pendingGp,
      active: si.pendingCount > 0,
    },
    {
      key: 'overdue' as const,
      label: 'Overdue Forecast',
      sub: 'Past expected date',
      count: si.overdueCount,
      value: si.overdueVal,
      gp: si.overdueGp,
      active: si.overdueCount > 0,
    },
    {
      key: 'receivable' as const,
      label: 'Receivable Expectation',
      sub: 'Upcoming collections',
      count: si.receivableCount,
      value: si.receivableVal,
      gp: si.receivableGp,
      active: si.receivableCount > 0,
    },
  ];

  return (
    <>
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* SALES ORDER — FUNNEL & STAGE LEDGER */}
        <article className="bg-white dark:bg-[#0f172a] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 bg-gradient-to-r from-[#04474c] to-[#007478] text-white border-b border-[#00585c]/40 flex items-center justify-between gap-3">
            <h2 className="text-[14.5px] font-semibold text-white tracking-tight">
              Sales Order - Summary
            </h2>
            <div className="flex items-center gap-3 text-xs tabular-nums">
              <button
                type="button"
                onClick={() => openSalesOrderDrill('clients', 'count')}
                className="text-teal-50 hover:text-white font-medium inline-flex items-center gap-1 transition-colors"
              >
                <span className="font-semibold text-white">{so.clients}</span>
                <span>Clients</span>
              </button>
              <span className="text-white/35" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => openSalesOrderDrill('newClients', 'count')}
                className="text-teal-100 hover:text-white font-medium inline-flex items-center gap-1 transition-colors"
              >
                <span className="font-semibold text-white">{so.newClients}</span>
                <span>New</span>
              </button>
            </div>
          </div>

          {/* Hero KPI Trio */}
          <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-200">
            <button
              type="button"
              onClick={() => openSalesOrderDrill('quotes', 'value')}
              className="p-4 text-left hover:bg-slate-50 transition-colors group"
            >
              <p className="text-[11px] font-medium text-slate-500 flex items-center justify-between gap-1">
                <span>Value of Quotes</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#1a3578] transition-colors shrink-0" />
              </p>
              <p className="mt-1.5 text-lg lg:text-xl font-bold font-mono tabular-nums text-slate-900 tracking-tight">
                {formatNumber(so.quoteVal)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                QAR · {so.quotesCount} quotes
              </p>
            </button>

            <button
              type="button"
              onClick={() => openSalesOrderDrill('orders', 'value')}
              className="p-4 text-left hover:bg-slate-50 transition-colors group"
            >
              <p className="text-[11px] font-medium text-slate-500 flex items-center justify-between gap-1">
                <span>Value of Orders</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#1a3578] transition-colors shrink-0" />
              </p>
              <p className="mt-1.5 text-lg lg:text-xl font-bold font-mono tabular-nums text-[#1a3578] tracking-tight">
                {formatNumber(so.orderVal)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                QAR · {so.ordersCount} orders
              </p>
            </button>

            <button
              type="button"
              onClick={() => openSalesOrderDrill('orders', 'gp')}
              className="p-4 text-left hover:bg-slate-50 transition-colors group"
            >
              <p className="text-[11px] font-medium text-slate-500 flex items-center justify-between gap-1">
                <span>GP of Orders</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-700 transition-colors shrink-0" />
              </p>
              <p className="mt-1.5 text-lg lg:text-xl font-bold font-mono tabular-nums text-emerald-700 tracking-tight">
                {formatNumber(so.orderGp)}
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-700/85 tabular-nums font-medium">
                {orderGpPct}% margin
              </p>
            </button>
          </div>

          {/* Clickable Conversion Funnel Strip */}
          <div className="px-5 py-3 bg-slate-50/60 border-b border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 mb-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openSalesOrderDrill('enquiries', 'count')}
                  className="hover:text-[#1a3578] hover:underline font-medium"
                >
                  {so.enquiries} Enquiries
                </button>
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <button
                  type="button"
                  onClick={() => openSalesOrderDrill('quotes', 'count')}
                  className="hover:text-[#1a3578] hover:underline font-medium"
                >
                  {so.quotesCount} Quotes ({quoteConvPct}%)
                </button>
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <button
                  type="button"
                  onClick={() => openSalesOrderDrill('orders', 'count')}
                  className="hover:text-[#1a3578] hover:underline font-semibold text-slate-900"
                >
                  {so.ordersCount} Orders ({orderConvPct}%)
                </button>
              </div>
              <span className="font-mono text-[10.5px] text-slate-500">Conversion Funnel</span>
            </div>
            <div className="flex h-2 rounded-full overflow-hidden bg-slate-200/80 gap-0.5">
              <button
                type="button"
                onClick={() => openSalesOrderDrill('enquiries', 'stage')}
                className="bg-slate-400 hover:bg-slate-500 transition-colors"
                style={{ width: '36%' }}
                aria-label="Inspect enquiries stage"
              />
              <button
                type="button"
                onClick={() => openSalesOrderDrill('quotes', 'stage')}
                className="bg-sky-600 hover:bg-sky-700 transition-colors"
                style={{ width: `${Math.max(12, quoteConvPct * 0.4)}%` }}
                aria-label="Inspect quotes stage"
              />
              <button
                type="button"
                onClick={() => openSalesOrderDrill('orders', 'stage')}
                className="bg-[#1a3578] hover:bg-[#13285c] transition-colors flex-1"
                aria-label="Inspect orders stage"
              />
            </div>
          </div>

          {/* Stage Ledger Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="text-slate-500 border-b border-slate-100 text-[11px]">
                  <th className="py-2.5 px-5 text-left font-medium">Stage</th>
                  <th className="py-2.5 px-3 text-right font-medium">Count</th>
                  <th className="py-2.5 px-3 text-right font-medium">Value (QAR)</th>
                  <th className="py-2.5 px-5 text-right font-medium">Gross Profit (QAR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {soRows.map((row) => (
                  <tr
                    key={row.key}
                    className={`transition-colors hover:bg-slate-50/90 ${
                      row.active ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    <td className="py-2.5 px-5">
                      <button
                        type="button"
                        onClick={() => openSalesOrderDrill(row.key, 'stage')}
                        className="text-left group w-full flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className={`font-semibold text-[12.5px] group-hover:text-[#1a3578] transition-colors ${row.active ? 'text-slate-900' : 'text-slate-500'}`}>
                            {row.label}
                          </div>
                          <div className="text-[11px] text-slate-500">{row.sub}</div>
                        </div>
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => openSalesOrderDrill(row.key, 'count')}
                        className={`font-mono tabular-nums px-2 py-1 rounded hover:bg-sky-50 hover:text-[#1a3578] transition-colors ${
                          row.active ? 'font-semibold text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {formatNumber(row.count)}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {row.value === null ? (
                        <span className="text-slate-300 font-mono">—</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openSalesOrderDrill(row.key, 'value')}
                          className={`font-mono tabular-nums px-2 py-1 rounded hover:bg-sky-50 hover:text-[#1a3578] transition-colors ${
                            row.value > 0 ? 'font-semibold text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {formatNumber(row.value)}
                        </button>
                      )}
                    </td>
                    <td className="py-2.5 px-5 text-right">
                      {row.gp === null ? (
                        <span className="text-slate-300 font-mono">—</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openSalesOrderDrill(row.key, 'gp')}
                          className={`font-mono tabular-nums px-2 py-1 rounded hover:bg-emerald-50 hover:text-emerald-700 transition-colors ${
                            row.gp > 0 ? 'font-semibold text-emerald-700' : 'text-slate-400'
                          }`}
                        >
                          {formatNumber(row.gp)}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        {/* SALES INVOICE — FUNNEL & STAGE LEDGER */}
        <article className="bg-white dark:bg-[#0f172a] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 bg-gradient-to-r from-[#04474c] to-[#007478] text-white border-b border-[#00585c]/40 flex items-center justify-between gap-3">
            <h2 className="text-[14.5px] font-semibold text-white tracking-tight">
              Sales Invoice - Summary
            </h2>
            <button
              type="button"
              onClick={() => openInvoiceDrill('invoiced', 'gp')}
              className="text-xs font-semibold text-emerald-100 bg-white/12 hover:bg-white/20 border border-white/20 rounded-md px-2.5 py-1 transition-colors tabular-nums whitespace-nowrap"
            >
              {invoiceGpPct}% Actual GP Margin
            </button>
          </div>

          {/* Hero KPI Trio */}
          <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-200">
            <button
              type="button"
              onClick={() => openInvoiceDrill('invoiced', 'value')}
              className="p-4 text-left hover:bg-slate-50 transition-colors group"
            >
              <p className="text-[11px] font-medium text-slate-500 flex items-center justify-between gap-1">
                <span>Invoiced Value</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#1a3578] transition-colors shrink-0" />
              </p>
              <p className="mt-1.5 text-lg lg:text-xl font-bold font-mono tabular-nums text-slate-900 tracking-tight">
                {formatNumber(si.invoicedVal)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                QAR · {si.invoicedCount} invoices
              </p>
            </button>

            <button
              type="button"
              onClick={() => openInvoiceDrill('invoiced', 'gp')}
              className="p-4 text-left hover:bg-slate-50 transition-colors group"
            >
              <p className="text-[11px] font-medium text-slate-500 flex items-center justify-between gap-1">
                <span>Actual GP</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-700 transition-colors shrink-0" />
              </p>
              <p className="mt-1.5 text-lg lg:text-xl font-bold font-mono tabular-nums text-emerald-700 tracking-tight">
                {formatNumber(si.actualGp)}
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-700/85 tabular-nums font-medium">
                {invoiceGpPct}% realized
              </p>
            </button>

            <button
              type="button"
              onClick={() => openInvoiceDrill('pending', 'value')}
              className="p-4 text-left hover:bg-slate-50 transition-colors group"
            >
              <p className="text-[11px] font-medium text-slate-500 flex items-center justify-between gap-1">
                <span>Pending Forecast</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-amber-700 transition-colors shrink-0" />
              </p>
              <p className="mt-1.5 text-lg lg:text-xl font-bold font-mono tabular-nums text-amber-700 tracking-tight">
                {formatNumber(si.pendingVal)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                QAR · {si.pendingCount} pending
              </p>
            </button>
          </div>

          {/* Clickable Billing Realization Bar */}
          <div className="px-5 py-3 bg-slate-50/60 border-b border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 mb-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openInvoiceDrill('invoiced', 'value')}
                  className="hover:text-[#1a3578] hover:underline font-semibold text-slate-900"
                >
                  Invoiced {invoicedSharePct}%
                </button>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => openInvoiceDrill('pending', 'value')}
                  className="hover:text-amber-700 hover:underline font-medium"
                >
                  Pending {pendingSharePct}%
                </button>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => openInvoiceDrill('overdue', 'count')}
                  className="hover:text-red-600 hover:underline text-slate-500"
                >
                  Overdue {si.overdueCount}
                </button>
              </div>
              <span className="font-mono text-[10.5px] text-slate-500">Billing Realization</span>
            </div>
            <div className="flex h-2 rounded-full overflow-hidden bg-slate-200/80 gap-0.5">
              <button
                type="button"
                onClick={() => openInvoiceDrill('invoiced', 'stage')}
                className="bg-emerald-600 hover:bg-emerald-700 transition-colors"
                style={{ width: `${Math.max(4, invoicedSharePct)}%` }}
                aria-label="Inspect invoiced billing share"
              />
              <button
                type="button"
                onClick={() => openInvoiceDrill('pending', 'stage')}
                className="bg-amber-500 hover:bg-amber-600 transition-colors flex-1"
                aria-label="Inspect pending billing share"
              />
            </div>
          </div>

          {/* Stage Ledger Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="text-slate-500 border-b border-slate-100 text-[11px]">
                  <th className="py-2.5 px-5 text-left font-medium">Stage</th>
                  <th className="py-2.5 px-3 text-right font-medium">Count</th>
                  <th className="py-2.5 px-3 text-right font-medium">Value (QAR)</th>
                  <th className="py-2.5 px-5 text-right font-medium">Gross Profit (QAR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {siRows.map((row) => (
                  <tr
                    key={row.key}
                    className={`transition-colors hover:bg-slate-50/90 ${
                      row.active ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    <td className="py-2.5 px-5">
                      <button
                        type="button"
                        onClick={() => openInvoiceDrill(row.key, 'stage')}
                        className="text-left group w-full flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className={`font-semibold text-[12.5px] group-hover:text-[#1a3578] transition-colors ${row.active ? 'text-slate-900' : 'text-slate-500'}`}>
                            {row.label}
                          </div>
                          <div className="text-[11px] text-slate-500">{row.sub}</div>
                        </div>
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => openInvoiceDrill(row.key, 'count')}
                        className={`font-mono tabular-nums px-2 py-1 rounded hover:bg-sky-50 hover:text-[#1a3578] transition-colors ${
                          row.active ? 'font-semibold text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {formatNumber(row.count)}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => openInvoiceDrill(row.key, 'value')}
                        className={`font-mono tabular-nums px-2 py-1 rounded hover:bg-sky-50 hover:text-[#1a3578] transition-colors ${
                          row.value > 0 ? 'font-semibold text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {formatNumber(row.value)}
                      </button>
                    </td>
                    <td className="py-2.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => openInvoiceDrill(row.key, 'gp')}
                        className={`font-mono tabular-nums px-2 py-1 rounded hover:bg-emerald-50 hover:text-emerald-700 transition-colors ${
                          row.gp > 0 ? 'font-semibold text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {formatNumber(row.gp)}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>

      {/* Detail Drill-Down Slide-Over Drawer */}
      {drill && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]"
            onClick={() => setDrill(null)}
          />
          <aside className="relative w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="px-5 py-4 bg-[#163273] text-white flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] text-white/75 font-medium">
                  {drill.section} · {companyName} · {branch}
                </p>
                <h3 className="text-base font-semibold mt-0.5">{drill.title}</h3>
                <p className="text-[11px] text-white/70 mt-0.5 font-mono">
                  {fromDate} to {toDate} · {salesman}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrill(null)}
                className="p-1.5 rounded-md hover:bg-white/15"
                aria-label="Close detail drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drill Summary Header */}
            <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 bg-slate-50">
              <div className="px-4 py-3">
                <p className="text-[11px] text-slate-500">Total Records</p>
                <p className="font-mono text-base font-bold text-slate-900 tabular-nums">
                  {formatNumber(drill.summaryCount)}
                </p>
              </div>
              <div className="px-4 py-3">
                <p className="text-[11px] text-slate-500">Total Value</p>
                <p className="font-mono text-base font-bold text-slate-900 tabular-nums">
                  {drill.summaryValue === null ? '—' : formatMoney(drill.summaryValue, 'QAR', 0)}
                </p>
              </div>
              <div className="px-4 py-3">
                <p className="text-[11px] text-slate-500">Gross Profit</p>
                <p className="font-mono text-base font-bold text-emerald-700 tabular-nums">
                  {drill.summaryGp === null ? '—' : formatMoney(drill.summaryGp, 'QAR', 0)}
                </p>
              </div>
            </div>

            {/* Search & Export Toolbar */}
            <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-md px-2.5 h-8 flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={drillSearch}
                  onChange={(e) => setDrillSearch(e.target.value)}
                  placeholder="Filter by reference, customer, or status..."
                  className="text-xs focus:outline-none w-full"
                />
              </div>
              {filteredDrillRows.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    exportToCsv(
                      `${drill.title.toLowerCase().replace(/\s+/g, '-')}.csv`,
                      ['Reference', 'Party', 'Details', 'Date', 'Status', 'Value (QAR)', 'GP (QAR)'],
                      filteredDrillRows.map((r) => [
                        r.ref,
                        r.party,
                        r.detail,
                        r.date,
                        r.status,
                        r.value.toFixed(2),
                        r.gp.toFixed(2),
                      ])
                    )
                  }
                  className="h-8 px-3 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              )}
            </div>

            {/* Drill Records List */}
            <div className="flex-1 overflow-y-auto">
              {filteredDrillRows.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <p className="text-sm font-semibold text-slate-800">
                    No records in {drill.title} for this period
                  </p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    All figures are up to date for {branch} ({fromDate} to {toDate}). Adjust filters or open the module below to add new entries.
                  </p>
                </div>
              ) : (
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-2.5 px-4 text-left font-medium">Reference / Party</th>
                      <th className="py-2.5 px-3 text-left font-medium">Date · Status</th>
                      <th className="py-2.5 px-3 text-right font-medium">Value</th>
                      <th className="py-2.5 px-4 text-right font-medium">GP</th>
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
                          <div className="text-[11px] text-slate-500 truncate max-w-[260px]">{r.detail}</div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-mono text-[11px] text-slate-600">{r.date}</div>
                          <div className="text-[10.5px] font-semibold text-slate-700 mt-0.5">{r.status}</div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                          {formatNumber(r.value)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap">
                          {r.gp > 0 ? formatNumber(r.gp) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Footer Action */}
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
                className="px-4 py-2 rounded-md bg-[#1a3578] hover:bg-[#13285c] text-white text-xs font-semibold inline-flex items-center gap-1.5"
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
