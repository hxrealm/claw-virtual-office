'use client';

import { useState } from 'react';
import type { AgentConfig } from './agentsConfig';

interface AgentAvatarIconProps {
  agent: AgentConfig;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-5 h-5 text-sm',
  md: 'w-8 h-8 text-xl',
  lg: 'w-10 h-10 text-4xl',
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
        className={`${cls} rounded-full object-cover ring-2 ring-white/20`}
        onError={() => setImgError(true)}
      />
    );
  }

  return <span className={`${cls} flex items-center justify-center`}>{agent.emoji}</span>;
}
