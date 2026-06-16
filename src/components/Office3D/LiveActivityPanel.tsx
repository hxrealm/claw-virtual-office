'use client';

import { useState, useEffect, useCallback } from 'react';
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
    fetchActivity();
    const interval = setInterval(fetchActivity, 5000);
    return () => clearInterval(interval);
  }, [fetchActivity]);

  return (
    <div className="absolute top-4 right-4 z-10 w-60">
      {/* Header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full rounded-t-xl border px-4 py-2 flex items-center justify-between transition-colors"
        style={{
          backgroundColor: 'var(--office-panel-bg-strong)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderColor: 'var(--office-panel-border)',
          color: 'var(--office-panel-text)',
        }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span className="text-sm font-bold">{t("office.liveActivity")}</span>
          <span className="ml-auto text-xs" style={{ color: 'var(--office-panel-text-muted)' }}>
            {t("office.entries", { count: String(events.length) })}
          </span>
        </div>
        <span className="text-xs" style={{ color: 'var(--office-panel-text-muted)' }}>{collapsed ? '▼' : '▲'}</span>
      </button>

      {/* Event list */}
      {!collapsed && (
        <div
          className="rounded-b-xl border border-t-0 max-h-[50vh] overflow-y-auto"
          style={{
            backgroundColor: 'var(--office-panel-bg)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderColor: 'var(--office-panel-border)',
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
                  className="px-3 py-2 transition-colors"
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
