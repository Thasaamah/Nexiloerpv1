import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Info,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

export interface ErpAiContext {
  company: string;
  branch: string;
  country: string;
  currency: string;
  taxLabel: string;
  quotationsCount: number;
  confirmedOrdersCount: number;
  invoicedTotalQar: number;
  grossProfitPct: number;
  receivablesTotalQar: number;
  inventoryValueQar: number;
  lowStockCount: number;
  cashflow: {
    openingCash: number;
    totalIn3M: number;
    totalOut3M: number;
    net3M: number;
    m1Closing: number;
    m2Closing: number;
    m3Closing: number;
    highRiskCount: number;
    overdue30Amt: number;
  };
}

export interface AiInsightItem {
  title: string;
  category: string;
  severity: 'positive' | 'warning' | 'critical' | 'info';
  summary: string;
  action: string;
}

interface AiInsightsPanelProps {
  open: boolean;
  onClose: () => void;
  context: ErpAiContext;
  onAskAboutInsight: (question: string) => void;
}

export const AiInsightsPanel: React.FC<AiInsightsPanelProps> = ({
  open,
  onClose,
  context,
  onAskAboutInsight,
}) => {
  const [insights, setInsights] = useState<AiInsightItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const hasFetchedRef = useRef(false);

  const fetchInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Could not generate insights right now.');
        return;
      }
      setInsights(Array.isArray(data.insights) ? data.insights : []);
      setGeneratedAt(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
      hasFetchedRef.current = true;
    } catch {
      setError('Unable to reach the AI insights service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && !hasFetchedRef.current && !loading) {
      fetchInsights();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const severityStyle = (severity: AiInsightItem['severity']) => {
    if (severity === 'critical') {
      return {
        card: 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200 dark:border-rose-500/35',
        badge: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
        icon: <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />,
      };
    }
    if (severity === 'warning') {
      return {
        card: 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-500/35',
        badge: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
        icon: <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />,
      };
    }
    if (severity === 'positive') {
      return {
        card: 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-500/35',
        badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />,
      };
    }
    return {
      card: 'bg-[#eff8f8] dark:bg-[#0d282c] border-[#cde3e3] dark:border-[#1c4b50]',
      badge: 'bg-[#d9efef] text-[#00585c] dark:bg-[#007478]/30 dark:text-teal-200',
      icon: <Info className="w-4 h-4 text-[#007478] dark:text-teal-300 shrink-0" />,
    };
  };

  return (
    <section className="bg-white dark:bg-[#0f172a] rounded-xl border border-[#b9dada] dark:border-[#1c4b50] shadow-sm overflow-hidden">
      <div className="px-5 py-3 bg-gradient-to-r from-[#04474c] via-[#006468] to-[#007478] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-teal-200" />
          <h2 className="text-[13.5px] font-semibold tracking-tight">AI Executive Insights</h2>
          {generatedAt && (
            <span className="text-[10.5px] text-teal-100/85 tabular-nums">
              {generatedAt}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchInsights}
            disabled={loading}
            className="h-7 px-2.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Analyzing...' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-teal-100 hover:text-white hover:bg-white/15 transition-colors"
            aria-label="Close AI Insights"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4">
        {loading && insights.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 rounded-xl bg-slate-100 dark:bg-slate-800/70 animate-pulse border border-slate-200/60 dark:border-slate-700/60"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/35 px-4 py-3 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchInsights}
              className="shrink-0 font-semibold underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {insights.map((ins, idx) => {
              const style = severityStyle(ins.severity);
              return (
                <article
                  key={`${ins.title}-${idx}`}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${style.card}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${style.badge}`}
                      >
                        {ins.category}
                      </span>
                      {style.icon}
                    </div>
                    <h3 className="text-[12.5px] font-bold text-slate-900 dark:text-white leading-snug">
                      {ins.title}
                    </h3>
                    <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ins.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onAskAboutInsight(
                        `Explain "${ins.title}" in detail and recommend steps for: ${ins.action}`
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#007478] dark:text-teal-300 hover:underline self-start"
                  >
                    <span>{ins.action}</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  time: string;
}

const STARTER_PROMPTS = [
  'Where is our biggest cashflow risk?',
  'Compare M1, M2, and M3 closing cash',
  'How healthy is our gross profit margin?',
  'Which operational areas need action first?',
];

interface AiChatDrawerProps {
  open: boolean;
  onClose: () => void;
  context: ErpAiContext;
  pendingPrompt?: string | null;
  onClearPendingPrompt?: () => void;
}

export const AiChatDrawer: React.FC<AiChatDrawerProps> = ({
  open,
  onClose,
  context,
  pendingPrompt,
  onClearPendingPrompt,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError(null);
    setSending(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          context,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Could not get a response from Nexilo AI.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setError('Unable to reach the AI chat service.');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (open && pendingPrompt) {
      sendMessage(pendingPrompt);
      onClearPendingPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pendingPrompt]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside className="relative z-10 w-full max-w-md h-full bg-white dark:bg-[#0f172a] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#04474c] to-[#007478] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold leading-tight truncate">Nexilo AI Analyst</h3>
              <p className="text-[10.5px] text-teal-100/85 truncate">
                {context.company} · {context.branch}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setError(null);
                }}
                className="p-1.5 rounded-md text-teal-100 hover:text-white hover:bg-white/15 transition-colors"
                title="Clear chat"
                aria-label="Clear chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-teal-100 hover:text-white hover:bg-white/15 transition-colors"
              aria-label="Close AI Chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f7fbfb] dark:bg-[#09121f]">
          {messages.length === 0 ? (
            <div className="py-6 space-y-5">
              <div className="text-center space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-[#e1f2f2] dark:bg-[#007478]/25 text-[#007478] dark:text-teal-300 flex items-center justify-center mx-auto">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Ask about your ERP data
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                  Instant answers grounded in your active company, sales, inventory, and 3-month cashflow figures.
                </p>
              </div>
              <div className="space-y-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0f172a] border border-[#cfe3e3] dark:border-slate-700 hover:border-[#007478] text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-between gap-2"
                  >
                    <span>{prompt}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#007478] dark:text-teal-300 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#007478] text-white rounded-br-sm'
                      : 'bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-sm shadow-xs'
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[9.5px] text-slate-400 mt-1 px-1 tabular-nums">
                  {m.time}
                </span>
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-[#007478] dark:text-teal-300 px-2 py-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing live data...</span>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/35 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about sales, stock, or cashflow..."
            className="flex-1 h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#007478] focus:ring-2 focus:ring-[#007478]/20"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="h-10 w-10 rounded-xl bg-[#007478] hover:bg-[#005f63] text-white inline-flex items-center justify-center transition-colors disabled:opacity-50 shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>
    </div>
  );
};
