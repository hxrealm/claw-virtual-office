/**
 * Office 3D — Agent Configuration v2
 *
 * Redesigned layout: agents sit at fixed desks, walk to central round table when working.
 * The main agent is the supervisor at the back, never joins the round table.
 *
 * Agent names/emojis shown here are generic defaults.
 * The actual names and emojis are resolved at runtime from each agent's openclaw.json
 * (ui.emoji / ui.color / name fields).  These entries only supply fallback visuals
 * and 3-D positioning — they carry no personal identifying information.
 */

export interface AgentConfig {
  id: string;
  name: string;
  emoji: string;
  avatar?: string;                           // optional image URL for agent avatar
  seatCode?: string;
  deskPosition: [number, number, number];   // desk furniture position
  seatPosition: [number, number, number];   // avatar idle position (in front of desk)
  workPosition?: [number, number, number];  // avatar seated working position at the desk
  tablePosition: [number, number, number];  // round table standing position (working)
  restPosition?: [number, number, number];  // lounge position for sleeping
  restRotation?: number;                    // lounge rotation when sleeping
  restPose?: 'sit' | 'lie';
  faceDirection: number;                     // idle rotation.y (face toward center)
  rotationOffset?: number;                  // per-model orientation compensation
  color: string;
  role: string;
  isMain?: boolean;
  scale?: number;                            // default 1, lobster 1.5
  // Keep legacy `position` as alias for deskPosition so AgentDesk doesn't break
  position: [number, number, number];
}

export const AGENTS: AgentConfig[] = [
  // ═══════════════════════════════════════════════════════
  // Zone A — Back Presentation Row (3 agents, near TV wall)
  // ═══════════════════════════════════════════════════════
  {
    id: "security",
    name: "Security",
    emoji: "🛡️",
    deskPosition: [-6, 0, -7],
    seatPosition: [-4.5, 0.62, -5.5],
    tablePosition: [-2.5, 0.6, -0.8],
    restPosition: [9.0, 0.79, 8.42],
    restRotation: Math.PI,
    restPose: 'sit',
    faceDirection: Math.atan2(6, 7),
    position: [-6, 0, -7],
    color: "#F44336",
    role: "Security Agent",
  },
  {
    id: "main",
    name: "Main Agent",
    emoji: "🤖",
    deskPosition: [0, 0, -7],
    seatPosition: [0, 0.62, -5.3],
    tablePosition: [0, 0.6, -1.6],
    restPosition: [12.95, 0.72, 7.25],
    restRotation: -Math.PI / 2,
    restPose: 'sit',
    faceDirection: Math.PI,
    position: [0, 0, -7],
    color: "#8B0000",
    role: "Supervisor",
    isMain: true,
  },
  {
    id: "codev",
    name: "Developer",
    emoji: "💻",
    deskPosition: [6, 0, -7],
    seatPosition: [4.5, 0.62, -5.5],
    tablePosition: [2.5, 0.6, -0.8],
    restPosition: [9.87, 0.79, 8.42],
    restRotation: Math.PI,
    restPose: 'sit',
    faceDirection: Math.atan2(-6, 7),
    position: [6, 0, -7],
    color: "#4CAF50",
    role: "Coding Agent",
  },

  // ═══════════════════════════════════════════════════════
  // Zone B — Left Wing (4 agents, near study corner & garden)
  // ═══════════════════════════════════════════════════════
  {
    id: "writer",
    name: "Writer",
    emoji: "✍️",
    deskPosition: [-7.5, 0, -4],
    seatPosition: [-6, 0.62, -3],
    tablePosition: [-2.8, 0.6, 0],
    restPosition: [9.5, 0.62, 7.0],
    restRotation: Math.PI,
    restPose: 'sit',
    faceDirection: Math.atan2(7.5, 4),
    position: [-7.5, 0, -4],
    color: "#2196F3",
    role: "Technical Writer",
  },
  {
    id: "designer",
    name: "Designer",
    emoji: "🎨",
    deskPosition: [-6.5, 0, -0.5],
    seatPosition: [-5, 0.62, 0.5],
    tablePosition: [-1.5, 0.6, -1.0],
    restPosition: [8.8, 0.79, 8.42],
    restRotation: Math.PI,
    restPose: 'sit',
    faceDirection: Math.atan2(6.5, 0.5),
    position: [-6.5, 0, -0.5],
    color: "#FF6B6B",
    role: "UI/UX Designer",
  },
  {
    id: "screenshrimp",
    name: "Scanner",
    emoji: "🔍",
    deskPosition: [-7, 0, 3],
    seatPosition: [-5.5, 0.62, 4],
    tablePosition: [-2.2, 0.6, 1.0],
    restPosition: [11.1, 0.62, 5.48],
    restRotation: Math.PI,
    restPose: 'sit',
    faceDirection: Math.atan2(7, -3),
    position: [-7, 0, 3],
    color: "#FF5722",
    role: "Browse & Capture",
  },
  {
    id: "baiwan",
    name: "Content Agent",
    emoji: "📣",
    deskPosition: [-5, 0, 5.5],
    seatPosition: [-3.8, 0.62, 6.2],
    tablePosition: [-0.8, 0.6, 1.4],
    restPosition: [12.23, 0.79, 8.42],
    restRotation: Math.PI,
    restPose: 'sit',
    faceDirection: Math.atan2(5, -5.5),
    position: [-5, 0, 5.5],
    color: "#E91E63",
    role: "Content Creator",
  },

  // ═══════════════════════════════════════════════════════
  // Zone C — Right Wing (4 agents, near break room)
  // ═══════════════════════════════════════════════════════
  {
    id: "devops",
    name: "DevOps",
    emoji: "⚙️",
    deskPosition: [7.5, 0, -4],
    seatPosition: [6, 0.62, -3],
    tablePosition: [2.8, 0.6, 0],
    restPosition: [10.5, 0.79, 8.42],
    restRotation: Math.PI,
    restPose: 'sit',
    faceDirection: Math.atan2(-7.5, 4),
    position: [7.5, 0, -4],
    color: "#FF9800",
    role: "DevOps Engineer",
  },
  {
    id: "linkedin",
    name: "Social Agent",
    emoji: "👩🏻‍💻",
    deskPosition: [6.5, 0, -0.5],
    seatPosition: [5, 0.62, 0.5],
    tablePosition: [1.5, 0.6, -1.0],
    restPosition: [11.05, 0.79, 8.42],
    restRotation: Math.PI,
    restPose: 'sit',
    faceDirection: Math.atan2(-6.5, 0.5),
    position: [6.5, 0, -0.5],
    color: "#0077B5",
    role: "Social Media",
  },
  {
    id: "teacher",
    name: "Teacher",
    emoji: "👩🏫",
    deskPosition: [7, 0, 3],
    seatPosition: [5.5, 0.62, 4],
    tablePosition: [2.2, 0.6, 1.0],
    restPosition: [9.55, 0.62, 6.45],
    restRotation: 2.35,
    restPose: 'sit',
    faceDirection: Math.atan2(-7, -3),
    position: [7, 0, 3],
    color: "#9C27B0",
    role: "Teaching Agent",
  },
  {
    id: "analyst",
    name: "Analyst",
    emoji: "📊",
    deskPosition: [5, 0, 5.5],
    seatPosition: [3.8, 0.62, 6.2],
    tablePosition: [0.8, 0.6, 1.4],
    restPosition: [13.2, 0.62, 7.0],
    restRotation: -2.35,
    restPose: 'sit',
    faceDirection: Math.atan2(-5, -5.5),
    position: [5, 0, 5.5],
    color: "#4CAF50",
    role: "Data Analyst",
  },

  // ═══════════════════════════════════════════════════════
  // Zone D — Front Center "Entrance" (2 agents)
  // ═══════════════════════════════════════════════════════
  {
    id: "qa",
    name: "QA Tester",
    emoji: "🧪",
    deskPosition: [-3, 0, 5.5],
    seatPosition: [-2, 0.62, 6.2],
    tablePosition: [-1.2, 0.6, 1.3],
    restPosition: [14.0, 0.62, 5.0],
    restRotation: -2.35,
    restPose: 'sit',
    faceDirection: Math.atan2(3, -5.5),
    position: [-3, 0, 5.5],
    color: "#9C27B0",
    role: "QA & Testing",
  },
  {
    id: "arch",
    name: "Architect",
    emoji: "🏗️",
    deskPosition: [3, 0, 5.5],
    seatPosition: [2, 0.62, 6.2],
    tablePosition: [1.2, 0.6, 1.3],
    restPosition: [12.85, 0.62, 6.35],
    restRotation: -2.35,
    restPose: 'sit',
    faceDirection: Math.atan2(-3, -5.5),
    position: [3, 0, 5.5],
    color: "#607D8B",
    role: "System Architecture",
  },
];

/**
 * Smart emoji resolver — matches agent name/role against keyword patterns.
 * Used as fallback when openclaw.json doesn't specify ui.emoji.
 */
export function resolveAgentEmoji(name: string, role?: string, id?: string): string {
  const input = `${name} ${role || ''} ${id || ''}`.toLowerCase();

  const patterns: Array<{ keywords: string[]; emoji: string }> = [
    { keywords: ['security', 'secure', 'sec', '安全', '防护'], emoji: '🛡️' },
    { keywords: ['developer', 'dev', 'coding', 'code', 'programmer', 'engineer', '开发', '编程', '程序员', 'codev'], emoji: '💻' },
    { keywords: ['writer', 'writing', 'copywriter', 'editor', 'doc', 'docs', 'documentation', '写手', '写作', '文档', '文案'], emoji: '✍️' },
    { keywords: ['designer', 'design', 'ui', 'ux', 'artist', 'creative', '设计', '设计师', '美工'], emoji: '🎨' },
    { keywords: ['devops', 'ops', 'infra', 'infrastructure', 'deploy', 'ci/cd', '运维', '部署', '基础设施', 'docker', 'kubernetes', 'k8s'], emoji: '⚙️' },
    { keywords: ['analyst', 'analysis', 'analytics', 'data', 'metrics', 'statistics', 'bi', '分析', '数据分析', '数据'], emoji: '📊' },
    { keywords: ['social', 'media', 'linkedin', 'twitter', 'xhs', 'xiaohongshu', 'content', 'creator', 'marketing', '社交', '内容', '营销', '小红书', 'baiwan'], emoji: '📣' },
    { keywords: ['teacher', 'teach', 'education', 'mentor', 'trainer', 'tutor', '教师', '教学', '老师', '教育', '培训'], emoji: '👩‍🏫' },
    { keywords: ['qa', 'test', 'tester', 'quality', 'testing', '测试', '质量'], emoji: '🧪' },
    { keywords: ['architect', 'architecture', 'arch', 'system', '架构', '架构师', '系统设计'], emoji: '🏗️' },
    { keywords: ['scanner', 'scan', 'browse', 'capture', 'screenshot', 'screenshrimp', '扫描', '截图', '浏览', '爬虫'], emoji: '🔍' },
    { keywords: ['main', 'supervisor', 'primary', 'coordinator', '主', '主管', '监督', '协调', '总控', 'hub'], emoji: '🤖' },
    { keywords: ['assistant', 'assist', 'helper', 'concierge', 'support', '助理', '助手', '帮助', '支持', '客服'], emoji: '🙋' },
    { keywords: ['finance', 'accounting', 'bookkeeping', 'billing', 'invoice', '财务', '会计', '账单'], emoji: '💰' },
    { keywords: ['legal', 'lawyer', 'compliance', 'contract', '法律', '合规', '合同', '法务'], emoji: '⚖️' },
    { keywords: ['research', 'researcher', 'search', 'investigation', '研究', '搜索', '调查'], emoji: '🔬' },
    { keywords: ['translator', 'translate', 'i18n', 'localization', 'l10n', '翻译', '本地化'], emoji: '🌐' },
    { keywords: ['scheduler', 'schedule', 'calendar', 'planner', 'reminder', '日程', '日历', '计划', '提醒'], emoji: '📅' },
    { keywords: ['mail', 'email', 'gmail', 'newsletter', '邮件', '邮箱', '简报'], emoji: '📧' },
    { keywords: ['monitor', 'watchdog', 'alert', 'alarm', '监控', '告警', '巡检'], emoji: '📡' },
    { keywords: ['reviewer', 'review', 'code review', 'audit', '审查', '审核', '审计'], emoji: '👀' },
    { keywords: ['manager', 'pm', 'project manager', '管理', '项目经理', '产品经理'], emoji: '📋' },
    { keywords: ['bot', 'automation', 'workflow', 'cron', '机器人', '自动化', '工作流'], emoji: '🤖' },
  ];

  for (const { keywords, emoji } of patterns) {
    if (keywords.some(kw => input.includes(kw))) {
      return emoji;
    }
  }

  // Character-based fallback: common Chinese/English name → emoji hints
  if (/财|帐|账|钱|fund|pay|cost|budget|price|expense/i.test(input)) return '💰';
  if (/写|文|笔|blog|post|article|write/i.test(input)) return '✍️';
  if (/画|图|美|视觉|visual|paint|draw/i.test(input)) return '🎨';
  if (/码|程|code|dev|build|engineer/i.test(input)) return '💻';
  if (/测|检|验|test|qa|quality/i.test(input)) return '🧪';
  if (/安|guard|protect|shield/i.test(input)) return '🛡️';
  if (/教|学|课|train|learn|edu/i.test(input)) return '👩‍🏫';
  if (/数|统|计|chart|graph|report/i.test(input)) return '📊';
  if (/社|媒|social|media|post|share/i.test(input)) return '📣';
  if (/搜|查|找|search|find|query/i.test(input)) return '🔍';

  return '🤖';
}

export type AgentStatus = "idle" | "working" | "thinking" | "sleeping" | "error";

export interface AgentState {
  id: string;
  status: AgentStatus;
  currentTask?: string;
  model?: string;
  sessionCount?: number;
  totalTokens?: number;
  totalMessages?: number;
  lastActivity?: string;
  recentSessions?: Array<{ id: string; task: string; time: string }>;
  vibe?: string;
}
