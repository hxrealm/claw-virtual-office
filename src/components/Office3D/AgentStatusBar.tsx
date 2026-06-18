'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { AgentConfig, AgentState } from './agentsConfig';
import { useTranslation } from "@/i18n/context";
import AgentAvatarIcon from './AgentAvatarIcon';

interface AgentStatusBarProps {
  agents: AgentConfig[];
  agentStates: Record<string, AgentState>;
  selectedAgent: string | null;
  onSelectAgent: (id: string) => void;
}

export default function AgentStatusBar({ agents, agentStates, selectedAgent, onSelectAgent }: AgentStatusBarProps) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);

  const tName = (id: string, fallback: string) => {
    const key = `agent.name.${id}`;
    const val = t(key);
    return val === key ? fallback : val;
  };

  const visibleAgents = useMemo(() => {
    if (isExpanded) return agents;
    return agents.slice(0, 10);
  }, [agents, isExpanded]);

  const getStatusDot = (status: string) => {
    switch (status) {
      case 'working': return 'bg-yellow-400 animate-pulse';
      case 'thinking': return 'bg-blue-500 animate-pulse';
      case 'error': return 'bg-red-500';
      case 'sleeping': return 'bg-gray-600';
      case 'idle':
      default: return 'bg-green-500';
    }
  };

  if (agents.length === 0) return null;

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 w-full max-w-[98vw] sm:max-w-[86vw] xl:max-w-[76vw] 2xl:max-w-[70vw] px-2">
      <div
        className="flex items-center gap-2 rounded-full border px-2.5 py-1 shadow-2xl"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0.08))',
          backgroundColor: 'var(--office-panel-bg, rgba(16,16,20,0.5))',
          backdropFilter: 'blur(26px) saturate(1.2)',
          WebkitBackdropFilter: 'blur(26px) saturate(1.2)',
          borderColor: 'var(--office-panel-border, rgba(255,255,255,0.08))',
          boxShadow: '0 18px 48px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.12)',
        }}
      >
        <button
          type="button"
          onClick={() => setIsExpanded((current) => !current)}
          className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-90 flex items-center gap-1"
          style={{
            color: 'var(--office-panel-text, white)',
            backgroundColor: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
          aria-label={isExpanded ? t("office.collapse") : t("office.expand")}
        >
          {isExpanded ? t("office.collapse") : t("office.expand")}
          {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
        </button>

        <div
          className="hidden sm:block h-5 w-px shrink-0"
          style={{ backgroundColor: 'var(--office-panel-divider, rgba(255,255,255,0.1))' }}
        />

        <div
          className="text-[10px] sm:text-[11px] font-medium shrink-0"
          style={{ color: 'var(--office-panel-text-muted, rgba(255,255,255,0.6))' }}
        >
          {isExpanded ? `${agents.length} ${t("office.agents")}` : `${visibleAgents.length}/${agents.length}`}
        </div>
      </div>

      <div
        className="office-agent-dock rounded-[22px] xl:rounded-[24px] border px-2 sm:px-2.5 xl:px-3 py-1.5 sm:py-2 flex items-center gap-1 overflow-x-auto overflow-y-hidden max-w-full scrollbar-hide"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.2), rgba(255,255,255,0.07))',
          backgroundColor: 'var(--office-panel-bg, rgba(0,0,0,0.42))',
          backdropFilter: 'blur(28px) saturate(1.2)',
          WebkitBackdropFilter: 'blur(28px) saturate(1.2)',
          borderColor: 'var(--office-panel-border, rgba(255,255,255,0.08))',
          boxShadow: '0 24px 60px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.12)',
        }}
      >
        {visibleAgents.map((agent) => {
          const state = agentStates[agent.id];
          const status = state?.status || 'idle';
          const isSelected = selectedAgent === agent.id;
          const displayName = tName(agent.id, agent.name.replace(agent.emoji + ' ', '').split(' ')[0]);

          return (
            <button
              key={agent.id}
              onClick={() => onSelectAgent(agent.id)}
              className="office-agent-dock-item flex flex-col items-center gap-0.5 px-1.5 sm:px-2 xl:px-2.5 py-1.5 transition-all shrink-0 rounded-[16px] sm:rounded-[18px] min-w-[58px] sm:min-w-[64px] xl:min-w-[72px]"
              style={{
                backgroundColor: isSelected ? 'var(--office-panel-active)' : 'transparent',
                border: isSelected ? '1px solid rgba(255,255,255,0.14)' : '1px solid transparent',
                transform: isSelected ? 'translateY(-4px) scale(1.03)' : 'translateY(0)',
                boxShadow: isSelected ? '0 10px 22px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.12)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.backgroundColor = 'var(--office-panel-hover, rgba(255,255,255,0.05))';
                  e.currentTarget.style.transform = 'translateY(-2px) scale(1.01)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.transform = 'translateY(0)';
                }
              }}
              title={displayName}
            >
              <div
                className="rounded-full p-[2px]"
                style={{
                  background: isSelected ? 'linear-gradient(180deg, rgba(255,255,255,0.3), rgba(255,255,255,0.08))' : 'rgba(255,255,255,0.06)',
                  boxShadow: isSelected ? 'inset 0 1px 0 rgba(255,255,255,0.18)' : 'none',
                }}
              >
                <AgentAvatarIcon agent={agent} size="md" />
              </div>

              <span
                className="text-[10px] sm:text-[11px] font-medium whitespace-nowrap truncate"
                style={{
                  color: 'var(--office-panel-text, white)',
                  maxWidth: 'min(6ch, 54px)',
                }}
              >
                {displayName}
              </span>

              <div className="flex items-center justify-center h-3">
                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${getStatusDot(status)}`} />
              </div>
            </button>
          );
        })}

        {!isExpanded && agents.length > visibleAgents.length && (
          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            className="shrink-0 flex items-center justify-center rounded-full px-2.5 py-1.5 min-w-[42px] text-sm font-semibold"
            style={{
              color: 'var(--office-panel-text-muted, rgba(255,255,255,0.75))',
              backgroundColor: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}
            aria-label={t("office.expand")}
          >
            <span className="text-base leading-none">+{agents.length - visibleAgents.length}</span>
          </button>
        )}
      </div>
    </div>
  );
}
