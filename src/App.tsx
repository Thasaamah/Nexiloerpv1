import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, Bot, Home, Maximize2, Menu, Minimize2, Sparkles, X } from 'lucide-react';
import {
  COMPANIES,
  CUSTOMER_AGEING_DATA,
  INITIAL_ACTIONS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CASHFLOW_ITEMS,
  INITIAL_PRODUCTS,
  INITIAL_QUOTATIONS,
  PROFIT_LOSS_DATA,
} from './data/mockData';
import { COUNTRIES, I18N, LANGUAGE_OPTIONS } from './data/countryData';
import {
  ActionItem,
  CalendarEvent,
  CashflowLineItem,
  CompanyId,
  CountryCode,
  LanguageCode,
  ModuleRoute,
  ProductItem,
  QuotationRow,
  ThemeMode,
} from './types/erp';
import { SidebarNav } from './components/SidebarNav';
import { HomeDashboard } from './components/HomeDashboard';
import { QuotationView } from './components/QuotationView';
import { CashflowDashboard } from './components/CashflowDashboard';
import {
  AdministrationView,
  InventoryView,
  MastersView,
  ProjectsView,
  PurchaseView,
  ReportsView,
} from './components/ModulesViews';
import { ActionsDrawer, ShortcutsModal } from './components/Modals';
import { CountryReportModal } from './components/CountryReportModal';
import { LoginPage, LoginResult } from './components/LoginPage';
import { AiChatDrawer, AiInsightsPanel, ErpAiContext } from './components/AiAssistant';

const STORAGE_KEY = 'everprint_erp_state_v1';
const AUTH_STORAGE_KEY = 'nexilo_erp_auth_v1';

interface AuthSession {
  email: string;
  authMethod: 'password' | 'entra_id';
}

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function loadAuthSession(): AuthSession | null {
  try {
    const fromSession = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (fromSession) {
      const parsed = JSON.parse(fromSession) as Partial<AuthSession>;
      if (parsed.email) {
        return {
          email: parsed.email,
          authMethod: parsed.authMethod === 'entra_id' ? 'entra_id' : 'password',
        };
      }
    }
    const fromLocal = localStorage.getItem(AUTH_STORAGE_KEY);
    if (fromLocal) {
      const parsed = JSON.parse(fromLocal) as Partial<AuthSession>;
      if (parsed.email) {
        return {
          email: parsed.email,
          authMethod: parsed.authMethod === 'entra_id' ? 'entra_id' : 'password',
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<ModuleRoute>('home');
  const [companyId, setCompanyId] = useState<CompanyId>('everprint');
  const [selectedBranch, setSelectedBranch] = useState<string>('D-RING');
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(() =>
    loadStored('country', 'ALL')
  );
  const [theme, setTheme] = useState<ThemeMode>(() => loadStored('theme', 'light'));
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const stored = loadStored<string>('language', 'en');
    return stored === 'ar' ? 'ar' : 'en';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [quotations, setQuotations] = useState<QuotationRow[]>(() =>
    loadStored('quotations', INITIAL_QUOTATIONS)
  );
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(() =>
    loadStored('calendar', INITIAL_CALENDAR_EVENTS)
  );
  const [cashflowItems, setCashflowItems] = useState<CashflowLineItem[]>(() =>
    loadStored('cashflow', INITIAL_CASHFLOW_ITEMS)
  );
  const [products, setProducts] = useState<ProductItem[]>(() =>
    loadStored('products', INITIAL_PRODUCTS)
  );
  const [actions, setActions] = useState<ActionItem[]>(() =>
    loadStored('actions', INITIAL_ACTIONS)
  );

  const [authSession, setAuthSession] = useState<AuthSession | null>(() =>
    loadAuthSession()
  );
  const [actionsOpen, setActionsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [countryReportOpen, setCountryReportOpen] = useState(false);
  const [aiInsightsOpen, setAiInsightsOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);
  const [windowMaximized, setWindowMaximized] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync dark class & RTL direction on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(`${STORAGE_KEY}_theme`, JSON.stringify(theme));
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const opt = LANGUAGE_OPTIONS.find((l) => l.code === language);
    document.documentElement.dir = opt?.dir || 'ltr';
    document.documentElement.lang = language;
    try {
      localStorage.setItem(`${STORAGE_KEY}_language`, JSON.stringify(language));
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_country`, JSON.stringify(selectedCountry));
    } catch {
      // ignore
    }
  }, [selectedCountry]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_quotations`, JSON.stringify(quotations));
    } catch {
      // ignore
    }
  }, [quotations]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_calendar`, JSON.stringify(calendarEvents));
    } catch {
      // ignore
    }
  }, [calendarEvents]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_cashflow`, JSON.stringify(cashflowItems));
    } catch {
      // ignore
    }
  }, [cashflowItems]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_products`, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_actions`, JSON.stringify(actions));
    } catch {
      // ignore
    }
  }, [actions]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (aiChatOpen) {
          setAiChatOpen(false);
        } else if (actionsOpen) {
          setActionsOpen(false);
        } else if (shortcutsOpen) {
          setShortcutsOpen(false);
        } else if (countryReportOpen) {
          setCountryReportOpen(false);
        } else if (mobileSidebarOpen) {
          setMobileSidebarOpen(false);
        } else if (activeRoute !== 'home') {
          setActiveRoute('home');
          setWindowMaximized(false);
        }
        return;
      }
      if (!e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'h') setActiveRoute('home');
      else if (k === 'q') setActiveRoute('quotation');
      else if (k === 'c') setActiveRoute('cashflow');
      else if (k === 'i') setActiveRoute('inventory');
      else if (k === 'p') setActiveRoute('purchase');
      else if (k === 'r') setActiveRoute('reports');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeRoute, aiChatOpen, actionsOpen, shortcutsOpen, countryReportOpen, mobileSidebarOpen]);

  useEffect(() => {
    if (activeRoute !== 'home') {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [activeRoute]);

  const selectedCompany = useMemo(
    () => COMPANIES.find((c) => c.id === companyId) || COMPANIES[0],
    [companyId]
  );

  const handleCompanyChange = (id: CompanyId) => {
    setCompanyId(id);
    const next = COMPANIES.find((c) => c.id === id);
    if (next && !next.branches.includes(selectedBranch)) {
      setSelectedBranch(next.branches[0]);
    }
  };

  const inventoryCounts = useMemo(() => {
    const initialLow = INITIAL_PRODUCTS.filter((p) => p.status === 'Low Stock').length;
    const initialNormal = INITIAL_PRODUCTS.filter((p) => p.status === 'Normal').length;
    const initialHigh = INITIAL_PRODUCTS.filter((p) => p.status === 'High Stock').length;

    const currLow = products.filter((p) => p.status === 'Low Stock').length;
    const currNormal = products.filter((p) => p.status === 'Normal').length;
    const currHigh = products.filter((p) => p.status === 'High Stock').length;

    return {
      low: Math.max(0, 13 + (currLow - initialLow)),
      normal: Math.max(0, 1 + (currNormal - initialNormal)),
      high: Math.max(0, 66 + (currHigh - initialHigh)),
    };
  }, [products]);

  const handleSaveQuotation = (row: QuotationRow) => {
    setQuotations((prev) => {
      const idx = prev.findIndex((r) => r.id === row.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = row;
        return next;
      }
      return [row, ...prev];
    });
  };

  const handleDeleteQuotation = (id: string) => {
    setQuotations((prev) => prev.filter((r) => r.id !== id));
  };

  const handleBulkConfirm = (ids: string[]) => {
    const setIds = new Set(ids);
    setQuotations((prev) =>
      prev.map((r) => (setIds.has(r.id) ? { ...r, status: 'CONFIRMED' } : r))
    );
  };

  const handleAddCalendarEvent = (ev: Omit<CalendarEvent, 'id'>) => {
    setCalendarEvents((prev) => [...prev, { ...ev, id: `ce-${Date.now()}` }]);
    notify(`Scheduled forecast ${ev.docNo} on ${ev.date}.`);
  };

  const handleDeleteCalendarEvent = (id: string) => {
    setCalendarEvents((prev) => prev.filter((e) => e.id !== id));
    notify('Removed calendar forecast event.');
  };

  const handleToggleCashflowItem = (id: string) => {
    setCashflowItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, included: !i.included } : i))
    );
  };

  const handleToggleAllVisibleCashflow = (ids: string[], included: boolean) => {
    const setIds = new Set(ids);
    setCashflowItems((prev) =>
      prev.map((i) => (setIds.has(i.id) ? { ...i, included } : i))
    );
  };

  const handleAddCashflowItem = (item: Omit<CashflowLineItem, 'id'>) => {
    setCashflowItems((prev) => [{ ...item, id: `cf-${Date.now()}` }, ...prev]);
  };

  const handleAdjustStock = (sku: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.sku !== sku) return p;
        const stockQty = Math.max(0, p.stockQty + delta);
        const status: ProductItem['status'] =
          stockQty < p.reorderLevel
            ? 'Low Stock'
            : stockQty <= p.reorderLevel * 1.5
              ? 'Normal'
              : 'High Stock';
        return { ...p, stockQty, status };
      })
    );
  };

  const handleResetWorkspace = () => {
    setQuotations(INITIAL_QUOTATIONS);
    setCalendarEvents(INITIAL_CALENDAR_EVENTS);
    setCashflowItems(INITIAL_CASHFLOW_ITEMS);
    setProducts(INITIAL_PRODUCTS);
    setActions(INITIAL_ACTIONS);
    setSelectedCountry('ALL');
    notify('Workspace restored to initial dataset.');
  };

  const handleLogin = useCallback(
    (result: LoginResult) => {
      const session: AuthSession = {
        email: result.email,
        authMethod: result.authMethod,
      };
      setCompanyId(result.companyId);
      setSelectedBranch(result.branch);
      setActiveRoute('home');
      setAuthSession(session);
      try {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
        localStorage.removeItem(AUTH_STORAGE_KEY);
        const store = result.rememberMe ? localStorage : sessionStorage;
        store.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      } catch {
        // ignore storage errors
      }
      notify(
        result.authMethod === 'entra_id'
          ? `Signed in via Microsoft Entra ID as ${result.email}.`
          : `Welcome back, ${result.email}.`
      );
    },
    [notify]
  );

  const handleSignOut = useCallback(() => {
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setActionsOpen(false);
    setShortcutsOpen(false);
    setCountryReportOpen(false);
    setMobileSidebarOpen(false);
    setAiInsightsOpen(false);
    setAiChatOpen(false);
    setPendingAiPrompt(null);
    setAuthSession(null);
  }, []);

  const openActionsCount = actions.filter((a) => !a.resolved).length;
  const activeCountryProfile =
    COUNTRIES.find((c) => c.code === selectedCountry) || COUNTRIES[0];
  const t = I18N[language];

  const erpAiContext = useMemo<ErpAiContext>(() => {
    const companyQuotations = quotations.filter(
      (q) => q.companyId === selectedCompany.id
    );
    const confirmedOrdersCount = companyQuotations.filter(
      (q) => q.status === 'CONFIRMED'
    ).length;
    const revenueSum = PROFIT_LOSS_DATA.reduce((a, b) => a + b.revenue, 0);
    const grossProfitSum = PROFIT_LOSS_DATA.reduce((a, b) => a + b.grossProfit, 0);
    const invoicedTotalQar = companyQuotations
      .filter((q) => q.status === 'CONFIRMED')
      .reduce((a, b) => a + b.grandTotal, 0);
    const grossProfitPct =
      revenueSum > 0 ? Number(((grossProfitSum / revenueSum) * 100).toFixed(1)) : 0;
    const receivablesTotalQar = CUSTOMER_AGEING_DATA.reduce(
      (a, b) => a + b.amount,
      0
    );
    const inventoryValueQar = products.reduce(
      (a, p) => a + p.stockQty * p.unitCost,
      0
    );

    const activeCf = cashflowItems.filter(
      (i) => i.included && i.companyId === selectedCompany.id
    );
    const openingCash =
      selectedCompany.id === 'everprint'
        ? 1081551.32
        : selectedCompany.defaultOpeningCash;

    const bucketDelta = (bucket: 'M1' | 'M2' | 'M3') =>
      activeCf
        .filter((i) => i.bucket === bucket)
        .reduce((acc, i) => acc + (i.type === 'Inflow' ? i.amount : -i.amount), 0);

    const totalIn3M = activeCf
      .filter((i) => i.type === 'Inflow')
      .reduce((a, b) => a + b.amount, 0);
    const totalOut3M = activeCf
      .filter((i) => i.type === 'Outflow')
      .reduce((a, b) => a + b.amount, 0);
    const net3M = totalIn3M - totalOut3M;
    const m1Closing = openingCash + bucketDelta('M1');
    const m2Closing = m1Closing + bucketDelta('M2');
    const m3Closing = m2Closing + bucketDelta('M3');
    const highRiskCount = activeCf.filter(
      (i) => i.risk === 'HIGH' || i.risk === 'CRITICAL'
    ).length;
    const overdue30Amt = activeCf
      .filter((i) => i.type === 'Inflow' && i.invAge > 30)
      .reduce((a, b) => a + b.amount, 0);

    return {
      company: selectedCompany.name,
      branch: selectedBranch,
      country: activeCountryProfile.name,
      currency: activeCountryProfile.currency,
      taxLabel: activeCountryProfile.taxLabel,
      quotationsCount: companyQuotations.length,
      confirmedOrdersCount,
      invoicedTotalQar,
      grossProfitPct,
      receivablesTotalQar,
      inventoryValueQar,
      lowStockCount: inventoryCounts.low,
      cashflow: {
        openingCash,
        totalIn3M,
        totalOut3M,
        net3M,
        m1Closing,
        m2Closing,
        m3Closing,
        highRiskCount,
        overdue30Amt,
      },
    };
  }, [
    quotations,
    products,
    cashflowItems,
    selectedCompany,
    selectedBranch,
    activeCountryProfile,
    inventoryCounts.low,
  ]);

  const routeTitle: Record<ModuleRoute, string> = {
    home: t.dashboardTitle,
    cashflow: 'Management Cashflow (3M)',
    quotation: 'Sales Quotation',
    inventory: 'Inventory & Stock',
    purchase: 'Purchase Orders',
    masters: 'Master Directories',
    projects: 'Project Management',
    reports: 'Reports & P&L',
    administration: 'Administration',
  };

  if (!authSession) {
    return (
      <LoginPage
        companies={COMPANIES}
        defaultCompanyId={companyId}
        defaultBranch={selectedBranch}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f4f8f8] dark:bg-[#090f1d] text-slate-900 dark:text-slate-100">
      {/* Left Sidebar Navigation */}
      <SidebarNav
        activeRoute={activeRoute}
        onNavigate={(route) => {
          setActiveRoute(route);
          if (route === 'home') {
            setWindowMaximized(false);
          }
        }}
        companies={COMPANIES}
        selectedCompany={selectedCompany}
        onCompanyChange={handleCompanyChange}
        selectedBranch={selectedBranch}
        onBranchChange={setSelectedBranch}
        theme={theme}
        onThemeChange={setTheme}
        language={language}
        onLanguageChange={setLanguage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        openActionsCount={openActionsCount}
        onOpenActions={() => setActionsOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenCountryReport={() => setCountryReportOpen(true)}
        onNotify={notify}
        onSignOut={handleSignOut}
        userEmail={authSession.email}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Breadcrumb Top Bar */}
        <header className="sticky top-0 z-20 h-14 px-4 lg:px-7 flex items-center justify-between gap-4 border-b transition-colors bg-white dark:bg-[#0b191c] border-slate-200/80 dark:border-[#183b40] text-slate-900 dark:text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-[#006e70] dark:text-teal-300 hover:bg-[#e8f5f5] dark:hover:bg-[#14373c]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav className="flex items-center gap-2 text-[13px] min-w-0" aria-label="Breadcrumb">
              <button
                type="button"
                onClick={() => setActiveRoute('home')}
                className="inline-flex items-center gap-1.5 text-slate-500 dark:text-teal-200/70 hover:text-[#006e70] dark:hover:text-teal-300 transition-colors shrink-0"
              >
                <Home className="w-4 h-4" />
                <span>{t.home}</span>
              </button>
              <span className="text-slate-300 dark:text-slate-600">/</span>
              <span className="font-semibold text-[#071e2b] dark:text-white truncate">
                {activeRoute === 'home' ? 'Executive Dashboard' : routeTitle[activeRoute]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setAiInsightsOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                aiInsightsOpen
                  ? 'bg-[#013d3f] border-[#013d3f] text-white'
                  : 'border-[#b9e1dc] dark:border-[#1c484e] bg-[#e9f7f5] dark:bg-[#112c31] text-[#005e61] dark:text-teal-200 hover:bg-[#daf0ed] dark:hover:bg-[#173a40]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Insights</span>
            </button>

            <button
              type="button"
              onClick={() => setAiChatOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#006e70] hover:bg-[#00595b] text-white text-xs font-semibold transition-colors whitespace-nowrap shadow-xs"
            >
              <Bot className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Chat</span>
            </button>

            <button
              type="button"
              onClick={() => setActionsOpen(true)}
              className="relative w-9 h-9 rounded-lg inline-flex items-center justify-center border transition-colors border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f262a] text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              aria-label="Notifications and actions"
            >
              <Bell className="w-4 h-4" />
              {openActionsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded bg-amber-400 text-slate-950 text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                  {openActionsCount}
                </span>
              )}
            </button>
          </div>
        </header>

        <main
          className={`flex-1 min-w-0 transition-all duration-200 ${
            activeRoute !== 'home' ? 'blur-[3px] select-none pointer-events-none' : ''
          }`}
        >
          {aiInsightsOpen && (
            <div className="px-4 lg:px-6 pt-5 max-w-[1680px] mx-auto">
              <AiInsightsPanel
                open={aiInsightsOpen}
                onClose={() => setAiInsightsOpen(false)}
                context={erpAiContext}
                onAskAboutInsight={(question) => {
                  setPendingAiPrompt(question);
                  setAiChatOpen(true);
                }}
              />
            </div>
          )}

          <HomeDashboard
            companies={COMPANIES}
            selectedCompany={selectedCompany}
            onCompanyChange={handleCompanyChange}
            selectedBranch={selectedBranch}
            onBranchChange={setSelectedBranch}
            quotations={quotations}
            calendarEvents={calendarEvents}
            products={products}
            cashflowItems={cashflowItems}
            onAddCalendarEvent={handleAddCalendarEvent}
            onDeleteCalendarEvent={handleDeleteCalendarEvent}
            inventoryCounts={inventoryCounts}
            selectedCountry={selectedCountry}
            onCountryChange={setSelectedCountry}
            language={language}
            onOpenCountryReport={() => setCountryReportOpen(true)}
            onNavigate={setActiveRoute}
          />
        </main>
      </div>

      {/* Floating Module Window over Blurred Dashboard */}
      {activeRoute !== 'home' && (
        <div
          className={`fixed inset-0 z-40 flex items-center justify-center bg-[#042326]/45 dark:bg-slate-950/65 backdrop-blur-md transition-all ${
            windowMaximized ? 'p-0' : 'p-3 sm:p-5 lg:p-7'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={routeTitle[activeRoute]}
        >
          {/* Backdrop Click-to-Close */}
          <div
            className="absolute inset-0"
            onClick={() => {
              setActiveRoute('home');
              setWindowMaximized(false);
            }}
          />

          {/* Floating Window Chrome */}
          <section
            className={`relative z-10 w-full flex flex-col bg-[#f4f8f8] dark:bg-[#090f1d] shadow-2xl border border-white/25 dark:border-[#1c484e] overflow-hidden transition-all duration-200 ${
              windowMaximized
                ? 'h-screen max-w-none rounded-none border-0'
                : 'max-w-[1460px] h-[90vh] rounded-2xl'
            }`}
          >
            {/* Window Title Bar */}
            <div className="h-12 px-4 sm:px-5 bg-[#015c5f] text-white flex items-center justify-between gap-3 shrink-0 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
                  <img
                    src="/assets/aistudio/image_9674714c.png"
                    alt="Nexilo ERP"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  {activeRoute === 'cashflow' ? (
                    <>
                      <span className="text-[12px] font-medium text-teal-100/85 hidden sm:inline">
                        Nexilo ERP / Finance /
                      </span>
                      <h2 className="text-sm font-semibold tracking-tight truncate">
                        Cash flow
                      </h2>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] font-medium text-teal-100/80 hidden sm:inline">
                        {t.home} /
                      </span>
                      <h2 className="text-sm font-semibold tracking-tight truncate">
                        {routeTitle[activeRoute]}
                      </h2>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setWindowMaximized((v) => !v)}
                  className="w-8 h-8 rounded-lg hover:bg-white/15 inline-flex items-center justify-center text-teal-50 hover:text-white transition-colors"
                  title={windowMaximized ? 'Restore window size' : 'Maximize window'}
                  aria-label={windowMaximized ? 'Restore window size' : 'Maximize window'}
                >
                  {windowMaximized ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute('home');
                    setWindowMaximized(false);
                  }}
                  className="w-8 h-8 rounded-lg hover:bg-rose-500/85 inline-flex items-center justify-center text-white transition-colors"
                  title="Close window (Esc)"
                  aria-label="Close window"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Module Content */}
            <div className="flex-1 overflow-y-auto min-h-0">
              {activeRoute === 'quotation' && (
                <QuotationView
                  quotations={quotations}
                  companyId={selectedCompany.id}
                  branch={selectedBranch}
                  onSaveQuotation={handleSaveQuotation}
                  onDeleteQuotation={handleDeleteQuotation}
                  onBulkConfirm={handleBulkConfirm}
                  onNavigate={setActiveRoute}
                  onNotify={notify}
                />
              )}

              {activeRoute === 'cashflow' && (
                <CashflowDashboard
                  companies={COMPANIES}
                  selectedCompany={selectedCompany}
                  onCompanyChange={handleCompanyChange}
                  items={cashflowItems}
                  onToggleItem={handleToggleCashflowItem}
                  onToggleAllVisible={handleToggleAllVisibleCashflow}
                  onAddItem={handleAddCashflowItem}
                  onResetItems={() => setCashflowItems(INITIAL_CASHFLOW_ITEMS)}
                  onNotify={notify}
                />
              )}

              {activeRoute === 'inventory' && (
                <InventoryView
                  products={products}
                  onAdjustStock={handleAdjustStock}
                  onNotify={notify}
                />
              )}

              {activeRoute === 'purchase' && <PurchaseView />}
              {activeRoute === 'masters' && <MastersView />}
              {activeRoute === 'projects' && <ProjectsView />}
              {activeRoute === 'reports' && <ReportsView onNotify={notify} />}
              {activeRoute === 'administration' && (
                <AdministrationView
                  companies={COMPANIES}
                  onResetWorkspace={handleResetWorkspace}
                />
              )}
            </div>
          </section>
        </div>
      )}

      <ActionsDrawer
        open={actionsOpen}
        onClose={() => setActionsOpen(false)}
        actions={actions}
        onToggleResolve={(id) =>
          setActions((prev) =>
            prev.map((a) => (a.id === id ? { ...a, resolved: !a.resolved } : a))
          )
        }
        onJump={(r) => setActiveRoute(r)}
      />

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      <CountryReportModal
        open={countryReportOpen}
        onClose={() => setCountryReportOpen(false)}
        selectedCountry={selectedCountry}
        onSelectCountry={setSelectedCountry}
        onNotify={notify}
      />

      <AiChatDrawer
        open={aiChatOpen}
        onClose={() => setAiChatOpen(false)}
        context={erpAiContext}
        pendingPrompt={pendingAiPrompt}
        onClearPendingPrompt={() => setPendingAiPrompt(null)}
      />

      {!aiChatOpen && (
        <button
          type="button"
          onClick={() => setAiChatOpen(true)}
          className="fixed bottom-5 right-5 z-30 h-11 px-4 rounded-full bg-gradient-to-r from-[#04474c] to-[#007478] hover:from-[#033b3f] hover:to-[#006164] text-white text-xs font-semibold shadow-lg shadow-[#007478]/25 border border-teal-300/25 inline-flex items-center gap-2 transition-all hover:scale-[1.03]"
          aria-label="Open Nexilo AI Chat"
        >
          <Sparkles className="w-4 h-4 text-teal-200" />
          <span>Nexilo AI</span>
        </button>
      )}

      {toast && (
        <div
          className={`fixed right-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg border border-slate-700 ${
            aiChatOpen ? 'bottom-5' : 'bottom-20'
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
