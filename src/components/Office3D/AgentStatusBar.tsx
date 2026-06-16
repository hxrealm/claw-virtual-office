'use client';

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

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'working': return t("agent.working");
      case 'thinking': return t("agent.thinking");
      case 'error': return t("agent.error");
      case 'sleeping': return t("agent.sleeping");
      case 'idle':
      default: return t("agent.idle");
    }
  };

  return (
    <div className="absolute bottom-4 left-0 right-0 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-10 flex flex-col items-center gap-2 overflow-x-auto px-2">
      {/* Main capsule */}
      <div
        className="rounded-2xl border px-3 sm:px-4 py-2 sm:py-3 flex items-center max-w-full"
        style={{
          backgroundColor: 'var(--office-panel-bg, rgba(0,0,0,0.4))',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderColor: 'var(--office-panel-border, rgba(255,255,255,0.06))',
        }}
      >
        {agents.map((agent, index) => {
          const state = agentStates[agent.id];
          const status = state?.status || 'idle';
          const isSelected = selectedAgent === agent.id;

          return (
            <button
              key={agent.id}
              onClick={() => onSelectAgent(agent.id)}
              className="flex flex-col items-center gap-1 px-2 sm:px-4 py-1 transition-all shrink-0 rounded-xl"
              style={{
                backgroundColor: isSelected ? 'var(--office-panel-active)' : 'transparent',
                borderLeft: index === 0 ? 'none' : '1px solid var(--office-panel-divider)',
              }}
              onMouseEnter={(e) => {
                if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--office-panel-hover)';
              }}
              onMouseLeave={(e) => {
                if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <AgentAvatarIcon agent={agent} size="md" />
              <span className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--office-panel-text, white)' }}>
                {tName(agent.id, agent.name.replace(agent.emoji + ' ', '').split(' ')[0])}
              </span>
              <div className="flex items-center gap-1">
                <div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(status)}`} />
                <span className={`text-[10px] ${status === 'working' ? 'text-yellow-400' : status === 'idle' ? 'text-green-400' : 'text-gray-500'}`}>
                  {getStatusLabel(status)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected agent task description (outside capsule) */}
      {selectedAgent && agentStates[selectedAgent] && (
        <div className="text-xs" style={{ color: 'var(--office-panel-text-muted)' }}>
          <span className="font-medium" style={{ color: 'var(--info)' }}>
            {tName(selectedAgent, agents.find(a => a.id === selectedAgent)?.name || '')}
          </span>
          {agentStates[selectedAgent]?.status === 'working' ? t("agent.workingOnIt") : ' '}
          <span style={{ color: 'var(--office-panel-text-muted)' }}>
            {agentStates[selectedAgent]?.currentTask || ''}
          </span>
        </div>
      )}
    </div>
  );
}
