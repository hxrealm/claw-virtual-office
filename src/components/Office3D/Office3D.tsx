'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useState, useEffect, useCallback, useMemo } from 'react';
import { AGENTS } from './agentsConfig';
import type { AgentConfig, AgentState } from './agentsConfig';
import Lights from './Lights';
import { officeThemes, type OfficeTheme } from './officeTheme';
import AgentPanel from './AgentPanel';
import AgentStatusBar from './AgentStatusBar';
import AgentListPanel from './AgentListPanel';
import LiveActivityPanel from './LiveActivityPanel';
import PerspectiveSwitcher from './PerspectiveSwitcher';
import FirstPersonControls from './FirstPersonControls';
import OpcScene from './OpcScene';
import {
  OPC_CAMERA_PRESETS,
  OPC_MAIN_EXECUTIVE_DESK_SLOT,
  OPC_MAIN_DESK_SLOTS,
  OPC_REGULAR_DESK_SLOTS,
  OPC_REST_SLOTS,
} from './opcOfficeConfig';
import type { OpcCameraPreset } from './opcOfficeConfig';

import { useIsMobile } from '@/hooks/useIsMobile';
import { useTranslation } from "@/i18n/context";

const OFFICE_RENDER_TICK_MS = 1000 / 30;
const OFFICE_CAMERA_QUERY_PARAM = 'officeCamera';
const OFFICE_QA_QUERY_PARAM = 'officeAvatarDebug';
const DEFAULT_OFFICE_CAMERA_PRESET_ID = 'entrance';
function getOfficeCameraPreset(presetId: string | null): OpcCameraPreset {
  return OPC_CAMERA_PRESETS[presetId || DEFAULT_OFFICE_CAMERA_PRESET_ID] || OPC_CAMERA_PRESETS[DEFAULT_OFFICE_CAMERA_PRESET_ID];
}

function isOfficeQaEnabled(search: string): boolean {
  return new URLSearchParams(search).get(OFFICE_QA_QUERY_PARAM) === '1';
}

function getOfficeCameraPresetFromWindow(): OpcCameraPreset {
  if (typeof window === 'undefined') {
    return OPC_CAMERA_PRESETS[DEFAULT_OFFICE_CAMERA_PRESET_ID];
  }

  if (!isOfficeQaEnabled(window.location.search)) {
    return OPC_CAMERA_PRESETS[DEFAULT_OFFICE_CAMERA_PRESET_ID];
  }

  const presetId = new URLSearchParams(window.location.search).get(OFFICE_CAMERA_QUERY_PARAM);
  return getOfficeCameraPreset(presetId);
}

function OfficeSceneTicker() {
  const { invalidate } = useThree();

  useEffect(() => {
    let intervalId: number | null = null;

    const stop = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const start = () => {
      if (document.hidden || intervalId !== null) {
        return;
      }

      intervalId = window.setInterval(() => {
        invalidate();
      }, OFFICE_RENDER_TICK_MS);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop();
        return;
      }

      invalidate();
      start();
    };

    invalidate();
    start();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [invalidate]);

  return null;
}

export default function Office3D({ theme = 'day' as OfficeTheme }: { theme?: OfficeTheme }) {
  const th = officeThemes[theme];
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [interactionModal, setInteractionModal] = useState<string | null>(null);
  const [controlMode] = useState<'orbit' | 'fps'>('orbit');
  const isMobile = useIsMobile();
  const { t } = useTranslation();
  const [officeCameraPreset, setOfficeCameraPreset] = useState<OpcCameraPreset>(() => getOfficeCameraPresetFromWindow());
  const [isFullscreenMode, setIsFullscreenMode] = useState(false);
  const [isOfficeQaMode, setIsOfficeQaMode] = useState<boolean>(() => (
    typeof window !== 'undefined' && isOfficeQaEnabled(window.location.search)
  ));

  const defaultState = (id: string): AgentState => ({
    id,
    status: 'idle',
  });

  const [configuredAgentIds, setConfiguredAgentIds] = useState<Set<string>>(new Set(AGENTS.map(a => a.id)));
  const [configuredAgentMeta, setConfiguredAgentMeta] = useState<Record<string, { name: string; emoji: string; color: string; avatar?: string | null }>>({});
  const [agentStates, setAgentStates] = useState<Record<string, AgentState>>(() => {
    const initial: Record<string, AgentState> = {};
    for (const agent of AGENTS) {
      initial[agent.id] = defaultState(agent.id);
    }
    return initial;
  });

  // Pre-compute an AGENTS lookup map for fast ID-based access
  const agentsById = new Map<string, AgentConfig>(AGENTS.map(a => [a.id, a]));

  // Compute visible agents: only show agents that are actually configured (from API).
  // Use hardcoded positions for matching IDs; override name with API-provided values.
  const visibleAgents: AgentConfig[] = (() => {
    const sortedIds = Array.from(configuredAgentIds);
    const unusedPositions = AGENTS.filter(a => !configuredAgentIds.has(a.id));
    let fallbackIdx = 0;

    return sortedIds.map(id => {
      const existing = agentsById.get(id);
      const meta = configuredAgentMeta[id];
      const apiName = meta?.name;

      if (existing) {
        if (!apiName && !meta?.emoji && !meta?.color && !meta?.avatar) return existing;
        return {
          ...existing,
          ...(apiName ? { name: apiName } : {}),
          ...(meta?.emoji ? { emoji: meta.emoji } : {}),
          ...(meta?.color ? { color: meta.color } : {}),
          ...(meta?.avatar ? { avatar: meta.avatar } : {}),
        };
      }

      const fallbackDesk = unusedPositions[fallbackIdx++];
      const pos = fallbackDesk
        ? {
            desk: fallbackDesk.deskPosition,
            seat: fallbackDesk.seatPosition,
            work: fallbackDesk.workPosition ?? fallbackDesk.seatPosition,
            table: fallbackDesk.tablePosition,
            face: fallbackDesk.faceDirection,
          }
        : {
            desk: [0, 0, 5.5] as [number, number, number],
            seat: [0, 0.62, 6.2] as [number, number, number],
            work: [0, 0.62, 6.2] as [number, number, number],
            table: [0, 0.6, 1.3] as [number, number, number],
            face: 0,
          };

      return {
        id,
        name: apiName || id,
        emoji: meta?.emoji || '🤖',
        avatar: meta?.avatar || undefined,
        deskPosition: pos.desk,
        seatPosition: pos.seat,
        workPosition: pos.work,
        tablePosition: pos.table,
        faceDirection: pos.face,
        color: meta?.color || '#666666',
        role: 'Agent',
        position: pos.desk,
      };
    });
  })();

 const allOfficeAgents: AgentConfig[] = useMemo(() => {
   const mainSlot = OPC_MAIN_EXECUTIVE_DESK_SLOT;
   const regularSlots = OPC_REGULAR_DESK_SLOTS;
   let regularSlotIndex = 0;

   return visibleAgents.map((agent) => {
     const isMain = agent.id === 'main';
     const slot = isMain
       ? mainSlot
       : regularSlots[Math.min(regularSlotIndex++, regularSlots.length - 1)];

     return {
       ...agent,
       seatCode: isMain ? undefined : String(regularSlotIndex),
       deskPosition: slot.deskPosition,
       seatPosition: slot.seatPosition,
       workPosition: slot.workPosition ?? slot.seatPosition,
       tablePosition: slot.tablePosition,
       faceDirection: slot.faceDirection,
       position: slot.deskPosition,
       isMain,
       scale: 1,
     };
   });
 }, [visibleAgents]);

 const opcAgents: AgentConfig[] = useMemo(() => {
   const mainSlot = OPC_MAIN_EXECUTIVE_DESK_SLOT;
   const regularSlots = OPC_REGULAR_DESK_SLOTS;
   const maxVisibleSleepingAgents = Math.min(12, OPC_REST_SLOTS.length);
   const mainAgent = allOfficeAgents.find((agent) => agent.id === 'main');
   const regularAgents = allOfficeAgents.filter((agent) => agent.id !== 'main');
   const statusPriority = (status: AgentState['status']) => {
     switch (status) {
       case 'working':
         return 0;
       case 'thinking':
         return 1;
       case 'error':
         return 2;
       case 'idle':
         return 3;
       case 'sleeping':
       default:
         return 4;
     }
   };

   const activeRegularAgents = regularAgents
     .filter((agent) => (agentStates[agent.id]?.status ?? 'idle') !== 'sleeping')
     .sort((left, right) => {
       const leftState = agentStates[left.id]?.status ?? 'idle';
       const rightState = agentStates[right.id]?.status ?? 'idle';
       return statusPriority(leftState) - statusPriority(rightState) || left.name.localeCompare(right.name);
     })
     .slice(0, regularSlots.length);

   const sleepingRegularAgents = regularAgents
     .filter((agent) => (agentStates[agent.id]?.status ?? 'idle') === 'sleeping')
     .sort((left, right) => left.name.localeCompare(right.name))
     .slice(0, maxVisibleSleepingAgents);

   const activeAssigned = activeRegularAgents.map((agent, index) => {
     const slot = regularSlots[index];
     return {
       ...agent,
       seatCode: String(index + 1),
       deskPosition: slot.deskPosition,
       seatPosition: slot.seatPosition,
       workPosition: slot.workPosition ?? slot.seatPosition,
       tablePosition: slot.tablePosition,
       faceDirection: slot.faceDirection,
       position: slot.deskPosition,
       scale: 1,
     };
   });

   const sleepingAssigned = sleepingRegularAgents.map((agent, index) => {
     const restSlot = OPC_REST_SLOTS[index];
     const fallbackDeskSlot = regularSlots[index % regularSlots.length];
     return {
       ...agent,
       seatCode: undefined,
       deskPosition: fallbackDeskSlot.deskPosition,
       seatPosition: fallbackDeskSlot.seatPosition,
       workPosition: fallbackDeskSlot.workPosition ?? fallbackDeskSlot.seatPosition,
       tablePosition: fallbackDeskSlot.tablePosition,
       restPosition: restSlot.position,
       restRotation: restSlot.rotation,
       restPose: restSlot.pose,
       faceDirection: fallbackDeskSlot.faceDirection,
         position: restSlot.position,
         scale: 1,
       };
   });

   const mainAssigned = mainAgent
     ? [{
         ...mainAgent,
         seatCode: undefined,
         deskPosition: mainSlot.deskPosition,
         seatPosition: mainSlot.seatPosition,
         workPosition: mainSlot.workPosition ?? mainSlot.seatPosition,
         tablePosition: mainSlot.tablePosition,
         faceDirection: mainSlot.faceDirection,
         position: mainSlot.deskPosition,
         isMain: true,
         scale: 1,
       }]
     : [];

   return [...activeAssigned, ...sleepingAssigned, ...mainAssigned];
  }, [agentStates, allOfficeAgents]);

  const fetchAgentStates = useCallback(async () => {
    try {
      const res = await fetch('/api/office');
      if (!res.ok) return;
      const data = await res.json();
      if (!data.agents || !Array.isArray(data.agents)) return;

      // Track which agent IDs are actually configured and their metadata
      const apiIds = new Set<string>();
      const apiMeta: Record<string, { name: string; emoji: string; color: string; avatar?: string | null }> = {};
      for (const a of data.agents) {
        if (a.id) {
          apiIds.add(a.id);
          apiMeta[a.id] = {
            name: a.name || a.id,
            emoji: a.emoji || '🤖',
            color: a.color || '#666666',
            avatar: a.avatar || null,
          };
        }
      }
      setConfiguredAgentIds(prev => {
        if (prev.size === apiIds.size && [...prev].every(id => apiIds.has(id))) return prev;
        return apiIds;
      });
      setConfiguredAgentMeta(prev => {
        // Only update if values actually changed
        const keys = Object.keys(apiMeta);
        if (keys.length === Object.keys(prev).length
          && keys.every(k =>
            prev[k]?.name === apiMeta[k].name
            && prev[k]?.emoji === apiMeta[k].emoji
            && prev[k]?.color === apiMeta[k].color
            && prev[k]?.avatar === apiMeta[k].avatar
          )
        ) return prev;
        return apiMeta;
      });

      setAgentStates(prev => {
        const next = { ...prev };
        for (const a of data.agents) {
          const id = a.id;
          if (!id) continue;
          let status: 'working' | 'thinking' | 'idle' | 'sleeping' | 'error' = 'idle';
          if (a.status === 'working' || a.isActive) {
            status = 'working';
          } else if (a.status === 'sleeping') {
            status = 'sleeping';
          } else if (a.status === 'idle') {
            status = 'idle';
          }

          next[id] = {
            id,
            status,
            currentTask: a.currentTask || '',
            model: a.model || prev[id]?.model,
            sessionCount: a.sessionCount ?? prev[id]?.sessionCount,
            totalTokens: a.totalTokens ?? prev[id]?.totalTokens,
            lastActivity: a.lastSeen ? new Date(a.lastSeen).toISOString() : prev[id]?.lastActivity,
            recentSessions: a.recentSessions ?? prev[id]?.recentSessions,
            vibe: a.vibe || prev[id]?.vibe,
          };
        }
        return next;
      });
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    const syncOfficeCameraPreset = () => {
      const nextIsOfficeQaMode = isOfficeQaEnabled(window.location.search);
      const nextPreset = getOfficeCameraPresetFromWindow();

      setIsOfficeQaMode(prevIsOfficeQaMode => (
        prevIsOfficeQaMode === nextIsOfficeQaMode ? prevIsOfficeQaMode : nextIsOfficeQaMode
      ));
      setOfficeCameraPreset(prevPreset => (
        prevPreset.id === nextPreset.id ? prevPreset : nextPreset
      ));
    };

    syncOfficeCameraPreset();
    window.addEventListener('popstate', syncOfficeCameraPreset);

    return () => {
      window.removeEventListener('popstate', syncOfficeCameraPreset);
    };
  }, []);

  useEffect(() => {
    const initialFetch = window.setTimeout(() => {
      void fetchAgentStates();
    }, 0);
    const interval = window.setInterval(() => {
      void fetchAgentStates();
    }, 500);

    return () => {
      window.clearTimeout(initialFetch);
      window.clearInterval(interval);
    };
  }, [fetchAgentStates]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreenMode(document.fullscreenElement?.classList.contains('office-3d-root') ?? false);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleDeskClick = (agentId: string) => {
    setSelectedAgent(agentId);
  };

  const handleClosePanel = () => {
    setSelectedAgent(null);
  };

  const handleCloseModal = () => setInteractionModal(null);

  const handleSwitchPerspective = (preset: OpcCameraPreset) => {
    setOfficeCameraPreset(preset);
  };

  const handleToggleFullscreen = async () => {
    if (typeof document === 'undefined') return;

    const root = document.querySelector('.office-3d-root') as HTMLElement | null;

    if (isFullscreenMode) {
      setIsFullscreenMode(false);
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => undefined);
      }
      return;
    }

    setIsFullscreenMode(true);
    if (root?.requestFullscreen) {
      await root.requestFullscreen().catch(() => undefined);
    }
  };

  const rootOffsetClass = isMobile || isFullscreenMode ? 'left-0' : 'left-[68px]';
  const rootPaddingClass = isMobile && !isFullscreenMode ? 'pb-16' : '';

  return (
    <div className={`office-3d-root fixed top-0 bottom-0 right-0 z-0 ${rootOffsetClass} ${rootPaddingClass}`} style={{ backgroundColor: th.background }} suppressHydrationWarning>
      <Canvas
        key={`office-canvas-${officeCameraPreset.id}`}
        camera={officeCameraPreset.camera}
        shadows
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false, powerPreference: "low-power" }}
        performance={{ min: 0.5, max: 1 }}
        frameloop="demand"
        style={{ width: '100%', height: '100%' }}
      >
        {isOfficeQaMode ? <OfficeSceneTicker /> : null}
        <color attach="background" args={[th.background]} />

        <Suspense fallback={
          <mesh>
            <boxGeometry args={[2, 2, 2]} />
            <meshStandardMaterial color="orange" />
          </mesh>
        }>
          <Lights theme={theme} />
          <OpcScene
            theme={theme}
            agents={opcAgents}
            agentStates={agentStates}
            selectedAgent={selectedAgent}
            onDeskClick={handleDeskClick}
          />

          {controlMode === 'orbit' || isMobile ? (
            <OrbitControls
              key={`office-orbit-controls-${officeCameraPreset.id}`}
              enableDamping
              dampingFactor={0.05}
              minDistance={5}
              maxDistance={65}
              maxPolarAngle={Math.PI / 2.2}
              target={officeCameraPreset.orbitTarget}
              touches={{ ONE: 0, TWO: 2 }}
            />
          ) : (
            <FirstPersonControls moveSpeed={5} />
          )}
        </Suspense>
      </Canvas>

      {!isMobile && (
        <>
          {!isFullscreenMode && !selectedAgent ? (
            <div className="pointer-events-auto absolute top-4 right-4 z-[80]">
              <LiveActivityPanel />
            </div>
          ) : null}
          <PerspectiveSwitcher
            currentPresetId={officeCameraPreset.id}
            onSwitch={handleSwitchPerspective}
            isFullscreen={isFullscreenMode}
            onToggleFullscreen={() => void handleToggleFullscreen()}
          />
        </>
      )}

      {/* Agent detail panel */}
      {selectedAgent && opcAgents.some(a => a.id === selectedAgent) && (
        <AgentPanel
          agent={allOfficeAgents.find(a => a.id === selectedAgent) ?? opcAgents.find(a => a.id === selectedAgent)!}
          state={agentStates[selectedAgent] ?? defaultState(selectedAgent)}
          onClose={handleClosePanel}
        />
      )}

      {/* Left Agent List Panel - hidden on mobile */}
      {!isMobile && !isFullscreenMode && (
        <AgentListPanel
          agents={allOfficeAgents}
          agentStates={agentStates}
          selectedAgent={selectedAgent}
          onSelectAgent={handleDeskClick}
        />
      )}

      {/* Bottom Agent Status Bar */}
      {!isFullscreenMode ? (
        <AgentStatusBar
          agents={allOfficeAgents}
          agentStates={agentStates}
          selectedAgent={selectedAgent}
          onSelectAgent={handleDeskClick}
        />
      ) : null}

      {/* Object interaction modal */}
      {interactionModal && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-yellow-500 rounded-lg p-8 max-w-2xl w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-yellow-400">
                {interactionModal === 'memory' && t("office.reports")}
                {interactionModal === 'roadmap' && t("office.roadmap")}
                {interactionModal === 'energy' && t("office.energy")}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-white text-3xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="text-gray-300 space-y-4">
              {interactionModal === 'memory' && (
                <>
                  <p className="text-lg">{t("office.browseMemory")}</p>
                  <div className="bg-gray-800 p-4 rounded border border-gray-700">
                    <p className="text-sm text-gray-400 mb-2">{t("office.quickLinks")}</p>
                    <ul className="space-y-2">
                      <li><a href="/memory" className="text-yellow-400 hover:underline">{t("office.openReports")}</a></li>
                      <li><a href="/files" className="text-yellow-400 hover:underline">{t("office.openFiles")}</a></li>
                    </ul>
                  </div>
                </>
              )}
              {interactionModal === 'roadmap' && (
                <>
                  <p className="text-lg">{t("office.roadmapPanel")}</p>
                  <div className="bg-gray-800 p-4 rounded border border-gray-700">
                    <p className="text-sm text-gray-400 mb-2">{t("office.currentPhase")}</p>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2">
                        <span className="text-green-400">✓</span>
                        <span>{t("office.phase0")}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-yellow-400">●</span>
                        <span>{t("office.phase8")}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-gray-500">○</span>
                        <span>{t("office.phase2")}</span>
                      </li>
                    </ul>
                  </div>
                </>
              )}
              {interactionModal === 'energy' && (
                <>
                  <p className="text-lg">{t("office.energyPanel")}</p>
                  <div className="bg-gray-800 p-4 rounded border border-gray-700 space-y-3">
                    <div>
                      <p className="text-sm text-gray-400">{t("office.todayTokens")}</p>
                      <p className="text-2xl font-bold text-yellow-400">47,000</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">{t("office.activeAgents")}</p>
                      <p className="text-2xl font-bold text-green-400">3 / 6</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">{t("office.systemUptime")}</p>
                      <p className="text-2xl font-bold text-blue-400">12h 34m</p>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={handleCloseModal}
              className="mt-6 w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 rounded transition-colors"
            >
              {t("office.close")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
