import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Boxes,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  CreditCard,
  Database,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Globe,
  Home,
  Inbox,
  Keyboard,
  Landmark,
  Layers,
  LayoutGrid,
  LogOut,
  Moon,
  PanelLeft,
  Receipt,
  Repeat,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sun,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { I18N, LANGUAGE_OPTIONS } from '../data/countryData';
import {
  CompanyId,
  CompanyInfo,
  LanguageCode,
  ModuleRoute,
  ThemeMode,
} from '../types/erp';

const NEXILO_LOGO_URL = '/assets/aistudio/image_9674714c.png';
const EVERPRINT_LOGO_URL = '/assets/aistudio/image_f7d3df10.png';

interface NavMenuItem {
  label: string;
  route: ModuleRoute;
  toast?: string;
  icon: React.FC<{ className?: string }>;
  badge?: string;
  activeKey?: string;
}

interface NavMenuSection {
  title: string;
  items: NavMenuItem[];
}

interface MenuNode {
  id: string;
  labelKey: keyof typeof I18N.en;
  shortLabel: string;
  route?: ModuleRoute;
  icon: React.FC<{ className?: string }>;
  sections: NavMenuSection[];
}

interface SidebarNavProps {
  activeRoute: ModuleRoute;
  onNavigate: (route: ModuleRoute) => void;
  companies: CompanyInfo[];
  selectedCompany: CompanyInfo;
  onCompanyChange: (id: CompanyId) => void;
  selectedBranch: string;
  onBranchChange: (branch: string) => void;
  theme: ThemeMode;
  onThemeChange: (t: ThemeMode) => void;
  language: LanguageCode;
  onLanguageChange: (l: LanguageCode) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openActionsCount: number;
  onOpenActions: () => void;
  onOpenShortcuts: () => void;
  onOpenCountryReport: () => void;
  onNotify: (msg: string) => void;
  onSignOut?: () => void;
  userEmail?: string;
}

/** Single-level grouped menu structure — zero nested accordions */
const MENU_TREE: MenuNode[] = [
  {
    id: 'home',
    labelKey: 'home',
    shortLabel: 'Home',
    route: 'home',
    icon: Home,
    sections: [
      {
        title: 'OVERVIEW',
        items: [
          {
            label: 'Executive Dashboard',
            route: 'home',
            icon: LayoutGrid,
            activeKey: 'home',
          },
          {
            label: 'Management Cashflow',
            route: 'cashflow',
            icon: TrendingUp,
            badge: '3M',
            activeKey: 'cashflow',
          },
        ],
      },
      {
        title: 'OPERATIONS',
        items: [
          {
            label: 'Sales Quotation',
            route: 'quotation',
            icon: FileText,
            activeKey: 'quotation',
          },
          {
            label: 'Store Stock & Inventory',
            route: 'inventory',
            icon: Boxes,
            activeKey: 'inventory',
          },
          {
            label: 'Purchase Orders',
            route: 'purchase',
            icon: ShoppingCart,
            activeKey: 'purchase',
          },
          {
            label: 'Project Management',
            route: 'projects',
            icon: Code2,
            activeKey: 'projects',
          },
        ],
      },
      {
        title: 'REPORTS',
        items: [
          {
            label: 'Country-Wise Report',
            route: 'reports',
            icon: Globe,
            toast: '__OPEN_COUNTRY_REPORT__',
          },
        ],
      },
    ],
  },
  {
    id: 'masters',
    labelKey: 'masters',
    shortLabel: 'Masters',
    icon: Database,
    sections: [
      {
        title: 'ORGANIZATION',
        items: [
          { label: 'Branch', route: 'administration', icon: Building2, toast: 'Viewing branch directory in Administration' },
          { label: 'Department', route: 'administration', icon: Layers, toast: 'Opening Department master setup' },
          { label: 'Salesman', route: 'masters', icon: UserCheck, toast: 'Opening Salesman master' },
          { label: 'Customers', route: 'masters', icon: Users, activeKey: 'masters' },
          { label: 'Suppliers', route: 'masters', icon: Building2 },
        ],
      },
      {
        title: 'CONFIGURATION',
        items: [
          { label: 'Product Master', route: 'inventory', icon: Boxes },
          { label: 'Chart of Accounts', route: 'cashflow', icon: BookOpen, toast: 'Opening financial account codes' },
          { label: 'Cost Centers', route: 'reports', icon: Layers, toast: 'Cost center P&L view' },
          { label: 'Bank Accounts', route: 'administration', icon: Landmark, toast: 'Bank accounts master' },
          { label: 'Bank Details', route: 'administration', icon: CreditCard, toast: 'Bank IBAN & SWIFT details' },
          { label: 'Fiscal Quarters', route: 'administration', icon: CalendarDays, toast: 'Fiscal quarter configuration' },
          { label: 'Approval Workflow', route: 'administration', icon: FileCheck2, toast: 'Approval routing rules' },
          { label: 'Document Setup', route: 'administration', icon: FileText, toast: 'Document numbering configuration' },
          { label: 'Security Attachments', route: 'administration', icon: ShieldCheck, toast: 'Security attachment master' },
        ],
      },
    ],
  },
  {
    id: 'accounting',
    labelKey: 'accounting',
    shortLabel: 'Finance',
    icon: Landmark,
    sections: [
      {
        title: 'TREASURY',
        items: [
          { label: 'Management Cashflow', route: 'cashflow', icon: TrendingUp, badge: '3M', activeKey: 'cashflow' },
          { label: 'Bank Reconciliation', route: 'cashflow', icon: ShieldCheck, toast: 'Opening Cashflow & bank reconciliation' },
          { label: 'Cash Bank Receipt', route: 'cashflow', icon: Receipt, toast: 'Cash & Bank receipts synced in Cashflow' },
          { label: 'Cash Bank Payments', route: 'cashflow', icon: CreditCard, toast: 'Cash & Bank payments synced in Cashflow' },
          { label: 'Petty Cash', route: 'cashflow', icon: Wallet, toast: 'Petty cash balance & expenses' },
          { label: 'PDC List', route: 'cashflow', icon: Repeat, toast: 'Viewing PDC Received & PDC Issued' },
        ],
      },
      {
        title: 'LEDGERS & TAX',
        items: [
          { label: 'Day Book', route: 'reports', icon: BookOpen, toast: 'Showing Day Book summary in Reports' },
          { label: 'Journal', route: 'reports', icon: FileText, toast: 'Opening Journal ledger preview' },
          { label: 'Contra Log', route: 'reports', icon: Repeat, toast: 'Viewing Contra transfers log' },
          { label: 'Statement of Accounts', route: 'masters', icon: FileCheck2, toast: 'Open party Statement of Accounts' },
          { label: 'Outstanding Statement', route: 'cashflow', icon: FileSpreadsheet, toast: 'Viewing overdue receivables & payables' },
          { label: 'Payable Voucher', route: 'purchase', icon: CreditCard, toast: 'Supplier payables & credit notes' },
          { label: 'Receivable Voucher', route: 'quotation', icon: Receipt, toast: 'Customer receivables & debit notes' },
          { label: 'GST Workbench', route: 'reports', icon: Truck, toast: 'Country tax & VAT/GST workbench' },
        ],
      },
    ],
  },
  {
    id: 'sales',
    labelKey: 'sales',
    shortLabel: 'Sales',
    icon: TrendingUp,
    sections: [
      {
        title: 'PIPELINE',
        items: [
          { label: 'Quotation', route: 'quotation', icon: FileText, activeKey: 'quotation' },
          { label: 'Sales Order', route: 'quotation', icon: FileCheck2, toast: 'Confirmed quotations appear as Sales Orders' },
          { label: 'Product List', route: 'inventory', icon: Boxes },
        ],
      },
      {
        title: 'ANALYTICS',
        items: [
          { label: 'Sales Reports', route: 'reports', icon: BarChart3 },
        ],
      },
    ],
  },
  {
    id: 'purchase',
    labelKey: 'purchase',
    shortLabel: 'Purchase',
    icon: ShoppingCart,
    sections: [
      {
        title: 'PROCUREMENT',
        items: [
          { label: 'Purchase Orders', route: 'purchase', icon: FileSpreadsheet, activeKey: 'purchase' },
          { label: 'Supplier Ageing', route: 'home', icon: BarChart3 },
        ],
      },
    ],
  },
  {
    id: 'inventory',
    labelKey: 'inventory',
    shortLabel: 'Stock',
    icon: Boxes,
    sections: [
      {
        title: 'WAREHOUSE',
        items: [
          { label: 'Store Stock Dashboard', route: 'home', icon: Layers, toast: 'Inventory dashboard active on Home' },
          { label: 'Inventory & Stock List', route: 'inventory', icon: Boxes, activeKey: 'inventory' },
        ],
      },
    ],
  },
  {
    id: 'projects',
    labelKey: 'projects',
    shortLabel: 'Projects',
    route: 'projects',
    icon: FolderKanban,
    sections: [
      {
        title: 'DELIVERY',
        items: [
          { label: 'Active Projects', route: 'projects', icon: FolderKanban, activeKey: 'projects' },
          { label: 'Cost Centers', route: 'reports', icon: Layers, toast: 'Cost center P&L view' },
        ],
      },
    ],
  },
  {
    id: 'reports',
    labelKey: 'reports',
    shortLabel: 'Reports',
    icon: BarChart3,
    sections: [
      {
        title: 'FINANCIALS',
        items: [
          { label: 'Profit & Loss Statement', route: 'reports', icon: BarChart3, activeKey: 'reports' },
          { label: 'Country-Wise Report', route: 'reports', icon: Globe, toast: '__OPEN_COUNTRY_REPORT__' },
        ],
      },
    ],
  },
  {
    id: 'administration',
    labelKey: 'administration',
    shortLabel: 'Admin',
    route: 'administration',
    icon: Settings,
    sections: [
      {
        title: 'SYSTEM',
        items: [
          { label: 'System Administration', route: 'administration', icon: Settings, activeKey: 'administration' },
          { label: 'Approval Workflow', route: 'administration', icon: FileCheck2, toast: 'Approval routing rules' },
          { label: 'Document Setup', route: 'administration', icon: FileText, toast: 'Document numbering configuration' },
          { label: 'My Actions Queue', route: 'administration', icon: Inbox, toast: '__OPEN_ACTIONS__' },
        ],
      },
    ],
  },
];

function routeToModuleId(route: ModuleRoute): string {
  switch (route) {
    case 'home':
      return 'home';
    case 'cashflow':
      return 'accounting';
    case 'quotation':
      return 'sales';
    case 'purchase':
      return 'purchase';
    case 'inventory':
      return 'inventory';
    case 'masters':
      return 'masters';
    case 'projects':
      return 'projects';
    case 'reports':
      return 'reports';
    case 'administration':
      return 'administration';
    default:
      return 'home';
  }
}

/** Official Nexilo | ERP brand logo mark */
const NexiloLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src={NEXILO_LOGO_URL}
    alt="Nexilo ERP logo"
    referrerPolicy="no-referrer"
    className={`${className} object-contain`}
  />
);

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeRoute,
  onNavigate,
  companies,
  selectedCompany,
  onCompanyChange,
  selectedBranch,
  onBranchChange,
  theme,
  onThemeChange,
  language,
  onLanguageChange,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  openActionsCount,
  onOpenActions,
  onOpenShortcuts,
  onOpenCountryReport,
  onNotify,
  onSignOut,
  userEmail,
}) => {
  const [activeRailId, setActiveRailId] = useState<string>(() => routeToModuleId(activeRoute));
  const [menuSearch, setMenuSearch] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [companyPickerOpen, setCompanyPickerOpen] = useState(false);
  const [everprintLogoError, setEverprintLogoError] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const t = I18N[language];
  const isRtl = language === 'ar';

  useEffect(() => {
    setActiveRailId(routeToModuleId(activeRoute));
  }, [activeRoute]);

  // Ctrl+K / Cmd+K focuses menu search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (collapsed) onToggleCollapse();
        setTimeout(() => searchInputRef.current?.focus(), 40);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [collapsed, onToggleCollapse]);

  const handleItemClick = (item: NavMenuItem) => {
    if (item.toast === '__OPEN_COUNTRY_REPORT__') {
      onOpenCountryReport();
      onCloseMobile();
      return;
    }
    if (item.toast === '__OPEN_ACTIONS__') {
      onOpenActions();
      onCloseMobile();
      return;
    }
    onNavigate(item.route);
    if (item.toast) onNotify(item.toast);
    onCloseMobile();
  };

  const handleRailClick = (node: MenuNode, isMobileDrawer: boolean) => {
    setActiveRailId(node.id);
    setMenuSearch('');
    setCompanyPickerOpen(false);
    setProfileMenuOpen(false);

    if (collapsed && !isMobileDrawer) {
      onToggleCollapse();
    }
    if (node.route) {
      onNavigate(node.route);
    }
  };

  const activeNode = useMemo(
    () => MENU_TREE.find((n) => n.id === activeRailId) || MENU_TREE[0],
    [activeRailId]
  );

  const q = menuSearch.trim().toLowerCase();

  const globalSearchResults = useMemo(() => {
    if (!q) return [];
    const results: Array<{ moduleLabel: string; sectionLabel: string; item: NavMenuItem }> = [];
    for (const node of MENU_TREE) {
      const mLabel = t[node.labelKey];
      for (const sec of node.sections) {
        for (const item of sec.items) {
          if (
            item.label.toLowerCase().includes(q) ||
            sec.title.toLowerCase().includes(q) ||
            mLabel.toLowerCase().includes(q)
          ) {
            results.push({ moduleLabel: mLabel, sectionLabel: sec.title, item });
          }
        }
      }
    }
    return results;
  }, [q, t]);

  const renderCompanyMark = (company: CompanyInfo, sizeClass = 'w-9 h-9') => {
    if (company.id === 'everprint' && !everprintLogoError) {
      return (
        <img
          src={EVERPRINT_LOGO_URL}
          alt="Everprint Advertising"
          referrerPolicy="no-referrer"
          onError={() => setEverprintLogoError(true)}
          className={`${sizeClass} rounded-lg object-cover shrink-0`}
        />
      );
    }
    return (
      <div
        className={`${sizeClass} rounded-lg bg-[#006e70] text-white font-bold text-xs flex items-center justify-center shrink-0`}
      >
        {company.shortCode.slice(0, 2)}
      </div>
    );
  };

  const sidebarInner = (isMobileDrawer = false) => {
    const showPanel = isMobileDrawer || !collapsed;

    return (
      <aside className="h-full flex select-none" aria-label="Nexilo ERP Navigation">
        {/* PRIMARY ICON RAIL — Solid Deep Nexilo Teal */}
        <div
          className={`w-[66px] h-full flex flex-col items-center py-3 px-1.5 shrink-0 relative z-20 bg-[#013d3f] text-white ${
            isRtl ? 'border-l border-[#012d2f]' : 'border-r border-[#012d2f]'
          }`}
        >
          {/* Official Nexilo Logo Badge */}
          <button
            type="button"
            onClick={() => {
              setActiveRailId('home');
              onNavigate('home');
              onCloseMobile();
            }}
            title="Nexilo | ERP — Home"
            className="w-10 h-10 rounded-xl bg-white p-1.5 shadow-sm flex items-center justify-center mb-3 hover:scale-[1.04] transition-transform"
          >
            <NexiloLogo className="w-full h-full" />
          </button>

          {/* Module Rail Items */}
          <nav className="flex-1 w-full overflow-y-auto dark-scroll flex flex-col items-center gap-1">
            {MENU_TREE.map((node) => {
              const Icon = node.icon;
              const isSelected = activeRailId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  title={t[node.labelKey]}
                  onClick={() => handleRailClick(node, isMobileDrawer)}
                  className={`relative w-full py-2 px-0.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-150 ${
                    isSelected
                      ? 'bg-[#9be2d5] text-[#013d3f] font-semibold shadow-sm'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="text-[9.5px] leading-tight truncate max-w-full">
                    {node.shortLabel}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Single Bottom Circular Collapse Chevron */}
          <div className="pt-3 mt-2 flex flex-col items-center gap-2 shrink-0">
            {!showPanel && (
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                title="Irfan Bava — Account Menu"
                className="w-8 h-8 rounded-full bg-[#025558] border border-white/25 text-white text-[10px] font-bold flex items-center justify-center hover:ring-2 hover:ring-[#9be2d5]/60 transition-all"
              >
                IB
              </button>
            )}

            {!isMobileDrawer && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title={collapsed ? 'Expand menu panel' : 'Collapse menu panel'}
                aria-label={collapsed ? 'Expand sidebar panel' : 'Collapse sidebar panel'}
                className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-white/85 hover:text-white hover:bg-white/12 transition-colors"
              >
                {collapsed ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Profile popover when rail is collapsed */}
          {!showPanel && profileMenuOpen && (
            <div
              className={`fixed bottom-4 ${
                isRtl ? 'right-[74px]' : 'left-[74px]'
              } w-56 rounded-xl bg-white dark:bg-[#0d1f23] text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-[#1c4b50] py-1.5 z-50`}
            >
              <div className="px-3.5 py-2 border-b border-slate-100 dark:border-[#183d42]">
                <p className="text-xs font-semibold">Irfan Bava</p>
                <p className="text-[10.5px] text-slate-500 dark:text-teal-200/65 truncate">
                  {userEmail || selectedCompany.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  onOpenActions();
                }}
                className="w-full px-3.5 py-2 text-xs hover:bg-slate-50 dark:hover:bg-[#133338] flex items-center justify-between"
              >
                <span className="inline-flex items-center gap-2">
                  <Inbox className="w-3.5 h-3.5 text-[#006e70] dark:text-teal-300" />
                  My Actions
                </span>
                {openActionsCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">
                    {openActionsCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  onOpenShortcuts();
                }}
                className="w-full px-3.5 py-2 text-xs hover:bg-slate-50 dark:hover:bg-[#133338] flex items-center gap-2"
              >
                <Keyboard className="w-3.5 h-3.5 text-[#006e70] dark:text-teal-300" />
                <span>Short key List</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  onNavigate('administration');
                }}
                className="w-full px-3.5 py-2 text-xs hover:bg-slate-50 dark:hover:bg-[#133338] flex items-center gap-2"
              >
                <Settings className="w-3.5 h-3.5 text-[#006e70] dark:text-teal-300" />
                <span>Administration</span>
              </button>
              {onSignOut && (
                <>
                  <div className="my-1 border-t border-slate-100 dark:border-[#183d42]" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full px-3.5 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* WHITE SINGLE-LEVEL MENU PANEL */}
        {showPanel && (
          <div
            className={`w-[238px] h-full flex flex-col bg-white dark:bg-[#0b191c] ${
              isRtl
                ? 'border-l border-slate-200/90 dark:border-[#183e43]'
                : 'border-r border-slate-200/90 dark:border-[#183e43]'
            }`}
          >
            {/* Brand Header Row — aligned with top bar h-14 */}
            <div className="h-14 px-3.5 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveRailId('home');
                  onNavigate('home');
                  onCloseMobile();
                }}
                className="flex items-center gap-2 hover:opacity-85 transition-opacity min-w-0"
                title="Nexilo | ERP"
              >
                <NexiloLogo className="w-6 h-6 shrink-0" />
                <span className="text-[14px] font-extrabold tracking-tight text-[#062433] dark:text-white whitespace-nowrap">
                  NEXILO
                  <span className="mx-1 font-light text-slate-300 dark:text-slate-600">|</span>
                  <span className="text-[#006e70] dark:text-teal-400">ERP</span>
                </span>
              </button>

              {isMobileDrawer ? (
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                  aria-label="Close sidebar"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-teal-200 hover:bg-slate-50 dark:hover:bg-[#14373c] transition-colors"
                  title="Collapse panel"
                  aria-label="Collapse panel"
                >
                  <PanelLeft className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Company Selector + Search */}
            <div className="px-3.5 space-y-2.5 shrink-0">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCompanyPickerOpen((v) => !v)}
                  className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-slate-50/75 dark:bg-[#0f292e] border border-slate-200/90 dark:border-[#1c4b50] hover:border-[#006e70]/50 transition-colors text-left"
                >
                  {renderCompanyMark(selectedCompany, 'w-8 h-8')}
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-semibold text-slate-900 dark:text-white truncate leading-tight">
                      {selectedCompany.id === 'everprint'
                        ? 'Everprint Advertising'
                        : selectedCompany.name}
                    </p>
                    <p className="text-[10.5px] font-medium text-[#006e70] dark:text-teal-300 truncate mt-0.5">
                      {selectedBranch}
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-500 dark:text-teal-300 shrink-0 transition-transform ${
                      companyPickerOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {companyPickerOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+6px)] rounded-xl bg-white dark:bg-[#0f262a] border border-slate-200 dark:border-[#1f4f55] shadow-xl p-2 space-y-2 z-40">
                    <div>
                      <p className="px-2 pb-1 text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                        Company
                      </p>
                      <div className="space-y-1">
                        {companies.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              onCompanyChange(c.id);
                              setCompanyPickerOpen(false);
                            }}
                            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] transition-colors text-left ${
                              selectedCompany.id === c.id
                                ? 'bg-[#e6f5f3] dark:bg-[#006e70]/25 text-[#00585c] dark:text-teal-200 font-semibold'
                                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#173a40]'
                            }`}
                          >
                            {renderCompanyMark(c, 'w-6 h-6')}
                            <span className="truncate flex-1">{c.name}</span>
                            {selectedCompany.id === c.id && (
                              <Check className="w-3.5 h-3.5 text-[#006e70] shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-slate-100 dark:border-[#1c444a] pt-2">
                      <p className="px-2 pb-1 text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                        Branch
                      </p>
                      <div className="flex flex-wrap gap-1 px-1">
                        {selectedCompany.branches.map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => {
                              onBranchChange(b);
                              setCompanyPickerOpen(false);
                            }}
                            className={`px-2 py-1 rounded-md text-[10.5px] font-medium transition-colors ${
                              selectedBranch === b
                                ? 'bg-[#006e70] text-white'
                                : 'bg-slate-100 dark:bg-[#173a40] text-slate-700 dark:text-teal-100 hover:bg-[#e6f5f3]'
                            }`}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Search Menu Input with Ctrl K hint */}
              <div className="flex items-center gap-2 h-9 px-2.5 rounded-lg bg-slate-50/75 dark:bg-[#0f262a] border border-slate-200/90 dark:border-[#1b464c] focus-within:border-[#006e70] focus-within:ring-2 focus-within:ring-[#006e70]/15">
                <Search className="w-3.5 h-3.5 text-slate-400 dark:text-teal-300/70 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder={t.searchMenu}
                  className="w-full bg-transparent text-[11.5px] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none min-w-0"
                />
                {q ? (
                  <button
                    type="button"
                    onClick={() => setMenuSearch('')}
                    className="text-slate-400 hover:text-[#006e70]"
                    aria-label="Clear menu search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <kbd className="text-[9.5px] font-semibold text-slate-400 dark:text-teal-200/60 bg-white dark:bg-[#14353a] border border-slate-200 dark:border-[#1f4c52] rounded px-1.5 py-0.5 whitespace-nowrap shrink-0">
                    Ctrl K
                  </kbd>
                )}
              </div>
            </div>

            {/* Single-Level Grouped Navigation Links */}
            <div className="flex-1 overflow-y-auto px-3.5 pt-4 pb-3 space-y-4">
              {q ? (
                <div className="space-y-1">
                  <p className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Matches ({globalSearchResults.length})
                  </p>
                  {globalSearchResults.length === 0 ? (
                    <p className="px-2 py-6 text-xs text-slate-400 text-center">
                      No matching menus found.
                    </p>
                  ) : (
                    globalSearchResults.map((res, idx) => {
                      const ResIcon = res.item.icon;
                      return (
                        <button
                          key={`${res.moduleLabel}-${res.item.label}-${idx}`}
                          type="button"
                          onClick={() => handleItemClick(res.item)}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-[#13353a] transition-colors"
                        >
                          <ResIcon className="w-4 h-4 text-[#006e70] dark:text-teal-300 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-medium text-slate-800 dark:text-white truncate">
                              {res.item.label}
                            </p>
                            <p className="text-[9.5px] text-slate-400 truncate">
                              {res.moduleLabel} · {res.sectionLabel}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              ) : (
                <>
                  <h2 className="px-1 text-[16px] font-bold text-[#071e2b] dark:text-white tracking-tight leading-none">
                    {t[activeNode.labelKey]}
                  </h2>

                  {activeNode.sections.map((section) => (
                    <div key={section.title} className="space-y-1">
                      <p className="px-1 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-400 dark:text-teal-200/55">
                        {section.title}
                      </p>
                      <div className="space-y-0.5">
                        {section.items.map((item) => {
                          const ItemIcon = item.icon;
                          const isActive =
                            !!item.activeKey &&
                            item.activeKey === activeRoute &&
                            item.toast !== '__OPEN_COUNTRY_REPORT__' &&
                            item.toast !== '__OPEN_ACTIONS__';
                          return (
                            <button
                              key={item.label}
                              type="button"
                              onClick={() => handleItemClick(item)}
                              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[12px] transition-colors text-left ${
                                isActive
                                  ? 'bg-[#006e70] text-white font-semibold shadow-xs'
                                  : 'text-[#1c2f3b] dark:text-teal-50/85 hover:bg-slate-100 dark:hover:bg-[#14373c] font-medium'
                              }`}
                            >
                              <ItemIcon
                                className={`w-4 h-4 shrink-0 ${
                                  isActive
                                    ? 'text-white'
                                    : 'text-[#006e70]/85 dark:text-teal-300/80'
                                }`}
                              />
                              <span className="truncate flex-1">{item.label}</span>
                              {item.badge && (
                                <span
                                  className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md ${
                                    isActive
                                      ? 'bg-white/20 text-white'
                                      : 'bg-[#d7f3ef] dark:bg-[#006e70]/35 text-[#005f62] dark:text-teal-200'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>

            {/* Clean Bottom Preferences & User Card */}
            <div className="px-3.5 pt-2.5 pb-3 border-t border-slate-100 dark:border-[#173a3f] space-y-2.5 shrink-0">
              {/* Appearance */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-500 dark:text-teal-200/65">
                  Appearance
                </span>
                <div className="flex items-center bg-slate-100 dark:bg-[#122e33] rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => onThemeChange('light')}
                    className={`px-2 py-1 rounded-md text-[10.5px] font-medium inline-flex items-center gap-1 transition-colors ${
                      theme === 'light'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 dark:text-teal-200/65 hover:text-slate-800'
                    }`}
                  >
                    <Sun className={`w-3 h-3 ${theme === 'light' ? 'text-[#006e70]' : ''}`} />
                    <span>{t.light}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onThemeChange('dark')}
                    className={`px-2 py-1 rounded-md text-[10.5px] font-medium inline-flex items-center gap-1 transition-colors ${
                      theme === 'dark'
                        ? 'bg-[#013d3f] text-white shadow-xs'
                        : 'text-slate-500 dark:text-teal-200/65 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <Moon className="w-3 h-3" />
                    <span>{t.dark}</span>
                  </button>
                </div>
              </div>

              {/* Language */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-500 dark:text-teal-200/65">
                  {t.languageLabel}
                </span>
                <div className="flex items-center bg-slate-100 dark:bg-[#122e33] rounded-lg p-0.5">
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => onLanguageChange(opt.code)}
                      className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-semibold transition-colors ${
                        language === opt.code
                          ? 'bg-[#006e70] text-white shadow-xs'
                          : 'text-slate-500 dark:text-teal-200/65 hover:text-slate-800 dark:hover:text-white'
                      }`}
                      title={opt.label}
                    >
                      {opt.short}
                    </button>
                  ))}
                </div>
              </div>

              {/* User Profile Card */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-white dark:bg-[#0f262a] border border-slate-200/90 dark:border-[#1c4b50] hover:border-[#006e70]/50 transition-colors text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-[#023f42] text-white text-[10.5px] font-bold flex items-center justify-center shrink-0">
                    IB
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold text-slate-900 dark:text-white truncate">
                      Irfan Bava
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-500 dark:text-teal-300 shrink-0 transition-transform ${
                      profileMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileMenuOpen && (
                  <div
                    className={`absolute bottom-[calc(100%+8px)] ${
                      isRtl ? 'right-0' : 'left-0'
                    } w-full rounded-xl bg-white dark:bg-[#0f262a] text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-[#1f4f55] py-1.5 z-50`}
                  >
                    <div className="px-3.5 py-2 border-b border-slate-100 dark:border-[#1b4348]">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        Irfan Bava
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-teal-200/70 truncate">
                        {userEmail || selectedCompany.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenActions();
                      }}
                      className="w-full px-3.5 py-2 text-xs hover:bg-slate-50 dark:hover:bg-[#173a40] flex items-center justify-between"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Inbox className="w-3.5 h-3.5 text-[#006e70] dark:text-teal-300" />
                        My Actions
                      </span>
                      {openActionsCount > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">
                          {openActionsCount}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenShortcuts();
                      }}
                      className="w-full px-3.5 py-2 text-xs hover:bg-slate-50 dark:hover:bg-[#173a40] flex items-center gap-2"
                    >
                      <Keyboard className="w-3.5 h-3.5 text-[#006e70] dark:text-teal-300" />
                      <span>Short key List</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onNavigate('administration');
                      }}
                      className="w-full px-3.5 py-2 text-xs hover:bg-slate-50 dark:hover:bg-[#173a40] flex items-center gap-2"
                    >
                      <Settings className="w-3.5 h-3.5 text-[#006e70] dark:text-teal-300" />
                      <span>Administration</span>
                    </button>
                    {onSignOut && (
                      <>
                        <div className="my-1 border-t border-slate-100 dark:border-[#1b4348]" />
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onSignOut();
                          }}
                          className="w-full px-3.5 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 font-medium"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </aside>
    );
  };

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0 z-30">
        {sidebarInner(false)}
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#042427]/60 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative h-full z-10 max-w-[94vw] overflow-hidden shadow-2xl">
            {sidebarInner(true)}
          </div>
        </div>
      )}
    </>
  );
};
