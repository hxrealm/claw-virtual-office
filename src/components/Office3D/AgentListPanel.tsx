'use client';

import type { AgentConfig, AgentState } from './agentsConfig';
import { useTranslation } from "@/i18n/context";
import AgentAvatarIcon from './AgentAvatarIcon';

interface AgentListPanelProps {
  agents: AgentConfig[];
  agentStates: Record<string, AgentState>;
  selectedAgent: string | null;
  onSelectAgent: (id: string) => void;
}

export default function AgentListPanel({ agents, agentStates, selectedAgent, onSelectAgent }: AgentListPanelProps) {
  const { t } = useTranslation();

  const tName = (id: string, fallback: string) => {
    const key = `agent.name.${id}`;
    const val = t(key);
    return val === key ? fallback : val;
  };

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

  return (
    <div className="absolute top-0 left-0 z-10 w-40 h-full flex flex-col">
      {/* Header */}
      <div
        className="border-b px-3 py-3"
        style={{
          backgroundColor: 'var(--office-panel-bg, rgba(0,0,0,0.4))',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderColor: 'var(--office-panel-border, rgba(255,255,255,0.06))',
        }}
      >
        <span className="text-sm font-bold" style={{ color: 'var(--office-panel-text, white)' }}>{t("office.agents")}</span>
      </div>

      {/* Agent list */}
      <div
        className="flex-1 overflow-y-auto"
        style={{
          backgroundColor: 'var(--office-panel-bg, rgba(0,0,0,0.4))',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        {agents.map((agent) => {
          const state = agentStates[agent.id];
          const status = state?.status || 'idle';
          const isSelected = selectedAgent === agent.id;

          const displayName = tName(agent.id, agent.name.replace(agent.emoji + ' ', ''));

          return (
            <button
              key={agent.id}
              onClick={() => onSelectAgent(agent.id)}
              className="w-full flex items-center gap-2 px-3 py-2 text-left transition-all"
              style={{
                backgroundColor: isSelected ? 'var(--office-panel-active)' : 'transparent',
              }}
              onMouseEnter={(e) => {
                if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--office-panel-hover)';
              }}
              onMouseLeave={(e) => {
                if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
              }}
              title={displayName}
            >
              {/* Avatar */}
              <AgentAvatarIcon agent={agent} size="sm" />

              {/* Name */}
              <span className="text-xs truncate flex-1" style={{ color: 'var(--office-panel-text-secondary, #9CA3AF)' }}>
                {displayName}
              </span>

              {/* Status dot (right side) */}
              <div className={`w-2 h-2 rounded-full shrink-0 ${getStatusDot(status)}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
