import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { homedir } from 'os';

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || path.join(homedir(), '.openclaw');

interface Workspace {
  id: string;
  name: string;
  emoji: string;
  path: string;
  agentName?: string;
  avatar?: string;
  vibe?: string;
}

function getAgentInfo(workspacePath: string): { name: string; emoji: string; avatar?: string; vibe?: string } | null {
  const identityPath = path.join(workspacePath, 'IDENTITY.md');

  if (!fs.existsSync(identityPath)) {
    return null;
  }

  try {
    const content = fs.readFileSync(identityPath, 'utf-8');
    const result: { name?: string; emoji?: string; avatar?: string; vibe?: string } = {};

    for (const line of content.split('\n')) {
      const nameMatch = line.match(/^-\s*(?:\*\*)?Name:(?:\*\*)?\s*(.+)/);
      const emojiMatch = line.match(/^-\s*(?:\*\*)?Emoji:(?:\*\*)?\s*(.+)/);
      const vibeMatch = line.match(/^-\s*(?:\*\*)?Vibe:(?:\*\*)?\s*(.+)/);
      const avatarMatch = line.match(/^-\s*(?:\*\*)?Avatar:(?:\*\*)?\s*(.+)/);
      if (nameMatch) result.name = nameMatch[1].trim();
      if (emojiMatch) result.emoji = emojiMatch[1].trim();
      if (vibeMatch) result.vibe = vibeMatch[1].trim();
      if (avatarMatch) result.avatar = avatarMatch[1].trim();
    }

    return {
      name: result.name || '',
      emoji: '📁',
      avatar: result.avatar || result.emoji,
      vibe: result.vibe,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const workspaces: Workspace[] = [];
    
    // Main workspace
    const mainWorkspace = path.join(OPENCLAW_DIR, 'workspace');
    if (fs.existsSync(mainWorkspace)) {
      const mainInfo = getAgentInfo(mainWorkspace);
      workspaces.push({
        id: 'workspace',
        name: mainInfo?.name || 'Workspace Principal',
        emoji: mainInfo?.emoji || '🦞',
        path: mainWorkspace,
        agentName: mainInfo?.name || 'Tenacitas',
        avatar: mainInfo?.avatar,
        vibe: mainInfo?.vibe,
      });
    }

    // Agent workspaces
    const entries = fs.readdirSync(OPENCLAW_DIR, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.isDirectory() && entry.name.startsWith('workspace-')) {
        const workspacePath = path.join(OPENCLAW_DIR, entry.name);
        const agentInfo = getAgentInfo(workspacePath);

        const agentId = entry.name.replace('workspace-', '');
        // Use IDENTITY.md name if available, otherwise capitalize the directory id
        const workspaceLabel = agentInfo?.name || (agentId.charAt(0).toUpperCase() + agentId.slice(1));

        workspaces.push({
          id: entry.name,
          name: workspaceLabel,
          emoji: agentInfo?.emoji || '🤖',
          path: workspacePath,
          agentName: agentInfo?.name || undefined,
          avatar: agentInfo?.avatar,
          vibe: agentInfo?.vibe,
        });
      }
    }
    
    // Sort: main first, then alphabetically
    workspaces.sort((a, b) => {
      if (a.id === 'workspace') return -1;
      if (b.id === 'workspace') return 1;
      return a.name.localeCompare(b.name);
    });
    
    return NextResponse.json({ workspaces });
  } catch (error) {
    console.error('Failed to list workspaces:', error);
    return NextResponse.json({ workspaces: [] }, { status: 500 });
  }
}
