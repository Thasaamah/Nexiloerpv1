import React, { useMemo, useState } from 'react';
import {
  Search,
  ChevronDown,
  Pencil,
  Plus,
  Download,
  CheckCircle2,
  X,
  ArrowUpDown,
  FileText,
  Clock,
  Trash2,
} from 'lucide-react';
import { CompanyId, ModuleRoute, QuotationRow } from '../types/erp';
import { exportToCsv, formatMoney } from '../utils/format';

interface QuotationViewProps {
  quotations: QuotationRow[];
  companyId: CompanyId;
  branch: string;
  onSaveQuotation: (row: QuotationRow) => void;
  onDeleteQuotation: (id: string) => void;
  onBulkConfirm: (ids: string[]) => void;
  onNavigate: (route: ModuleRoute) => void;
  onNotify: (msg: string) => void;
}

export const QuotationView: React.FC<QuotationViewProps> = ({
  quotations,
  companyId,
  branch,
  onSaveQuotation,
  onDeleteQuotation,
  onBulkConfirm,
  onNavigate,
  onNotify,
}) => {
  const [searchDraft, setSearchDraft] = useState('');
  const [searchApplied, setSearchApplied] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'QUOTED' | 'CONFIRMED'>('ALL');
  const [sortAsc, setSortAsc] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [editing, setEditing] = useState<QuotationRow | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = useMemo(() => {
    const q = searchApplied.trim().toLowerCase();
    const list = quotations.filter((row) => {
      if (statusFilter !== 'ALL' && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.docNo.toLowerCase().includes(q) ||
        row.partyName.toLowerCase().includes(q) ||
        row.description.toLowerCase().includes(q) ||
        row.enqNo.toLowerCase().includes(q) ||
        row.salesman.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) =>
      sortAsc ? a.docDate.localeCompare(b.docDate) : b.docDate.localeCompare(a.docDate)
    );
  }, [quotations, searchApplied, statusFilter, sortAsc]);

  const totalValue = filtered.reduce((acc, r) => acc + r.grandTotal, 0);
  const confirmedCount = filtered.filter((r) => r.status === 'CONFIRMED').length;

  const handleExport = () => {
    exportToCsv(
      'everprint-quotations.csv',
      [
        'Department',
        'Doc#',
        'Doc Date',
        'Project',
        'ENQ#',
        'Salesman',
        'Party Name',
        'Description',
        'Validity',
        'Created by',
        'Status',
        'Grand Total (QAR)',
        'Progress Status',
        'Remarks',
      ],
      filtered.map((r) => [
        r.department,
        r.docNo,
        r.docDateDisplay,
        r.project,
        r.enqNo,
        r.salesman,
        r.partyName,
        r.description,
        r.validity,
        r.createdBy,
        r.status,
        r.grandTotal.toFixed(2),
        r.progressStatus,
        r.remarks,
      ])
    );
    setActionsOpen(false);
    onNotify(`Exported ${filtered.length} quotations to CSV.`);
  };

  const openNewEditor = () => {
    const nextNum = 12377 + Math.max(0, quotations.length - 11);
    const now = new Date();
    setIsNew(true);
    setEditing({
      id: `q-${Date.now()}`,
      department: 'FINANCE & ACCOUNTS',
      docNo: `EVP/QT/26-${nextNum}`,
      docDate: now.toISOString(),
      docDateDisplay: '22-DEC-2026 09:30AM',
      project: '',
      enqNo: `EVP-26-0000${37 + Math.max(0, quotations.length - 11)}`,
      salesman: 'SHIBU IBRAHIM',
      partyName: '',
      description: '',
      contactPerson: '',
      validity: '30 Days',
      createdBy: 'IRFAN',
      status: 'QUOTED',
      cost: 0,
      grandTotal: 0,
      localGrandTotal: 0,
      progressStatus: 'PENDING',
      remarks: '',
      companyId,
      branch,
    });
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.partyName.trim()) return;
    onSaveQuotation({
      ...editing,
      localGrandTotal: editing.grandTotal,
    });
    onNotify(isNew ? `Created quotation ${editing.docNo}.` : `Updated quotation ${editing.docNo}.`);
    setEditing(null);
    setIsNew(false);
  };

  return (
    <div className="px-4 lg:px-6 py-5 max-w-[1680px] mx-auto space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        {/* Module Header */}
        <div className="h-11 px-4 bg-[#1a3578] text-white flex items-center justify-center relative">
          <h1 className="text-sm font-semibold tracking-tight">Quotation</h1>
          <div className="absolute right-4 hidden sm:flex items-center gap-3 text-xs text-white/85 tabular-nums">
            <span>{filtered.length} records</span>
            <span aria-hidden="true">·</span>
            <span>{confirmedCount} confirmed</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-medium text-white">{formatMoney(totalValue)}</span>
          </div>
        </div>

        {/* Toolbar */}
        <div className="px-3.5 py-2.5 bg-[#fdf4e8] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchApplied(searchDraft);
              }}
              className="flex items-center bg-white border border-slate-300 rounded-md overflow-hidden"
            >
              <div className="pl-2.5 pr-1 text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={searchDraft}
                onChange={(e) => {
                  setSearchDraft(e.target.value);
                  if (!e.target.value) setSearchApplied('');
                }}
                placeholder="Search doc#, party, item..."
                className="h-8 w-44 sm:w-56 text-xs px-1.5 focus:outline-none text-slate-800"
              />
              <button
                type="submit"
                className="h-8 px-3 bg-slate-50 hover:bg-slate-100 border-l border-slate-200 text-xs font-medium text-slate-700"
              >
                Go
              </button>
            </form>

            {/* Actions Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setActionsOpen((v) => !v)}
                className="h-8 px-3 rounded-md bg-white border border-slate-300 hover:bg-slate-50 inline-flex items-center gap-1 text-xs font-medium text-slate-700"
              >
                <span>Actions</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {actionsOpen && (
                <div className="absolute left-0 mt-1 w-52 bg-white rounded-lg border border-slate-200 shadow-lg py-1 z-30">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50 inline-flex items-center gap-2 text-slate-700"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Quotations (CSV)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const quotedIds = filtered.filter((r) => r.status === 'QUOTED').map((r) => r.id);
                      onBulkConfirm(quotedIds);
                      setActionsOpen(false);
                      onNotify(`Confirmed ${quotedIds.length} quoted records.`);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50 inline-flex items-center gap-2 text-slate-700"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Confirm All Quoted
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center bg-white rounded-md p-0.5 border border-slate-300">
              {(['ALL', 'QUOTED', 'CONFIRMED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                    statusFilter === st
                      ? 'bg-[#1a3578] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st === 'ALL' ? 'All' : st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openNewEditor}
              className="h-8 px-3.5 rounded-full bg-[#1a3578] hover:bg-[#13285c] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Quotation</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="h-8 px-4 rounded-full bg-[#0066cc] hover:bg-[#0052a3] text-white text-xs font-semibold transition-colors"
            >
              Product List
            </button>
          </div>
        </div>

        {/* Data Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-[11.5px] border-collapse min-w-[1380px]">
            <thead>
              <tr className="bg-[#eaf4f8] border-b border-slate-200 text-[#0b7196]">
                <th className="py-2.5 px-2.5 text-center font-semibold w-10">Edit</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">Department</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">Doc#</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">
                  <button
                    type="button"
                    onClick={() => setSortAsc((v) => !v)}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    <span>Doc Date</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-2.5 text-left font-semibold">Project</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">ENQ#</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">Salesman</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">Party Name</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">Description</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">Contact Person</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">Validity</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">Created by</th>
                <th className="py-2.5 px-2.5 text-center font-semibold">Status</th>
                <th className="py-2.5 px-2.5 text-right font-semibold">Profit</th>
                <th className="py-2.5 px-2.5 text-right font-semibold">Grand Total</th>
                <th className="py-2.5 px-2.5 text-center font-semibold">Progress Status</th>
                <th className="py-2.5 px-2.5 text-left font-semibold">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={17} className="py-12 text-center text-sm text-slate-500">
                    No quotations match your current search or filter.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const profit = row.grandTotal - row.cost;
                  const marginPct = row.grandTotal > 0 ? (profit / row.grandTotal) * 100 : 0;
                  return (
                    <tr key={row.id} className="hover:bg-sky-50/40 transition-colors">
                      <td className="py-2.5 px-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNew(false);
                            setEditing({ ...row });
                          }}
                          className="p-1 rounded hover:bg-slate-200/70 text-[#2563eb]"
                          aria-label={`Edit ${row.docNo}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700 leading-snug max-w-[110px]">
                        {row.department}
                      </td>
                      <td className="py-2.5 px-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNew(false);
                            setEditing({ ...row });
                          }}
                          className="text-[#0284c7] hover:underline font-medium font-mono text-left leading-snug"
                        >
                          {row.docNo}
                        </button>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700 font-mono text-[10.5px] leading-snug whitespace-nowrap">
                        {row.docDateDisplay}
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-600 font-mono text-[10.5px]">
                        {row.project || ''}
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700 font-mono text-[10.5px] whitespace-nowrap">
                        {row.enqNo}
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700 leading-snug max-w-[110px]">
                        {row.salesman}
                      </td>
                      <td className="py-2.5 px-2.5 font-medium text-slate-900 leading-snug max-w-[175px]">
                        {row.partyName}
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700 leading-snug max-w-[190px]">
                        {row.description}
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-600 max-w-[120px] truncate">
                        {row.contactPerson}
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-600 whitespace-nowrap">
                        {row.validity}
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">{row.createdBy}</td>
                      <td className="py-2.5 px-2.5 text-center">
                        {row.status === 'CONFIRMED' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0c5c39] text-white text-[10px] font-semibold whitespace-nowrap">
                            <CheckCircle2 className="w-3 h-3" />
                            CONFIRMED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#95d694] text-[#0b3d18] text-[10px] font-semibold whitespace-nowrap border border-[#6cb86b]">
                            <FileText className="w-3 h-3" />
                            QUOTED
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums font-semibold text-[#0b7a3d] whitespace-nowrap">
                        {formatMoney(profit)} ({marginPct.toFixed(2)}%)
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums font-semibold text-[#0284c7] underline decoration-sky-300 underline-offset-2 whitespace-nowrap">
                        {formatMoney(row.grandTotal)}
                      </td>
                      <td className="py-2.5 px-2.5 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-semibold whitespace-nowrap border ${
                            row.progressStatus === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                              : row.progressStatus === 'IN PROGRESS'
                                ? 'bg-sky-100 text-sky-900 border-sky-300'
                                : 'bg-[#f4b95a] text-[#452400] border-[#d69730]'
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          {row.progressStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-600 max-w-[160px] truncate">
                        {row.remarks}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Quotation Slide-Over */}
      {editing && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-950/45" onClick={() => setEditing(null)} />
          <form
            onSubmit={handleSaveForm}
            className="relative w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
          >
            <div className="px-5 py-4 bg-[#1a3578] text-white flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold">
                  {isNew ? 'Create New Quotation' : `Edit Quotation · ${editing.docNo}`}
                </h2>
                <p className="text-[11px] text-white/75">{editing.enqNo}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Doc #</span>
                  <input
                    required
                    value={editing.docNo}
                    onChange={(e) => setEditing({ ...editing, docNo: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 font-mono"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">ENQ #</span>
                  <input
                    value={editing.enqNo}
                    onChange={(e) => setEditing({ ...editing, enqNo: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 font-mono"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-medium text-slate-700">Party / Customer Name</span>
                <input
                  required
                  value={editing.partyName}
                  onChange={(e) => setEditing({ ...editing, partyName: e.target.value })}
                  placeholder="e.g. Vodafone Qatar P.Q.S.C"
                  className="w-full h-9 px-2.5 rounded-md border border-slate-300"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-slate-700">Description</span>
                <input
                  required
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="Scope of signage, printing, or branding"
                  className="w-full h-9 px-2.5 rounded-md border border-slate-300"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Grand Total (QAR)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={editing.grandTotal}
                    onChange={(e) =>
                      setEditing({ ...editing, grandTotal: Number(e.target.value) || 0 })
                    }
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 font-mono"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Estimated Cost (QAR)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editing.cost}
                    onChange={(e) =>
                      setEditing({ ...editing, cost: Number(e.target.value) || 0 })
                    }
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 font-mono"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Status</span>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as QuotationRow['status'],
                      })
                    }
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 bg-white"
                  >
                    <option value="QUOTED">QUOTED</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Progress Status</span>
                  <select
                    value={editing.progressStatus}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        progressStatus: e.target.value as QuotationRow['progressStatus'],
                      })
                    }
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 bg-white"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="IN PROGRESS">IN PROGRESS</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Salesman</span>
                  <select
                    value={editing.salesman}
                    onChange={(e) => setEditing({ ...editing, salesman: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 bg-white"
                  >
                    <option value="SHIBU IBRAHIM">SHIBU IBRAHIM</option>
                    <option value="Soorya">Soorya</option>
                    <option value="Mahroof Ali Mon">Mahroof Ali Mon</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Project Code</span>
                  <input
                    value={editing.project}
                    onChange={(e) => setEditing({ ...editing, project: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 font-mono"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Contact Person</span>
                  <input
                    value={editing.contactPerson}
                    onChange={(e) => setEditing({ ...editing, contactPerson: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Validity</span>
                  <input
                    value={editing.validity}
                    onChange={(e) => setEditing({ ...editing, validity: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-medium text-slate-700">Remarks</span>
                <textarea
                  rows={3}
                  value={editing.remarks}
                  onChange={(e) => setEditing({ ...editing, remarks: e.target.value })}
                  className="w-full p-2.5 rounded-md border border-slate-300"
                />
              </label>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              {!isNew ? (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteQuotation(editing.id);
                    setEditing(null);
                    onNotify(`Deleted quotation ${editing.docNo}.`);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#1a3578] text-white text-xs font-semibold hover:bg-[#13285c]"
                >
                  {isNew ? 'Create Quotation' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
