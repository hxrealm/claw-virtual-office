'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from "@/i18n/context";

interface LiveEvent {
  id: string;
  tool: string;
  toolIcon: string;
  agentId: string;
  agentName: string;
  agentEmoji: string;
  description?: string;
  timestamp: number;
}

function relativeTime(ts: number, t: (key: string, params?: Record<string, string | number>) => string): string {
  const diff = Date.now() - ts;
  const seconds = Math.floor(diff / 1000);
  if (seconds < 30) return t("agent.justNow");
  if (seconds < 60) return t("agent.secAgo", { n: String(seconds) });
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return t("agent.minShortAgo", { n: String(minutes) });
  const hours = Math.floor(minutes / 60);
  return t("agent.hrShortAgo", { n: String(hours) });
}

export default function LiveActivityPanel() {
  const { t } = useTranslation();
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [collapsed, setCollapsed] = useState(false);

  const fetchActivity = useCallback(async () => {
    try {
      const res = await fetch('/api/office/activity');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.events)) {
        setEvents(data.events);
      }
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    const initialFetch = setTimeout(() => {
      void fetchActivity();
    }, 0);
    const interval = setInterval(fetchActivity, 5000);
    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, [fetchActivity]);

  return (
    <div className="w-[332px]">
      {/* Header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full rounded-[20px] border px-4 py-3 flex items-center justify-between transition-colors"
        style={{
          backgroundColor: 'var(--office-panel-bg-strong)',
          backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.03))',
          backdropFilter: 'blur(28px) saturate(1.08)',
          WebkitBackdropFilter: 'blur(28px) saturate(1.08)',
          borderColor: 'var(--office-panel-border)',
          color: 'var(--office-panel-text)',
          boxShadow: 'var(--office-panel-shadow)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span className="text-sm font-semibold">{t("office.liveActivity")}</span>
          <span className="text-xs font-medium" style={{ color: 'var(--office-panel-text-muted)' }}>
            {t("office.entries", { count: String(events.length) })}
          </span>
        </div>
        <span
          className="ml-3 inline-flex h-8 w-8 items-center justify-center rounded-full border shrink-0"
          style={{
            color: 'var(--office-panel-text-muted)',
            borderColor: 'var(--office-panel-divider)',
            backgroundColor: 'var(--office-panel-chip)',
          }}
          aria-hidden="true"
        >
          {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </span>
      </button>

      {/* Event list */}
      {!collapsed && (
        <div
          className="mt-3 rounded-[20px] border max-h-[50vh] overflow-y-auto"
          style={{
            backgroundColor: 'var(--office-panel-bg-strong)',
            backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))',
            backdropFilter: 'blur(28px) saturate(1.06)',
            WebkitBackdropFilter: 'blur(28px) saturate(1.06)',
            borderColor: 'var(--office-panel-border)',
            boxShadow: 'var(--office-panel-shadow)',
          }}
        >
          {events.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm" style={{ color: 'var(--office-panel-text-muted)' }}>
              {t("office.noActivity")}
            </div>
          ) : (
            <div style={{ borderTop: '1px solid transparent' }}>
              {events.map((event, i) => (
                <div
                  key={event.id + '-' + i}
                  className="px-4 py-3 transition-colors"
                  style={{
                    borderTop: i === 0 ? 'none' : '1px solid var(--office-panel-divider)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--office-panel-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm mt-0.5">{event.toolIcon}</span>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-medium text-blue-400 hover:underline cursor-pointer">
                        {event.tool}
                      </span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px]" style={{ color: 'var(--office-panel-text-muted)' }}>{event.agentName}</span>
                        <span className="text-[10px]" style={{ color: 'var(--office-panel-text-muted)' }}>·</span>
                        <span className="text-[10px]" style={{ color: 'var(--office-panel-text-muted)' }}>{relativeTime(event.timestamp, t)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
