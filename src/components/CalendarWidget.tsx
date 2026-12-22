import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Plus,
  X,
  Trash2,
} from 'lucide-react';
import { CalendarEvent, CompanyId } from '../types/erp';
import { formatMoney } from '../utils/format';

interface CalendarWidgetProps {
  events: CalendarEvent[];
  companyId: CompanyId;
  onAddEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

type ViewMode = 'month' | 'week' | 'day' | 'list';

const MONTH_NAMES = [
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

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function toIsoDate(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({
  events,
  companyId,
  onAddEvent,
  onDeleteEvent,
}) => {
  const [cursorDate, setCursorDate] = useState<Date>(new Date(2026, 11, 22)); // Dec 22, 2026
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [expanded, setExpanded] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [newDocNo, setNewDocNo] = useState('EVP/2026/12-0030');
  const [newParty, setNewParty] = useState('');
  const [newDate, setNewDate] = useState('2026-12-22');
  const [newAmount, setNewAmount] = useState('15000');
  const [newCat, setNewCat] = useState<'confirmed' | 'pending' | 'overdue'>('confirmed');
  const [newNotes, setNewNotes] = useState('');

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    for (const ev of events) {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    return map;
  }, [events]);

  const monthCells = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay();
    const startDate = new Date(year, month, 1 - startWeekday);

    const cells: { date: Date; inMonth: boolean; iso: string }[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      cells.push({
        date: d,
        inMonth: d.getMonth() === month,
        iso: toIsoDate(d),
      });
    }
    return cells;
  }, [cursorDate]);

  const weekCells = useMemo(() => {
    const start = new Date(cursorDate);
    start.setDate(cursorDate.getDate() - cursorDate.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return { date: d, iso: toIsoDate(d) };
    });
  }, [cursorDate]);

  const stepPeriod = (dir: number) => {
    const next = new Date(cursorDate);
    if (viewMode === 'month' || viewMode === 'list') {
      next.setMonth(cursorDate.getMonth() + dir);
    } else if (viewMode === 'week') {
      next.setDate(cursorDate.getDate() + dir * 7);
    } else {
      next.setDate(cursorDate.getDate() + dir);
    }
    setCursorDate(next);
  };

  const monthEvents = useMemo(() => {
    const prefix = `${cursorDate.getFullYear()}-${pad2(cursorDate.getMonth() + 1)}`;
    return events
      .filter((e) => e.date.startsWith(prefix))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events, cursorDate]);

  const eventTone = (cat: CalendarEvent['category']) => {
    if (cat === 'overdue') return 'bg-[#d92626] hover:bg-[#b91c1c] text-white';
    if (cat === 'pending') return 'bg-[#f59e0b] hover:bg-[#d97706] text-white';
    return 'bg-[#1ec96c] hover:bg-[#16a34a] text-white';
  };

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newParty.trim()) return;
    const [y, m, d] = newDate.split('-');
    const monLabel = MONTH_NAMES[Number(m) - 1]?.slice(0, 3).toUpperCase() || 'DEC';
    onAddEvent({
      docNo: newDocNo.trim() || 'EVP/2026/12-NEW',
      partyName: newParty.trim(),
      date: newDate,
      label: `Forecasted on ${d}-${monLabel}-${y} 00:00:00`,
      category: newCat,
      amount: Number(newAmount) || 0,
      companyId,
      notes: newNotes.trim() || undefined,
    });
    setNewParty('');
    setNewNotes('');
    setShowAdd(false);
  };

  const todayIso = '2026-12-22';

  const cardContent = (
    <div
      className={`bg-white dark:bg-[#0f172a] rounded-xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col ${
        expanded ? 'fixed inset-4 z-50 shadow-2xl' : ''
      }`}
    >
      {/* Header Bar */}
      <div className="px-5 py-3.5 bg-gradient-to-r from-[#04474c] to-[#007478] text-white border-b border-[#00585c]/40 flex items-center justify-between gap-3">
        <h3 className="text-[13.5px] font-semibold tracking-tight text-white">
          Forecast Calendar
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white hover:bg-teal-50 text-[#00585c] transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Forecast</span>
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="p-1.5 rounded-md text-teal-100 hover:text-white hover:bg-white/15 transition-colors"
            aria-label="Toggle expand calendar"
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => stepPeriod(-1)}
            className="h-8 w-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 inline-flex items-center justify-center text-slate-700"
            aria-label="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => stepPeriod(1)}
            className="h-8 w-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 inline-flex items-center justify-center text-slate-700"
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursorDate(new Date(2026, 11, 22))}
            className="h-8 px-3 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700"
          >
            today
          </button>
        </div>

        <h4 className="text-base lg:text-lg font-semibold text-slate-900">
          {MONTH_NAMES[cursorDate.getMonth()]} {cursorDate.getFullYear()}
          {viewMode === 'day' && ` · ${cursorDate.getDate()}`}
        </h4>

        <div className="flex items-center bg-slate-100 rounded-md p-0.5 border border-slate-200">
          {(['month', 'week', 'day', 'list'] as ViewMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setViewMode(m)}
              className={`px-2.5 py-1 rounded text-xs font-medium capitalize transition-colors ${
                viewMode === m
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Views */}
      <div className="flex-1 overflow-auto">
        {viewMode === 'month' && (
          <div className="min-w-[760px]">
            <div className="grid grid-cols-7 bg-[#fdf4e8] border-b border-slate-200">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="py-1.5 text-center text-xs font-semibold text-slate-700 border-r last:border-r-0 border-slate-200"
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 divide-x divide-slate-200 border-b border-slate-200">
              {monthCells.slice(0, 35).map((cell) => {
                const dayEvents = eventsByDate[cell.iso] || [];
                const isToday = cell.iso === todayIso;
                return (
                  <div
                    key={cell.iso}
                    className={`min-h-[112px] p-1.5 border-b border-slate-200 flex flex-col gap-1 ${
                      isToday ? 'bg-[#fefbe6]' : cell.inMonth ? 'bg-white' : 'bg-slate-50/70'
                    }`}
                  >
                    <div
                      className={`text-right text-xs font-medium tabular-nums pr-0.5 ${
                        isToday
                          ? 'text-amber-700 font-bold'
                          : cell.inMonth
                            ? 'text-slate-700'
                            : 'text-slate-400'
                      }`}
                    >
                      {cell.date.getDate()}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.map((ev, idx) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelectedEvent(ev)}
                          className={`w-full text-left px-1.5 py-1 rounded-[3px] text-[10px] leading-tight transition-colors ${eventTone(
                            ev.category
                          )}`}
                        >
                          <div className="font-semibold truncate">
                            {idx + 1}) {ev.docNo}
                          </div>
                          <div className="truncate opacity-95">{ev.partyName}</div>
                          <div className="truncate opacity-85">{ev.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === 'week' && (
          <div className="grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-slate-200 min-h-[260px]">
            {weekCells.map((cell) => {
              const dayEvents = eventsByDate[cell.iso] || [];
              const isToday = cell.iso === todayIso;
              return (
                <div
                  key={cell.iso}
                  className={`p-2 flex flex-col gap-1.5 ${isToday ? 'bg-[#fefbe6]' : 'bg-white'}`}
                >
                  <div className="text-xs font-semibold text-slate-700 border-b border-slate-100 pb-1">
                    {WEEKDAYS[cell.date.getDay()]} {cell.date.getDate()}
                  </div>
                  {dayEvents.length === 0 ? (
                    <p className="text-[11px] text-slate-400 pt-2">No forecasts</p>
                  ) : (
                    dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className={`w-full text-left p-2 rounded text-[11px] ${eventTone(ev.category)}`}
                      >
                        <div className="font-semibold truncate">{ev.docNo}</div>
                        <div className="truncate">{ev.partyName}</div>
                        <div className="font-mono mt-0.5 text-[10px]">{formatMoney(ev.amount, 'QAR', 0)}</div>
                      </button>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'day' && (
          <div className="p-4 space-y-2 min-h-[240px]">
            {(eventsByDate[toIsoDate(cursorDate)] || []).length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No forecasted invoices or deliveries scheduled for {toIsoDate(cursorDate)}.
              </div>
            ) : (
              (eventsByDate[toIsoDate(cursorDate)] || []).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  className="w-full text-left p-3 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{ev.docNo} · {ev.partyName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{ev.label}</p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatMoney(ev.amount)}
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        {viewMode === 'list' && (
          <div className="divide-y divide-slate-100">
            {monthEvents.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No events recorded for {MONTH_NAMES[cursorDate.getMonth()]} {cursorDate.getFullYear()}.
              </div>
            ) : (
              monthEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-slate-500 w-24 shrink-0">{ev.date}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase text-white shrink-0 ${
                        ev.category === 'overdue'
                          ? 'bg-[#d92626]'
                          : ev.category === 'pending'
                            ? 'bg-[#f59e0b]'
                            : 'bg-[#1ec96c]'
                      }`}
                    >
                      {ev.category}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {ev.docNo} · {ev.partyName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{ev.label}</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    {formatMoney(ev.amount)}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Selected Event Popover Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/40" onClick={() => setSelectedEvent(null)} />
          <div className="relative w-full max-w-md rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div
              className={`px-5 py-3.5 text-white flex items-center justify-between ${
                selectedEvent.category === 'overdue'
                  ? 'bg-[#c92020]'
                  : selectedEvent.category === 'pending'
                    ? 'bg-[#d97706]'
                    : 'bg-[#16a34a]'
              }`}
            >
              <div>
                <p className="text-xs uppercase tracking-wide opacity-90">{selectedEvent.category} Forecast</p>
                <h3 className="text-sm font-semibold">{selectedEvent.docNo}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="p-1 rounded hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Customer / Party</p>
                <p className="font-semibold text-slate-900">{selectedEvent.partyName}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-500">Forecast Date</p>
                  <p className="font-mono text-xs font-medium text-slate-800">{selectedEvent.date}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Estimated Value</p>
                  <p className="font-mono text-xs font-semibold text-slate-900">
                    {formatMoney(selectedEvent.amount)}
                  </p>
                </div>
              </div>
              {selectedEvent.notes && (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  {selectedEvent.notes}
                </div>
              )}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteEvent(selectedEvent.id);
                    setSelectedEvent(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Event
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="px-3.5 py-1.5 rounded-md bg-[#1a3578] text-white text-xs font-medium hover:bg-[#142b62]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Event Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/40" onClick={() => setShowAdd(false)} />
          <form
            onSubmit={handleSubmitAdd}
            className="relative w-full max-w-md rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-[#1a3578] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">Add Forecast Calendar Event</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="p-1 rounded hover:bg-white/15">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Doc #</span>
                  <input
                    required
                    value={newDocNo}
                    onChange={(e) => setNewDocNo(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Date</span>
                  <input
                    required
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-medium text-slate-700">Party / Customer Name</span>
                <input
                  required
                  placeholder="e.g. Baladna Food Industries WLL"
                  value={newParty}
                  onChange={(e) => setNewParty(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Amount (QAR)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700">Category</span>
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as 'confirmed' | 'pending' | 'overdue')}
                    className="w-full h-9 px-2.5 rounded-md border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-medium text-slate-700">Notes</span>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full p-2.5 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </label>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-3.5 py-2 rounded-md border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#1a3578] text-white font-medium hover:bg-[#142b62]"
                >
                  Save Event
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );

  return (
    <>
      {expanded && <div className="fixed inset-0 bg-slate-950/50 z-40" onClick={() => setExpanded(false)} />}
      {cardContent}
    </>
  );
};
