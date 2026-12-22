import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Inbox,
  Keyboard,
  HelpCircle,
  TrendingUp,
  User,
  Menu,
  X,
} from 'lucide-react';
import { CompanyId, CompanyInfo, ModuleRoute } from '../types/erp';

interface TopNavProps {
  activeRoute: ModuleRoute;
  onNavigate: (route: ModuleRoute) => void;
  companies: CompanyInfo[];
  selectedCompany: CompanyInfo;
  onCompanyChange: (id: CompanyId) => void;
  selectedBranch: string;
  onBranchChange: (branch: string) => void;
  openActionsCount: number;
  onOpenActions: () => void;
  onOpenShortcuts: () => void;
  onNotify: (msg: string) => void;
}

interface NavItem {
  id: ModuleRoute;
  label: string;
  subItems?: { label: string; route: ModuleRoute; hint?: string }[];
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  {
    id: 'masters',
    label: 'Masters',
    subItems: [
      { label: 'Customer Directory', route: 'masters', hint: 'Top accounts & balances' },
      { label: 'Supplier Directory', route: 'masters', hint: 'Vendors & credit terms' },
      { label: 'Product Master', route: 'inventory', hint: 'SKUs & pricing' },
    ],
  },
  {
    id: 'cashflow',
    label: 'Accounting & Finance',
    subItems: [
      { label: 'Management Cashflow (3M)', route: 'cashflow', hint: 'Bucket forecast & risk' },
      { label: 'Profit & Loss Overview', route: 'reports', hint: 'Monthly P&L summary' },
      { label: 'Ageing Summary', route: 'home', hint: 'Receivables & payables' },
    ],
  },
  {
    id: 'quotation',
    label: 'Sales',
    subItems: [
      { label: 'Quotation', route: 'quotation', hint: 'Enquiries & quotes' },
      { label: 'Product List', route: 'inventory', hint: 'Catalog & stock rates' },
      { label: 'Sales Reports', route: 'reports', hint: 'Performance breakdown' },
    ],
  },
  {
    id: 'purchase',
    label: 'Purchase',
    subItems: [
      { label: 'Purchase Orders', route: 'purchase', hint: 'Approved & pending POs' },
      { label: 'Supplier Ageing', route: 'home', hint: 'Due buckets' },
    ],
  },
  { id: 'inventory', label: 'Inventory' },
  { id: 'projects', label: 'Project Management' },
  { id: 'reports', label: 'Reports' },
  { id: 'administration', label: 'Administration' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeRoute,
  onNavigate,
  companies,
  selectedCompany,
  onCompanyChange,
  selectedBranch,
  onBranchChange,
  openActionsCount,
  onOpenActions,
  onOpenShortcuts,
  onNotify,
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isCashflow = activeRoute === 'cashflow';

  return (
    <div ref={navRef} className="sticky top-0 z-40 shadow-sm">
      {/* Primary Brand & Context Bar */}
      <header
        className={`h-14 px-4 lg:px-6 flex items-center justify-between gap-4 border-b transition-colors ${
          isCashflow
            ? 'bg-[#0b1224] border-slate-800 text-white'
            : 'bg-[#163273] border-[#102657] text-white'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded-md hover:bg-white/10 text-white"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display font-bold tracking-tight text-[15px] lg:text-base whitespace-nowrap shrink-0 text-left hover:opacity-90 transition-opacity"
          >
            {selectedCompany.name}
          </button>
        </div>

        {/* Right Context Switchers & Actions */}
        <div className="flex items-center gap-2 lg:gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-2">
            <select
              aria-label="Select Company"
              value={selectedCompany.id}
              onChange={(e) => onCompanyChange(e.target.value as CompanyId)}
              className="h-8 rounded-md bg-white text-slate-900 text-xs font-medium px-2.5 pr-7 border border-white/20 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Select Branch"
              value={selectedBranch}
              onChange={(e) => onBranchChange(e.target.value)}
              className="h-8 rounded-md bg-white text-slate-900 text-xs font-medium px-2.5 pr-6 border border-white/20 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
            >
              {selectedCompany.branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('cashflow')}
            className={`hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isCashflow
                ? 'bg-sky-500 text-white hover:bg-sky-400'
                : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Cashflow 3M</span>
          </button>

          <button
            type="button"
            onClick={onOpenActions}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <Inbox className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">My Actions</span>
            {openActionsCount > 0 && (
              <span className="font-mono text-[10px] font-semibold bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded">
                {openActionsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            className="hidden xl:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Short key List</span>
          </button>

          <button
            type="button"
            onClick={() => onNotify('Keyboard shortcuts: Alt+H Home, Alt+Q Quotation, Alt+C Cashflow')}
            className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-md text-white/85 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            aria-label="Help"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setUserMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden md:inline max-w-[170px] truncate">
                {selectedCompany.email}
              </span>
              <ChevronDown className="w-3 h-3 opacity-75" />
            </button>
            {userMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-60 rounded-lg bg-white text-slate-800 shadow-lg border border-slate-200 py-1.5 z-50">
                <div className="px-3.5 py-2 border-b border-slate-100">
                  <p className="text-xs font-semibold text-slate-900">Irfan Bava</p>
                  <p className="text-[11px] text-slate-500 truncate">{selectedCompany.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onNavigate('administration');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50"
                >
                  Workspace Administration
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onOpenShortcuts();
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50"
                >
                  Keyboard Shortcuts
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Module Navigation Strip */}
      <nav
        className={`hidden lg:flex items-center h-11 px-4 lg:px-6 border-b gap-1 transition-colors ${
          isCashflow
            ? 'bg-[#0f172a] border-slate-800 text-slate-300'
            : 'bg-white border-slate-200 text-slate-700'
        }`}
      >
        {NAV_ITEMS.map((item) => {
          const active = activeRoute === item.id;
          const hasSub = Boolean(item.subItems?.length);
          const isOpen = openMenuId === item.id;

          return (
            <div key={item.id} className="relative">
              <button
                type="button"
                onClick={() => {
                  if (hasSub) {
                    setOpenMenuId(isOpen ? null : item.id);
                  } else {
                    onNavigate(item.id);
                    setOpenMenuId(null);
                  }
                }}
                className={`h-9 px-3 rounded-md inline-flex items-center gap-1 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? isCashflow
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'bg-[#1a3578] text-white'
                    : isCashflow
                      ? 'hover:bg-slate-800 hover:text-white'
                      : 'hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <span>{item.label}</span>
                {hasSub && <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />}
              </button>

              {hasSub && isOpen && (
                <div className="absolute left-0 top-10 w-60 rounded-lg bg-white text-slate-800 shadow-lg border border-slate-200 py-1.5 z-50">
                  {item.subItems!.map((sub) => (
                    <button
                      key={sub.label}
                      type="button"
                      onClick={() => {
                        onNavigate(sub.route);
                        setOpenMenuId(null);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-50 transition-colors"
                    >
                      <p className="text-xs font-semibold text-slate-900">{sub.label}</p>
                      {sub.hint && <p className="text-[11px] text-slate-500">{sub.hint}</p>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Mobile Drawer Nav */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 shadow-md px-4 py-3 space-y-2">
          <div className="grid grid-cols-2 gap-2 pb-2 border-b border-slate-100">
            <select
              value={selectedCompany.id}
              onChange={(e) => onCompanyChange(e.target.value as CompanyId)}
              className="h-9 rounded-md border border-slate-300 text-xs px-2"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={selectedBranch}
              onChange={(e) => onBranchChange(e.target.value)}
              className="h-9 rounded-md border border-slate-300 text-xs px-2"
            >
              {selectedCompany.branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileOpen(false);
                }}
                className={`text-left px-3 py-2 rounded-md text-xs font-medium ${
                  activeRoute === item.id
                    ? 'bg-[#1a3578] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
