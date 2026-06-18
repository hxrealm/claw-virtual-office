'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Expand, GripVertical, Minimize2 } from 'lucide-react';
import { OPC_CAMERA_PRESETS, PERSPECTIVES } from './opcOfficeConfig';
import type { OpcCameraPreset } from './opcOfficeConfig';
import { useTranslation } from '@/i18n/context';

interface PerspectiveSwitcherProps {
  currentPresetId: string;
  onSwitch: (preset: OpcCameraPreset) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void | Promise<void>;
}

const QUICK_PRESET_IDS = ['entrance', 'overview45', 'mainOffice'];
const DEFAULT_POSITION = { x: 0, y: 0 };

export default function PerspectiveSwitcher({
  currentPresetId,
  onSwitch,
  isFullscreen,
  onToggleFullscreen,
}: PerspectiveSwitcherProps) {
  const { t } = useTranslation();
  const rootRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{ startX: number; startY: number; originX: number; originY: number; moved: boolean } | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [dragOffset, setDragOffset] = useState(DEFAULT_POSITION);

  const quickPresets = useMemo(
    () => QUICK_PRESET_IDS.map((id) => PERSPECTIVES.find((item) => item.id === id)).filter(Boolean) as Array<(typeof PERSPECTIVES)[number]>,
    []
  );
  const currentPreset = useMemo(
    () => PERSPECTIVES.find((item) => item.id === currentPresetId) ?? quickPresets[0],
    [currentPresetId, quickPresets]
  );
  const remainingPresets = useMemo(
    () => PERSPECTIVES.filter((item) => !QUICK_PRESET_IDS.includes(item.id) && item.id !== currentPresetId),
    [currentPresetId]
  );
  const groupedPresets = useMemo(
    () => [...quickPresets, ...remainingPresets],
    [quickPresets, remainingPresets]
  );

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const dragState = dragStateRef.current;
      if (!dragState) return;

      const nextX = dragState.originX + event.clientX - dragState.startX;
      const nextY = dragState.originY + event.clientY - dragState.startY;
      if (Math.abs(nextX - dragState.originX) > 4 || Math.abs(nextY - dragState.originY) > 4) {
        dragState.moved = true;
      }
      setDragOffset({ x: nextX, y: nextY });
    };

    const handlePointerUp = () => {
      dragStateRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const tName = (id: string) => {
    const key = `perspective.${id}`;
    const value = t(key);
    return value === key ? id : value;
  };

  const handleSelect = (presetId: string) => {
    const preset = OPC_CAMERA_PRESETS[presetId];
    if (!preset) return;
    onSwitch(preset);
  };

  const handleContainerPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) {
      return;
    }

    dragStateRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  return (
    <div
      ref={rootRef}
      className="pointer-events-auto absolute right-4 top-1/2 z-[90]"
      style={{ transform: `translate(${dragOffset.x}px, calc(-50% + ${dragOffset.y}px))` }}
    >
      <div
        className="relative flex items-center gap-2 active:cursor-grabbing"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        <div
          className="flex cursor-grab flex-col items-center gap-2 rounded-[28px] border px-2 py-2 shadow-2xl"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0.05))',
            backgroundColor: 'var(--office-panel-bg-strong)',
            backdropFilter: 'blur(28px) saturate(1.1)',
            WebkitBackdropFilter: 'blur(28px) saturate(1.1)',
            borderColor: 'var(--office-panel-border)',
            boxShadow: 'var(--office-panel-shadow)',
          }}
          onPointerDown={handleContainerPointerDown}
        >
          <div
            className="flex h-7 w-7 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'rgba(255,255,255,0.04)',
              color: 'var(--office-panel-text-muted, rgba(255,255,255,0.55))',
            }}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </div>

          {quickPresets.map((item) => {
            const active = item.id === currentPresetId;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className="group relative flex h-12 w-12 items-center justify-center rounded-[18px] border transition-all duration-150 hover:-translate-y-0.5"
                style={{
                  borderColor: active ? 'var(--office-camera-active-border)' : 'var(--office-panel-border)',
                  background: active
                    ? 'linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0.08))'
                    : 'rgba(255,255,255,0.05)',
                  backgroundColor: active ? 'var(--office-camera-active)' : 'var(--office-panel-chip)',
                  color: active ? 'var(--office-accent)' : 'var(--office-panel-text)',
                  boxShadow: active ? 'inset 0 1px 0 rgba(255,255,255,0.16)' : 'none',
                }}
                title={tName(item.id)}
                aria-label={tName(item.id)}
              >
                <Icon className="h-4.5 w-4.5" strokeWidth={2} />
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => void onToggleFullscreen()}
            className="flex h-10 w-10 items-center justify-center rounded-[16px] border transition-transform duration-150 hover:-translate-y-0.5"
            style={{
              borderColor: 'var(--office-panel-border)',
              backgroundColor: 'var(--office-panel-chip)',
              color: 'var(--office-accent)',
            }}
            aria-label={isFullscreen ? t('office.exitFullscreen') : t('office.enterFullscreen')}
            title={isFullscreen ? t('office.exitFullscreen') : t('office.enterFullscreen')}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
          </button>
        </div>

        <div
          className={`absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 overflow-hidden transition-all duration-200 ${expanded ? 'max-w-[320px] opacity-100 translate-x-0' : 'pointer-events-none max-w-0 opacity-0 translate-x-2'}`}
        >
          <div
            className="rounded-[28px] border px-3 py-3"
            style={{
              minWidth: '296px',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.2), rgba(255,255,255,0.06))',
              backgroundColor: 'var(--office-panel-bg, rgba(0,0,0,0.42))',
              backdropFilter: 'blur(28px) saturate(1.12)',
              WebkitBackdropFilter: 'blur(28px) saturate(1.12)',
              borderColor: 'var(--office-panel-border, rgba(255,255,255,0.08))',
              boxShadow: '0 24px 60px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.12)',
            }}
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <div>
                <div
                  className="text-[11px] font-semibold"
                  style={{ color: 'var(--office-panel-text, white)' }}
                >
                  {tName(currentPresetId)}
                </div>
                <div
                  className="text-[10px]"
                  style={{ color: 'var(--office-panel-text-muted, rgba(255,255,255,0.58))' }}
                >
                  {groupedPresets.length} {t('office.cameraPresets')}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {groupedPresets.map((item) => {
                const active = item.id === currentPresetId;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className="flex min-w-[88px] flex-1 items-center gap-2 rounded-[18px] border px-2.5 py-2 text-left transition-all duration-150 hover:-translate-y-0.5"
                    style={{
                      borderColor: active ? 'var(--office-camera-active-border)' : 'var(--office-panel-border)',
                      background: active
                        ? 'linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0.06))'
                        : 'rgba(255,255,255,0.04)',
                      backgroundColor: active ? 'var(--office-camera-active)' : 'var(--office-panel-chip)',
                      color: active ? 'var(--office-panel-text)' : 'var(--office-panel-text-muted)',
                      boxShadow: active ? 'inset 0 1px 0 rgba(255,255,255,0.16)' : 'none',
                    }}
                    title={tName(item.id)}
                  >
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                      style={{
                        background: active ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.08)',
                        color: active ? 'var(--office-accent)' : 'var(--office-panel-text)',
                      }}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                    </div>
                    <span className="truncate text-[11px] font-medium">{tName(item.id)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
