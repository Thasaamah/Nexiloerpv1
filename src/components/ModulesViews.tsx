import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Search, Download, Plus, Minus, RotateCcw } from 'lucide-react';
import {
  INITIAL_PROJECTS,
  INITIAL_PURCHASE_ORDERS,
  PROFIT_LOSS_DATA,
  TOP_CUSTOMERS_DATA,
} from '../data/mockData';
import { ProductItem, CompanyInfo } from '../types/erp';
import { exportToCsv, formatMoney, formatNumber } from '../utils/format';

interface InventoryViewProps {
  products: ProductItem[];
  onAdjustStock: (sku: string, delta: number) => void;
  onNotify: (msg: string) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  products,
  onAdjustStock,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProductItem['status']>('ALL');

  const filtered = products.filter((p) => {
    if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.sku.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="px-4 lg:px-6 py-5 max-w-[1680px] mx-auto space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="h-11 px-4 bg-[#1a3578] text-white flex items-center justify-between">
          <h1 className="text-sm font-semibold">Inventory & Product List</h1>
          <button
            type="button"
            onClick={() => {
              exportToCsv(
                'everprint-inventory.csv',
                ['SKU', 'Name', 'Category', 'Qty', 'Reorder', 'Unit Cost', 'Selling Price', 'Status', 'Warehouse'],
                filtered.map((p) => [
                  p.sku,
                  p.name,
                  p.category,
                  p.stockQty,
                  p.reorderLevel,
                  p.unitCost,
                  p.sellingPrice,
                  p.status,
                  p.warehouse,
                ])
              );
              onNotify(`Exported ${filtered.length} inventory SKUs.`);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded bg-white/15 hover:bg-white/25"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-md px-2.5 h-8">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU or product..."
              className="text-xs focus:outline-none w-48"
            />
          </div>
          <div className="flex items-center bg-white p-0.5 rounded-md border border-slate-300">
            {(['ALL', 'Low Stock', 'Normal', 'High Stock'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                  statusFilter === st ? 'bg-[#1a3578] text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st === 'ALL' ? 'All' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-[#eaf4f8] text-[#0b7196] border-b border-slate-200">
                <th className="py-2.5 px-3 text-left font-semibold">SKU</th>
                <th className="py-2.5 px-3 text-left font-semibold">Product Name</th>
                <th className="py-2.5 px-3 text-left font-semibold">Category</th>
                <th className="py-2.5 px-3 text-left font-semibold">Warehouse</th>
                <th className="py-2.5 px-3 text-right font-semibold">Unit Cost</th>
                <th className="py-2.5 px-3 text-right font-semibold">Selling Price</th>
                <th className="py-2.5 px-3 text-center font-semibold">Stock Qty</th>
                <th className="py-2.5 px-3 text-center font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.sku} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-medium text-slate-900">{p.sku}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-800">{p.name}</td>
                  <td className="py-2.5 px-3 text-slate-600">{p.category}</td>
                  <td className="py-2.5 px-3 text-slate-600">{p.warehouse}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {formatMoney(p.unitCost)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900">
                    {formatMoney(p.sellingPrice)}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAdjustStock(p.sku, -1)}
                        className="w-6 h-6 rounded border border-slate-300 bg-white hover:bg-slate-100 inline-flex items-center justify-center"
                        aria-label={`Decrease stock for ${p.sku}`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-semibold tabular-nums w-12 text-center">
                        {p.stockQty} {p.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAdjustStock(p.sku, 1)}
                        className="w-6 h-6 rounded border border-slate-300 bg-white hover:bg-slate-100 inline-flex items-center justify-center"
                        aria-label={`Increase stock for ${p.sku}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`text-[11px] font-semibold ${
                        p.status === 'Low Stock'
                          ? 'text-amber-700'
                          : p.status === 'Normal'
                            ? 'text-blue-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const PurchaseView: React.FC = () => (
  <div className="px-4 lg:px-6 py-5 max-w-[1680px] mx-auto">
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="h-11 px-4 bg-[#1a3578] text-white flex items-center justify-between">
        <h1 className="text-sm font-semibold">Purchase Orders</h1>
        <span className="text-xs text-white/80 font-mono">{INITIAL_PURCHASE_ORDERS.length} records</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[820px]">
          <thead>
            <tr className="bg-[#eaf4f8] text-[#0b7196] border-b border-slate-200">
              <th className="py-2.5 px-4 text-left font-semibold">PO #</th>
              <th className="py-2.5 px-4 text-left font-semibold">Date</th>
              <th className="py-2.5 px-4 text-left font-semibold">Supplier</th>
              <th className="py-2.5 px-4 text-left font-semibold">Category</th>
              <th className="py-2.5 px-4 text-right font-semibold">Items</th>
              <th className="py-2.5 px-4 text-right font-semibold">Total Amount</th>
              <th className="py-2.5 px-4 text-left font-semibold">Expected</th>
              <th className="py-2.5 px-4 text-center font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {INITIAL_PURCHASE_ORDERS.map((po) => (
              <tr key={po.poNo} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-mono font-semibold text-[#0284c7]">{po.poNo}</td>
                <td className="py-3 px-4 font-mono text-slate-600">{po.date}</td>
                <td className="py-3 px-4 font-medium text-slate-900">{po.supplier}</td>
                <td className="py-3 px-4 text-slate-600">{po.category}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">{po.itemsCount}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {formatMoney(po.totalAmount)}
                </td>
                <td className="py-3 px-4 font-mono text-slate-600">{po.expectedDate}</td>
                <td className="py-3 px-4 text-center">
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export const MastersView: React.FC = () => {
  const [tab, setTab] = useState<'customers' | 'suppliers'>('customers');
  const suppliers = [
    { name: 'Logicom Trading and Distribution', terms: '60 Days PDC', balance: 47321.91 },
    { name: 'REDINGTON GULF FZE', terms: '45 Days PDC', balance: 1850000.0 },
    { name: 'AL FUTTAIM TECHNOLOGIES', terms: '60 Days Credit', balance: 1425102.76 },
    { name: 'COMTEC QATAR WLL', terms: '30 Days Credit', balance: 12927.9 },
    { name: 'TRANS GLOBAL TRADING & CONT.CO.W.L.L', terms: '30 Days PDC', balance: 23356.59 },
    { name: 'ACCOLADE TRADING W.L.L', terms: '30 Days PDC', balance: 10691.6 },
    { name: 'SPICE NETWORKS', terms: 'Net 15', balance: 2988.5 },
  ];

  return (
    <div className="px-4 lg:px-6 py-5 max-w-[1680px] mx-auto">
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="h-11 px-4 bg-[#1a3578] text-white flex items-center justify-between">
          <h1 className="text-sm font-semibold">Master Directories</h1>
          <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-md">
            <button
              type="button"
              onClick={() => setTab('customers')}
              className={`px-3 py-1 rounded text-xs font-medium ${
                tab === 'customers' ? 'bg-white text-[#1a3578]' : 'text-white/85'
              }`}
            >
              Customers ({TOP_CUSTOMERS_DATA.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('suppliers')}
              className={`px-3 py-1 rounded text-xs font-medium ${
                tab === 'suppliers' ? 'bg-white text-[#1a3578]' : 'text-white/85'
              }`}
            >
              Suppliers ({suppliers.length})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {tab === 'customers' ? (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#eaf4f8] text-[#0b7196] border-b border-slate-200">
                  <th className="py-2.5 px-4 text-left font-semibold">#</th>
                  <th className="py-2.5 px-4 text-left font-semibold">Customer Name</th>
                  <th className="py-2.5 px-4 text-left font-semibold">Region</th>
                  <th className="py-2.5 px-4 text-right font-semibold">Active Sales Volume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TOP_CUSTOMERS_DATA.map((c, idx) => (
                  <tr key={c.name} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{c.name}</td>
                    <td className="py-2.5 px-4 text-slate-600">Doha, Qatar</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatMoney(c.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#eaf4f8] text-[#0b7196] border-b border-slate-200">
                  <th className="py-2.5 px-4 text-left font-semibold">Supplier Name</th>
                  <th className="py-2.5 px-4 text-left font-semibold">Payment Terms</th>
                  <th className="py-2.5 px-4 text-right font-semibold">Open Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {suppliers.map((s) => (
                  <tr key={s.name} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-medium text-slate-900">{s.name}</td>
                    <td className="py-2.5 px-4 text-slate-600">{s.terms}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatMoney(s.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export const ProjectsView: React.FC = () => (
  <div className="px-4 lg:px-6 py-5 max-w-[1680px] mx-auto">
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="h-11 px-4 bg-[#1a3578] text-white flex items-center justify-between">
        <h1 className="text-sm font-semibold">Project Management</h1>
        <span className="text-xs text-white/80 font-mono">{INITIAL_PROJECTS.length} active projects</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[880px]">
          <thead>
            <tr className="bg-[#eaf4f8] text-[#0b7196] border-b border-slate-200">
              <th className="py-2.5 px-4 text-left font-semibold">Code</th>
              <th className="py-2.5 px-4 text-left font-semibold">Project Name</th>
              <th className="py-2.5 px-4 text-left font-semibold">Client</th>
              <th className="py-2.5 px-4 text-left font-semibold">Lead</th>
              <th className="py-2.5 px-4 text-right font-semibold">Budget</th>
              <th className="py-2.5 px-4 text-right font-semibold">Spent</th>
              <th className="py-2.5 px-4 text-left font-semibold w-44">Completion</th>
              <th className="py-2.5 px-4 text-center font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {INITIAL_PROJECTS.map((pr) => (
              <tr key={pr.code} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-mono font-semibold text-[#0284c7]">{pr.code}</td>
                <td className="py-3 px-4 font-medium text-slate-900">{pr.name}</td>
                <td className="py-3 px-4 text-slate-700">{pr.client}</td>
                <td className="py-3 px-4 text-slate-600">{pr.manager}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">{formatMoney(pr.budget, 'QAR', 0)}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                  {formatMoney(pr.spent, 'QAR', 0)}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-[#1a3578]"
                        style={{ width: `${pr.completion}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] tabular-nums w-9 text-right">
                      {pr.completion}%
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <span
                    className={`text-[11px] font-semibold ${
                      pr.status === 'Completed'
                        ? 'text-emerald-700'
                        : pr.status === 'At Risk'
                          ? 'text-red-600'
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
    </div>
  </div>
);

export const ReportsView: React.FC<{ onNotify: (m: string) => void }> = ({ onNotify }) => (
  <div className="px-4 lg:px-6 py-5 max-w-[1680px] mx-auto space-y-5">
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="h-11 px-4 bg-[#1a3578] text-white flex items-center justify-between">
        <h1 className="text-sm font-semibold">Profit & Loss Statement (H2 2026)</h1>
        <button
          type="button"
          onClick={() => {
            exportToCsv(
              'profit-loss-h2-2026.csv',
              ['Month', 'Revenue', 'COGS', 'Gross Profit', 'Expenses', 'Net Profit'],
              PROFIT_LOSS_DATA.map((p) => [p.month, p.revenue, p.cogs, p.grossProfit, p.expenses, p.netProfit])
            );
            onNotify('Exported Profit & Loss CSV report.');
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded bg-white/15 hover:bg-white/25"
        >
          <Download className="w-3.5 h-3.5" />
          Download CSV
        </button>
      </div>
      <div className="p-4">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={PROFIT_LOSS_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
            <Tooltip formatter={(val: unknown) => `QAR ${formatNumber(Number(val))}`} />
            <Legend />
            <Bar dataKey="revenue" name="Revenue" fill="#2396d4" radius={[3, 3, 0, 0]} />
            <Bar dataKey="grossProfit" name="Gross Profit" fill="#2ea87c" radius={[3, 3, 0, 0]} />
            <Bar dataKey="netProfit" name="Net Profit" fill="#1a3578" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="overflow-x-auto border-t border-slate-200">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <th className="py-2.5 px-4 text-left font-semibold">Month</th>
              <th className="py-2.5 px-4 text-right font-semibold">Revenue</th>
              <th className="py-2.5 px-4 text-right font-semibold">COGS</th>
              <th className="py-2.5 px-4 text-right font-semibold">Gross Profit</th>
              <th className="py-2.5 px-4 text-right font-semibold">Expenses</th>
              <th className="py-2.5 px-4 text-right font-semibold">Net Profit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {PROFIT_LOSS_DATA.map((p) => (
              <tr key={p.month} className="hover:bg-slate-50">
                <td className="py-2.5 px-4 font-semibold text-slate-900">{p.month} 2026</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums">{formatMoney(p.revenue, 'QAR', 0)}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">{formatMoney(p.cogs, 'QAR', 0)}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700 font-medium">{formatMoney(p.grossProfit, 'QAR', 0)}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-amber-700">{formatMoney(p.expenses, 'QAR', 0)}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-[#1a3578]">{formatMoney(p.netProfit, 'QAR', 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export const AdministrationView: React.FC<{
  companies: CompanyInfo[];
  onResetWorkspace: () => void;
}> = ({ companies, onResetWorkspace }) => (
  <div className="px-4 lg:px-6 py-5 max-w-4xl mx-auto space-y-5">
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="h-11 px-4 bg-[#1a3578] text-white flex items-center">
        <h1 className="text-sm font-semibold">Workspace Administration</h1>
      </div>
      <div className="p-5 space-y-5 text-sm">
        <div>
          <h2 className="font-semibold text-slate-900 mb-2">Configured Entities & Branches</h2>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {companies.map((c) => (
              <div key={c.id} className="p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-500">
                    Code: {c.shortCode} · Branches: {c.branches.join(', ')}
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-600">{c.email}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">Reset Workspace Data</h2>
            <p className="text-xs text-slate-500">
              Restore all quotations, calendar forecasts, inventory levels, and cashflow line items to their initial values.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetWorkspace}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Local Data
          </button>
        </div>
      </div>
    </div>
  </div>
);
