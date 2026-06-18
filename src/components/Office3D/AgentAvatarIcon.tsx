'use client';

import { useState } from 'react';
import type { AgentConfig } from './agentsConfig';

interface AgentAvatarIconProps {
  agent: AgentConfig;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-6 h-6 text-sm',
  md: 'w-9 h-9 text-xl',
  lg: 'w-11 h-11 text-4xl',
};

/**
 * Displays an agent's avatar image (if available) or falls back to emoji.
 * Handles image load errors gracefully by falling back to emoji.
 */
export default function AgentAvatarIcon({ agent, size = 'md' }: AgentAvatarIconProps) {
  const [imgError, setImgError] = useState(false);
  const cls = sizeClasses[size];

  if (agent.avatar && !imgError) {
    return (
      <img
        src={agent.avatar}
        alt={agent.name}
        className={`${cls} rounded-full object-cover ring-1 ring-white/20 shadow-[0_6px_18px_rgba(0,0,0,0.22)]`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <span
      className={`${cls} flex items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 shadow-[0_6px_18px_rgba(0,0,0,0.18)]`}
    >
      {agent.emoji}
    </span>
  );
}
