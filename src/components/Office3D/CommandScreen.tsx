'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import { Box, Text } from '@react-three/drei';
import { isOfficeDark } from './officeTheme';
import { opcThemes, type OpcOfficeTheme } from './opcOfficeConfig';

const FRAME_WIDTH = 9.5;
const FRAME_HEIGHT = 3.35;
const PANEL_WIDTH = 9.06;
const PANEL_HEIGHT = 2.95;
const DESIGN_WIDTH = 1920;
const DESIGN_HEIGHT = 1080;

type OfficeAgent = {
  id: string;
  name: string;
  isActive: boolean;
  status: 'working' | 'idle' | 'sleeping';
  totalTokens: number;
};

type OfficeResponse = {
  agents?: OfficeAgent[];
  timestamp?: number;
};

type DashboardJob = {
  name: string;
  didRunToday: boolean;
  failures: number;
};

type DashboardResponse = {
  cron?: {
    jobs?: DashboardJob[];
    totalJobs?: number;
    ranToday?: number;
    totalFailures?: number;
  };
  timestamp?: string;
};

type SystemResponse = {
  system?: {
    uptimeFormatted?: string;
    hostname?: string;
    memory?: {
      total?: number;
      used?: number;
      free?: number;
    };
  };
  timestamp?: string;
};

type MonitorResponse = {
  cpu?: { usage?: number };
  ram?: { total?: number; used?: number };
  disk?: { percent?: number; free?: number };
  timestamp?: string;
};

type ActivityTrend = {
  day: string;
  count: number;
  success?: number;
  errors?: number;
};

type ActivitiesStatsResponse = {
  total?: number;
  today?: number;
  trend?: ActivityTrend[];
  hourly?: Array<{ hour: string; count: number }>;
};

type CostsResponse = {
  summary?: {
    today?: number;
    projected?: number;
  };
};

function sx(px: number) {
  return (px / DESIGN_WIDTH - 0.5) * PANEL_WIDTH;
}

function sy(py: number) {
  return (0.5 - py / DESIGN_HEIGHT) * PANEL_HEIGHT;
}

function sw(px: number) {
  return (px / DESIGN_WIDTH) * PANEL_WIDTH;
}

function sh(px: number) {
  return (px / DESIGN_HEIGHT) * PANEL_HEIGHT;
}

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('zh-CN').format(Math.round(value));
}

function formatCompactNumber(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }
  return formatNumber(value);
}

function formatCurrency(value: number) {
  return `¥${value.toFixed(value >= 100 ? 0 : 2)}`;
}

function getUsagePercent(used: number, total: number) {
  if (!total || total <= 0) return 0;
  return clampPercent((used / total) * 100);
}

function toLocalTimestamp(iso?: string | number) {
  if (!iso) return '--';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--';
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date).replace(/\//g, '-');
}

export default function CommandScreen({ theme }: { theme: OpcOfficeTheme }) {
  const [officeData, setOfficeData] = useState<OfficeResponse | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardResponse | null>(null);
  const [systemData, setSystemData] = useState<SystemResponse | null>(null);
  const [monitorData, setMonitorData] = useState<MonitorResponse | null>(null);
  const [activitiesData, setActivitiesData] = useState<ActivitiesStatsResponse | null>(null);
  const [costsData, setCostsData] = useState<CostsResponse | null>(null);
  const [nowLabel, setNowLabel] = useState(() => toLocalTimestamp(Date.now()));

  useEffect(() => {
    const syncClock = () => setNowLabel(toLocalTimestamp(Date.now()));
    syncClock();

    const now = new Date();
    const delayToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
    let intervalId: number | undefined;
    const timeout = window.setTimeout(() => {
      syncClock();
      intervalId = window.setInterval(syncClock, 60_000);
    }, delayToNextMinute);

    return () => {
      window.clearTimeout(timeout);
      if (intervalId) {
        window.clearInterval(intervalId);
      }
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const responses = await Promise.allSettled([
          fetch('/api/office', { cache: 'no-store' }),
          fetch('/api/dashboard', { cache: 'no-store' }),
          fetch('/api/system', { cache: 'no-store' }),
          fetch('/api/system/monitor', { cache: 'no-store' }),
          fetch('/api/activities/stats', { cache: 'no-store' }),
          fetch('/api/costs?timeframe=30d', { cache: 'no-store' }),
        ]);

        const readJson = async <T,>(result: PromiseSettledResult<Response>) => {
          if (result.status !== 'fulfilled' || !result.value.ok) return null;
          try {
            return await result.value.json() as T;
          } catch {
            return null;
          }
        };

        const [office, dashboard, system, monitor, activities, costs] = await Promise.all([
          readJson<OfficeResponse>(responses[0]),
          readJson<DashboardResponse>(responses[1]),
          readJson<SystemResponse>(responses[2]),
          readJson<MonitorResponse>(responses[3]),
          readJson<ActivitiesStatsResponse>(responses[4]),
          readJson<CostsResponse>(responses[5]),
        ]);

        if (!mounted) return;
        setOfficeData(office);
        setDashboardData(dashboard);
        setSystemData(system);
        setMonitorData(monitor);
        setActivitiesData(activities);
        setCostsData(costs);
      } catch {
        if (!mounted) return;
      }
    };

    void load();
    const interval = window.setInterval(load, 15000);

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const colors = opcThemes[theme];
  const dark = isOfficeDark(theme);
  const gridOpacity = dark ? 0.16 : 0.08;
  const panelGlow = dark ? 0.48 : 0.15;
  const ambientGlow = dark ? 1.25 : 0.28;
  const titleColor = dark ? colors.screen.title : '#0ea5e9';
  const subtitleColor = dark ? colors.screen.subtitle : '#0284c7';
  const panelBase = dark ? colors.screen.panel : '#031429';

  const screenData = useMemo(() => {
    const agents = officeData?.agents ?? [];
    const totalAgents = agents.length;
    const onlineAgents = agents.filter((agent) => agent.status !== 'sleeping').length;
    const activeAgents = agents.filter((agent) => agent.isActive || agent.status === 'working').length;
    const totalTokens = agents.reduce((sum, agent) => sum + (agent.totalTokens || 0), 0);

    const cron = dashboardData?.cron;
    const jobs = cron?.jobs ?? [];
    const jobBars = (jobs.length > 0 ? jobs : Array.from({ length: 7 }, (_, index) => ({
      name: `job-${index}`,
      didRunToday: false,
      failures: 0,
    }))).slice(0, 22);
    const taskBars = jobBars.map((job, index) => {
      const base = job.didRunToday ? 84 : 38;
      const height = Math.min(140, base + job.failures * 28 + (index % 4) * 12);
      return {
        label: job.name,
        value: height,
        warn: job.failures > 0,
      };
    });

    const cpuPercent = clampPercent(monitorData?.cpu?.usage ?? 0);
    const ramPercent = getUsagePercent(monitorData?.ram?.used ?? 0, monitorData?.ram?.total ?? 0);
    const diskPercent = clampPercent(monitorData?.disk?.percent ?? 0);

    return {
      statusRows: [
        { label: '正在运行', value: activeAgents > 0 ? '是' : '否', accent: true },
        { label: '在线员工', value: `${onlineAgents}/${totalAgents || '--'}` },
        { label: '异常任务', value: String(cron?.totalFailures ?? 0) },
      ],
      taskSummary: `${cron?.ranToday ?? 0}/${cron?.totalJobs ?? 0}`,
      taskBars,
      monitorRows: [
        { label: 'CPU', value: `${cpuPercent}%`, percent: cpuPercent },
        { label: '内存', value: `${ramPercent}%`, percent: ramPercent },
        { label: '磁盘', value: `${diskPercent}%`, percent: diskPercent },
      ],
      opsRows: [
        { label: '活动总量', value: formatNumber(activitiesData?.total ?? 0) },
        { label: '今日活动', value: formatNumber(activitiesData?.today ?? 0) },
        { label: 'Token 使用', value: formatCompactNumber(totalTokens) },
        { label: '成本消耗', value: formatCurrency(costsData?.summary?.today ?? 0) },
      ],
      headline: {
        ranToday: cron?.ranToday ?? 0,
        totalJobs: cron?.totalJobs ?? 0,
        failures: cron?.totalFailures ?? 0,
        activeAgents,
      },
      meta: {
        timestamp: nowLabel,
        uptime: systemData?.system?.uptimeFormatted || '--',
        online: onlineAgents > 0 ? 'OPC ONLINE' : 'OPC IDLE',
      },
    };
  }, [activitiesData, costsData, dashboardData, monitorData, nowLabel, officeData, systemData]);

  return (
    <group position={[0.0, 2.48, 7.28]} rotation={[0, Math.PI, 0]}>
      <Box args={[FRAME_WIDTH, FRAME_HEIGHT, 0.2]} castShadow>
        <meshStandardMaterial color={colors.screen.frame} roughness={0.52} metalness={0.25} />
      </Box>

      <Box args={[PANEL_WIDTH, PANEL_HEIGHT, 0.03]} position={[0, 0, 0.11]}>
        <meshStandardMaterial
          color={panelBase}
          emissive={colors.screen.glow}
          emissiveIntensity={panelGlow}
          roughness={0.35}
        />
      </Box>

      {Array.from({ length: 33 }, (_, ix) => {
        const x = -PANEL_WIDTH / 2 + sw(18) + ix * sw(58);
        return (
          <Box key={`grid-v-${ix}`} args={[sw(2), PANEL_HEIGHT - sh(18), 0.002]} position={[x, 0, 0.126]}>
            <meshStandardMaterial color={colors.screen.glow} emissive={colors.screen.glow} emissiveIntensity={0.05} transparent opacity={gridOpacity} />
          </Box>
        );
      })}
      {Array.from({ length: 18 }, (_, iy) => {
        const y = -PANEL_HEIGHT / 2 + sh(18) + iy * sh(56);
        return (
          <Box key={`grid-h-${iy}`} args={[PANEL_WIDTH - sw(24), sh(2), 0.002]} position={[0, y, 0.126]}>
            <meshStandardMaterial color={colors.screen.glow} emissive={colors.screen.glow} emissiveIntensity={0.04} transparent opacity={gridOpacity * 0.85} />
          </Box>
        );
      })}

      <Text position={[sx(1088), sy(178), 0.14]} fontSize={sh(72)} color={titleColor} anchorX="center" anchorY="middle">
        TONY OPC 指挥大屏
      </Text>
      <Text position={[sx(1088), sy(236), 0.14]} fontSize={sh(28)} color={subtitleColor} anchorX="center" anchorY="middle">
        TONY OPC Command Screen
      </Text>
      <Box args={[sw(460), sh(2), 0.004]} position={[sx(1088), sy(282), 0.14]}>
        <meshStandardMaterial color={colors.screen.glow} emissive={colors.screen.glow} emissiveIntensity={0.32} transparent opacity={0.7} />
      </Box>

      <group position={[sx(1088), sy(318), 0.14]}>
        {[
          { id: 'timestamp', text: screenData.meta.timestamp, size: 26, y: 0 },
          { text: `运行时长 ${screenData.meta.uptime}`, size: 18, y: 34 },
          { text: screenData.meta.online, size: 16, y: 66 },
        ].map((item, index) => (
          <Text
            key={`meta-${'id' in item ? item.id : index}`}
            position={[0, -sh(item.y), 0]}
            fontSize={sh(item.size)}
            color={index === 2 ? colors.screen.metricAccent : colors.screen.label}
            anchorX="center"
            anchorY="middle"
          >
            {item.text}
          </Text>
        ))}
      </group>

      <group position={[0, sy(624), 0.13]}>
        <group position={[sx(300), 0, 0.02]}>
          <Text position={[0, sh(0), 0]} fontSize={sh(24)} color={colors.screen.label} anchorX="center" anchorY="middle">
            系统状态
          </Text>
          {screenData.statusRows.map((row, index) => (
            <Fragment key={`status-fixed-${row.label}`}>
              <Text position={[sw(-82), sh(-42 - index * 58), 0]} fontSize={sh(index === 0 ? 21 : 19)} color={colors.screen.metric} anchorX="left" anchorY="middle">
                {row.label}
              </Text>
              <Text position={[sw(82), sh(-42 - index * 58), 0]} fontSize={sh(index === 0 ? 22 : 20)} color={index === 0 ? colors.screen.metricAccent : colors.screen.label} anchorX="right" anchorY="middle">
                {row.value}
              </Text>
            </Fragment>
          ))}
        </group>

        <group position={[sx(660), 0, 0.03]}>
          <Text position={[0, sh(0), 0]} fontSize={sh(24)} color={colors.screen.label} anchorX="center" anchorY="middle">
            今日任务
          </Text>
          <Text position={[0, sh(-28), 0]} fontSize={sh(16)} color={colors.screen.metricAccent} anchorX="center" anchorY="middle">
            {screenData.headline.ranToday}/{screenData.headline.totalJobs}
          </Text>

          {Array.from({ length: 22 }, (_, i) => {
            const item = screenData.taskBars[i] ?? { value: 26, warn: false };
            return (
              <Box key={`main-band-bars-${i}`} args={[sw(7), sh(item.value * 0.34), 0.004]} position={[sw(-116 + i * 11), sh(-102 + (item.value * 0.34) / 2), 0]}>
                <meshStandardMaterial color={item.warn ? '#ff8a4c' : colors.screen.metric} emissive={item.warn ? '#ff8a4c' : colors.screen.metric} emissiveIntensity={0.48} />
              </Box>
            );
          })}
          {[0, 1, 2, 3, 4].map((i) => (
            <Box key={`task-dot-${i}`} args={[sw(10), sw(10), 0.004]} position={[sw(-68 + i * 34), sh(-48 - (i % 2) * 8), 0.004]}>
              <meshStandardMaterial color={titleColor} emissive={titleColor} emissiveIntensity={0.86} />
            </Box>
          ))}
          <Text position={[0, sh(-146), 0]} fontSize={sh(14)} color={colors.screen.label} anchorX="center" anchorY="middle">
            异常 {screenData.headline.failures} · 活跃 {screenData.headline.activeAgents}
          </Text>
        </group>

        <group position={[sx(1140), 0, 0.02]}>
          <Text position={[0, sh(0), 0]} fontSize={sh(24)} color={colors.screen.label} anchorX="center" anchorY="middle">
            系统监控
          </Text>
          {screenData.monitorRows.map((row, index) => {
            const trackWidth = 88;
            const fillWidth = Math.max(12, Math.min(trackWidth, (row.percent / 100) * trackWidth));
            return (
              <Fragment key={`monitor-fixed-${row.label}`}>
                <Text position={[sw(-104), sh(-42 - index * 58), 0]} fontSize={sh(17)} color={colors.screen.metric} anchorX="left" anchorY="middle">
                  {row.label}
                </Text>
                <Box args={[sw(trackWidth), sh(8), 0.004]} position={[sw(-10), sh(-48 - index * 58), 0]}>
                  <meshStandardMaterial color={dark ? '#14355b' : '#1e3a5c'} transparent opacity={0.82} />
                </Box>
                <Box args={[sw(fillWidth), sh(8), 0.004]} position={[sw(-54 + fillWidth / 2), sh(-48 - index * 58), 0.004]}>
                  <meshStandardMaterial color={titleColor} emissive={titleColor} emissiveIntensity={0.65} />
                </Box>
                <Text position={[sw(118), sh(-48 - index * 58), 0]} fontSize={sh(16)} color={colors.screen.metricAccent} anchorX="right" anchorY="middle">
                  {row.value}
                </Text>
              </Fragment>
            );
          })}
        </group>

        <group position={[sx(1500), 0, 0.02]}>
          <Text position={[0, sh(0), 0]} fontSize={sh(24)} color={colors.screen.label} anchorX="center" anchorY="middle">
            运营数据
          </Text>
          {screenData.opsRows.map((row, index) => (
            <Fragment key={`ops-fixed-${row.label}`}>
              <Text position={[sw(-78), sh(-42 - index * 40), 0]} fontSize={sh(14)} color={colors.screen.metric} anchorX="left" anchorY="middle">
                {row.label}
              </Text>
              <Text position={[sw(78), sh(-42 - index * 40), 0]} fontSize={sh(15)} color={colors.screen.metricAccent} anchorX="right" anchorY="middle">
                {row.value}
              </Text>
            </Fragment>
          ))}
        </group>
      </group>

      <pointLight position={[0, 0, 1.4]} color={colors.screen.glow} intensity={ambientGlow} distance={10} />
    </group>
  );
}
