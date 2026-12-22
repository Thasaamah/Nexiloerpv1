import React, { useMemo, useState } from 'react';
import { Download, Globe, X } from 'lucide-react';
import { COUNTRIES } from '../data/countryData';
import { CountryCode } from '../types/erp';
import { exportToCsv, formatMoney, formatNumber } from '../utils/format';

interface CountryReportModalProps {
  open: boolean;
  onClose: () => void;
  selectedCountry: CountryCode;
  onSelectCountry: (code: CountryCode) => void;
  onNotify: (msg: string) => void;
}

type ReportKind = 'executive' | 'tax' | 'threeBucket' | 'receivables';

const REPORT_TYPES: { id: ReportKind; label: string; desc: string }[] = [
  { id: 'executive', label: 'Executive Summary', desc: 'Revenue, Orders, GP, Purchases & Net Profit' },
  { id: 'tax', label: 'Tax / VAT / GST Report', desc: 'Output tax, input credit & net tax payable' },
  { id: 'threeBucket', label: '3-Bucket Flow Report', desc: 'Sales → Invoice → Cash conversion by country' },
  { id: 'receivables', label: 'Receivables & Risk', desc: 'Open AR, overdue >180d & supplier payables' },
];

export const CountryReportModal: React.FC<CountryReportModalProps> = ({
  open,
  onClose,
  selectedCountry,
  onSelectCountry,
  onNotify,
}) => {
  const [reportType, setReportType] = useState<ReportKind>('executive');
  const [period, setPeriod] = useState('December 2026');

  const rows = useMemo(() => {
    const baseSalesOrders = 310822;
    const baseInvoiced = 154246;
    const baseActualGp = 148446;
    const basePurchase = 97286;
    const baseReceivable = 3026327;
    const basePayable = 1513163;
    const baseCashExpected = 8109230;

    return COUNTRIES.filter((c) => c.code !== 'ALL').map((c) => {
      const f = c.shareFactor;
      const quoted = Math.round(baseSalesOrders * f);
      const invoiced = Math.round(baseInvoiced * f);
      const gp = Math.round(baseActualGp * f);
      const purchase = Math.round(basePurchase * f);
      const outputTax = Math.round(invoiced * c.taxRate);
      const inputTax = Math.round(purchase * c.taxRate);
      const netTax = outputTax - inputTax;
      const receivable = Math.round(baseReceivable * f);
      const payable = Math.round(basePayable * f);
      const cashExpected = Math.round(baseCashExpected * f);

      return {
        country: c,
        quoted,
        invoiced,
        gp,
        purchase,
        outputTax,
        inputTax,
        netTax,
        receivable,
        payable,
        cashExpected,
      };
    });
  }, []);

  const visibleRows =
    selectedCountry === 'ALL' ? rows : rows.filter((r) => r.country.code === selectedCountry);

  if (!open) return null;

  const handleDownload = () => {
    const headers =
      reportType === 'tax'
        ? ['Country', 'Currency', 'Tax Regime', 'Taxable Sales (QAR)', 'Output Tax', 'Input Credit', 'Net Tax Payable']
        : reportType === 'threeBucket'
          ? ['Country', 'Currency', 'Sales Bucket (Quoted)', 'Invoice Bucket (Billed)', 'Cash Bucket (Expected)', 'Branches']
          : reportType === 'receivables'
            ? ['Country', 'Currency', 'Receivables', 'Payables', 'Net AR/AP Position']
            : ['Country', 'Currency', 'Quoted', 'Invoiced', 'Actual GP', 'Purchases', 'Branches'];

    const data = visibleRows.map((r) =>
      reportType === 'tax'
        ? [r.country.name, r.country.currency, r.country.taxLabel, r.invoiced, r.outputTax, r.inputTax, r.netTax]
        : reportType === 'threeBucket'
          ? [r.country.name, r.country.currency, r.quoted, r.invoiced, r.cashExpected, r.country.branches.join(' / ')]
          : reportType === 'receivables'
            ? [r.country.name, r.country.currency, r.receivable, r.payable, r.receivable - r.payable]
            : [r.country.name, r.country.currency, r.quoted, r.invoiced, r.gp, r.purchase, r.country.branches.join(' / ')]
    );

    exportToCsv(
      `country-report-${selectedCountry.toLowerCase()}-${reportType}.csv`,
      headers,
      data
    );
    onNotify(`Generated ${reportType} report for ${selectedCountry === 'ALL' ? 'all countries' : selectedCountry}.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative w-full max-w-5xl max-h-[90vh] rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-[#1a3578] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center">
              <Globe className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Country-Wise Report Generator</h2>
              <p className="text-xs text-white/75">
                Multi-entity reporting across Qatar, UAE, Saudi Arabia, Oman & India
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-white/15"
            aria-label="Close country report modal"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Controls */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1224] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {COUNTRIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => onSelectCountry(c.code)}
                  className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                    selectedCountry === c.code
                      ? 'bg-[#1a3578] text-white border-[#1a3578]'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span>{c.flag}</span>
                  <span>{c.code === 'ALL' ? 'All' : c.name}</span>
                </button>
              ))}
            </div>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option>December 2026</option>
              <option>Q4 2026</option>
              <option>FY 2026</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {REPORT_TYPES.map((rt) => (
              <button
                key={rt.id}
                type="button"
                onClick={() => setReportType(rt.id)}
                className={`text-left p-2.5 rounded-lg border transition-colors ${
                  reportType === rt.id
                    ? 'bg-blue-50 dark:bg-sky-500/15 border-[#1a3578] dark:border-sky-500 text-slate-900 dark:text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <p className="text-xs font-semibold">{rt.label}</p>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">{rt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Report Preview Table */}
        <div className="flex-1 overflow-auto p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Preview for <strong className="text-slate-800 dark:text-white">{period}</strong> · Amounts shown in local country currency (converted from QAR baseline)
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-xs border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2.5 px-4 text-left font-semibold">Country</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Tax Regime</th>
                  {reportType === 'tax' ? (
                    <>
                      <th className="py-2.5 px-3 text-right font-semibold">Taxable Sales</th>
                      <th className="py-2.5 px-3 text-right font-semibold">Output Tax</th>
                      <th className="py-2.5 px-3 text-right font-semibold">Input Credit</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Net Payable</th>
                    </>
                  ) : reportType === 'threeBucket' ? (
                    <>
                      <th className="py-2.5 px-3 text-right font-semibold">Sales Bucket</th>
                      <th className="py-2.5 px-3 text-right font-semibold">Invoice Bucket</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Cash Bucket (3M)</th>
                    </>
                  ) : reportType === 'receivables' ? (
                    <>
                      <th className="py-2.5 px-3 text-right font-semibold">Receivables</th>
                      <th className="py-2.5 px-3 text-right font-semibold">Payables</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Net Position</th>
                    </>
                  ) : (
                    <>
                      <th className="py-2.5 px-3 text-right font-semibold">Quoted</th>
                      <th className="py-2.5 px-3 text-right font-semibold">Invoiced</th>
                      <th className="py-2.5 px-3 text-right font-semibold">Actual GP</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Purchases</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visibleRows.map((r) => (
                  <tr key={r.country.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{r.country.flag}</span>
                        <span>{r.country.name}</span>
                      </div>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                        {r.country.branches.join(', ')}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{r.country.taxLabel}</td>
                    {reportType === 'tax' ? (
                      <>
                        <td className="py-3 px-3 text-right tabular-nums text-slate-800 dark:text-slate-200">{formatMoney(r.invoiced, r.country.currency, 0)}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-slate-800 dark:text-slate-200">{formatMoney(r.outputTax, r.country.currency, 0)}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-emerald-700 dark:text-emerald-400">{formatMoney(r.inputTax, r.country.currency, 0)}</td>
                        <td className="py-3 px-4 text-right tabular-nums font-bold text-[#1a3578] dark:text-sky-400">{formatMoney(r.netTax, r.country.currency, 0)}</td>
                      </>
                    ) : reportType === 'threeBucket' ? (
                      <>
                        <td className="py-3 px-3 text-right tabular-nums text-slate-900 dark:text-white">{formatMoney(r.quoted, r.country.currency, 0)}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-teal-700 dark:text-teal-400 font-semibold">{formatMoney(r.invoiced, r.country.currency, 0)}</td>
                        <td className="py-3 px-4 text-right tabular-nums font-bold text-slate-900 dark:text-white">{formatMoney(r.cashExpected, r.country.currency, 0)}</td>
                      </>
                    ) : reportType === 'receivables' ? (
                      <>
                        <td className="py-3 px-3 text-right tabular-nums text-blue-700 dark:text-blue-400 font-semibold">{formatMoney(r.receivable, r.country.currency, 0)}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-rose-700 dark:text-rose-400">{formatMoney(r.payable, r.country.currency, 0)}</td>
                        <td className="py-3 px-4 text-right tabular-nums font-bold text-emerald-700 dark:text-emerald-400">{formatMoney(r.receivable - r.payable, r.country.currency, 0)}</td>
                      </>
                    ) : (
                      <>
                        <td className="py-3 px-3 text-right tabular-nums text-slate-700 dark:text-slate-300">{formatMoney(r.quoted, r.country.currency, 0)}</td>
                        <td className="py-3 px-3 text-right tabular-nums font-semibold text-slate-900 dark:text-white">{formatMoney(r.invoiced, r.country.currency, 0)}</td>
                        <td className="py-3 px-3 text-right tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">{formatMoney(r.gp, r.country.currency, 0)}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-slate-700 dark:text-slate-300">{formatMoney(r.purchase, r.country.currency, 0)}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
            Consolidated total invoices across displayed countries: {formatNumber(visibleRows.reduce((a, r) => a + r.invoiced, 0))} QAR baseline.
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1224] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-4 py-2 rounded-lg bg-[#1a3578] hover:bg-[#13285c] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Country Report (CSV)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
