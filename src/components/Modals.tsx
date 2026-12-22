import React from 'react';
import { X, CheckCircle2, ArrowRight, Keyboard } from 'lucide-react';
import { ActionItem, ModuleRoute } from '../types/erp';

interface ActionsDrawerProps {
  open: boolean;
  onClose: () => void;
  actions: ActionItem[];
  onToggleResolve: (id: string) => void;
  onJump: (route: ModuleRoute) => void;
}

export const ActionsDrawer: React.FC<ActionsDrawerProps> = ({
  open,
  onClose,
  actions,
  onToggleResolve,
  onJump,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-[#163273] text-white">
          <div>
            <h2 className="text-base font-semibold">My Actions</h2>
            <p className="text-xs text-white/75">
              {actions.filter((a) => !a.resolved).length} open items across modules
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-white/15"
            aria-label="Close actions drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {actions.map((item) => (
            <div
              key={item.id}
              className={`p-4 flex items-start gap-3 transition-colors ${
                item.resolved ? 'bg-slate-50 opacity-65' : 'hover:bg-slate-50'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleResolve(item.id)}
                className={`mt-0.5 shrink-0 rounded-full transition-colors ${
                  item.resolved ? 'text-emerald-600' : 'text-slate-300 hover:text-emerald-500'
                }`}
                aria-label="Toggle action resolved"
              >
                <CheckCircle2 className="w-5 h-5" />
              </button>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium text-slate-900 ${
                    item.resolved ? 'line-through' : ''
                  }`}
                >
                  {item.title}
                </p>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <span
                    className={
                      item.priority === 'High'
                        ? 'text-red-600 font-medium'
                        : item.priority === 'Medium'
                          ? 'text-amber-600 font-medium'
                          : 'text-slate-600'
                    }
                  >
                    {item.priority}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.dueLabel}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onJump(item.module);
                  onClose();
                }}
                className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-[#1a3578] hover:underline"
              >
                Open
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: 'Alt + H', action: 'Go to Home Dashboard' },
  { keys: 'Alt + Q', action: 'Go to Sales Quotation' },
  { keys: 'Alt + C', action: 'Go to Management Cashflow (3M)' },
  { keys: 'Alt + I', action: 'Go to Inventory' },
  { keys: 'Alt + P', action: 'Go to Purchase Orders' },
  { keys: 'Alt + R', action: 'Go to Reports & P&L' },
  { keys: 'Esc', action: 'Close open modal or drawer' },
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#163273] text-white">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4" />
            <h2 className="text-sm font-semibold">Short key List</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-white/15">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 divide-y divide-slate-100">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="py-2.5 flex items-center justify-between text-xs">
              <span className="text-slate-700">{s.action}</span>
              <kbd className="font-mono font-semibold text-slate-900 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
