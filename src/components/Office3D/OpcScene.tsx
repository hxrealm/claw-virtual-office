'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import type { AgentConfig, AgentState } from './agentsConfig';
import AgentDesk from './AgentDesk';
import AgentAvatar from './AgentAvatar';
import VoxelChair from './VoxelChair';
import VoxelMonitor from './VoxelMonitor';
import VoxelAvatar from './VoxelAvatar';
import CommandScreen from './CommandScreen';
import { isOfficeDark } from './officeTheme';
import {
  OPC_OFFICE_DIMENSIONS,
  OPC_MAIN_DESK_SLOTS,
  OPC_OUTSOURCING_DESKS,
  OPC_ROOMS,
  opcThemes,
  type OpcOfficeTheme,
} from './opcOfficeConfig';

const SHOW_MAIN_OFFICE_LIGHT_STRIPS = false;
const OFFICE_AVATAR_DEBUG_QUERY_PARAM = 'officeAvatarDebug';

type OfficeAvatarDebugEntry = {
  id: string;
  status: AgentState['status'];
  currentPosition: { x: number; y: number; z: number };
  targetPosition: { x: number; y: number; z: number };
  rotationY: number;
  sleepPose: AgentConfig['restPose'] | 'sit';
  isSleeping: boolean;
};

declare global {
  interface Window {
    __officeAvatarDebug?: {
      avatars: Record<string, OfficeAvatarDebugEntry>;
      updatedAt: number;
    };
  }
}

interface OpcSceneProps {
  theme: OpcOfficeTheme;
  agents: AgentConfig[];
  agentStates: Record<string, AgentState>;
  selectedAgent: string | null;
  onDeskClick: (id: string) => void;
}

function MainExecutiveDesk({
  agent,
  state,
  isSelected,
  onClick,
  theme,
}: {
  agent: AgentConfig;
  state: AgentState;
  isSelected: boolean;
  onClick: () => void;
  theme: OpcOfficeTheme;
}) {
  const colors = opcThemes[theme];
  const dark = isOfficeDark(theme);
  const deskColor = colors.furniture.deskWood;
  const chairColor = colors.furniture.deskSeat;
  const accentColor = isSelected ? agent.color : deskColor;

  return (
    <group position={agent.deskPosition}>
      <mesh
        position={[0, 0.75, 0]}
        castShadow
        receiveShadow
        onClick={onClick}
      >
        <boxGeometry args={[2.8, 0.1, 1.5]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={isSelected ? agent.color : '#000000'}
          emissiveIntensity={isSelected ? 0.16 : 0}
        />
      </mesh>

      <group position={[0, 0.84, -0.02]} rotation={[0, 0, 0]} onClick={onClick}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.12, 0.04, 0.72]} />
          <meshStandardMaterial color={dark ? '#3f4652' : '#c7ccd4'} roughness={0.26} metalness={0.42} />
        </mesh>
        <mesh position={[0, 0.035, -0.12]} castShadow>
          <boxGeometry args={[1.0, 0.02, 0.4]} />
          <meshStandardMaterial color={dark ? '#1f2937' : '#e5e7eb'} roughness={0.38} metalness={0.12} />
        </mesh>
        {[-0.32, -0.16, 0, 0.16, 0.32].map((x) => (
          <mesh key={`main-laptop-key-${x}`} position={[x, 0.055, -0.16]} castShadow>
            <boxGeometry args={[0.08, 0.012, 0.045]} />
            <meshStandardMaterial color={dark ? '#0f172a' : '#64748b'} roughness={0.44} />
          </mesh>
        ))}
        <mesh position={[0, 0.056, 0.1]} castShadow>
          <boxGeometry args={[0.26, 0.012, 0.15]} />
          <meshStandardMaterial color={dark ? '#111827' : '#d1d5db'} roughness={0.32} />
        </mesh>
        <group position={[0, 0.38, -0.42]} rotation={[-0.28, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.0, 0.62, 0.045]} />
            <meshStandardMaterial color={dark ? '#1f2937' : '#374151'} roughness={0.3} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[0.86, 0.48, 0.012]} />
            <meshStandardMaterial
              color={dark ? '#0b1f3a' : '#10284d'}
              emissive="#3b82f6"
              emissiveIntensity={dark ? 0.44 : 0.32}
              roughness={0.22}
            />
          </mesh>
        </group>
      </group>

      <group scale={2}>
        <VoxelChair
          position={[0, 0, 0.28]}
          rotation={[0, Math.PI, 0]}
          color={chairColor}
        />
      </group>

      {[-1.2, 1.2].map((x) =>
        [-0.55, 0.55].map((z) => (
          <mesh key={`main-desk-leg-${x}-${z}`} position={[x, 0.35, z]} castShadow>
            <boxGeometry args={[0.05, 0.7, 0.05]} />
            <meshStandardMaterial color={colors.furniture.metal} />
          </mesh>
        ))
      )}

      {isSelected ? (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.8, 32]} />
          <meshBasicMaterial color={agent.color} transparent opacity={0.28} />
        </mesh>
      ) : null}
    </group>
  );
}

function SleepingRouteDebugLayer({ entries }: { entries: OfficeAvatarDebugEntry[] }) {
  return (
    <group>
      {entries.map((entry) => {
        const dx = entry.targetPosition.x - entry.currentPosition.x;
        const dz = entry.targetPosition.z - entry.currentPosition.z;
        const routeLength = Math.max(0.1, Math.hypot(dx, dz));

        return (
          <group key={`sleep-debug-${entry.id}`}>
            <mesh position={[entry.currentPosition.x, entry.currentPosition.y + 0.12, entry.currentPosition.z]}>
              <sphereGeometry args={[0.08]} />
              <meshBasicMaterial color="#22c55e" />
            </mesh>
            <mesh position={[entry.targetPosition.x, entry.targetPosition.y + 0.12, entry.targetPosition.z]}>
              <sphereGeometry args={[0.08]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
            <mesh
              position={[
                (entry.currentPosition.x + entry.targetPosition.x) / 2,
                (entry.currentPosition.y + entry.targetPosition.y) / 2 + 0.08,
                (entry.currentPosition.z + entry.targetPosition.z) / 2,
              ]}
              rotation={[0, Math.atan2(dx, dz), 0]}
            >
              <boxGeometry args={[0.04, 0.04, routeLength]} />
              <meshBasicMaterial color="#f59e0b" transparent opacity={0.78} />
            </mesh>
            <Text
              position={[entry.currentPosition.x, entry.currentPosition.y + 0.34, entry.currentPosition.z]}
              fontSize={0.12}
              color="#0f172a"
              anchorX="center"
              anchorY="middle"
            >
              {`${entry.id}: sleeping`}
            </Text>
          </group>
        );
      })}
    </group>
  );
}

function RoomShell({
  x,
  z,
  width,
  depth,
  wallSides = [],
  wallColor,
}: {
  x: number;
  z: number;
  width: number;
  depth: number;
  wallSides?: Array<'north' | 'south' | 'east' | 'west'>;
  wallColor: string;
}) {
  const h = OPC_OFFICE_DIMENSIONS.height;
  const t = OPC_OFFICE_DIMENSIONS.wallThickness;
  const isMainOffice = width > 8.5 && depth > 7.5;
  const southWallHeight = isMainOffice ? 0.78 : h;

  return (
    <group>
      {wallSides.includes('north') ? (
        <mesh position={[x, h / 2, z + depth / 2]}>
          <boxGeometry args={[width + t, h, t]} />
          <meshStandardMaterial color={wallColor} roughness={0.92} />
        </mesh>
      ) : null}
      {wallSides.includes('south') ? (
        <mesh position={[x, southWallHeight / 2, z - depth / 2]}>
          <boxGeometry args={[width + t, southWallHeight, t]} />
          <meshStandardMaterial color={wallColor} roughness={0.92} />
        </mesh>
      ) : null}
      {wallSides.includes('east') ? (
        <mesh position={[x + width / 2, h / 2, z]}>
          <boxGeometry args={[t, h, depth + t]} />
          <meshStandardMaterial color={wallColor} roughness={0.92} />
        </mesh>
      ) : null}
      {wallSides.includes('west') ? (
        <mesh position={[x - width / 2, h / 2, z]}>
          <boxGeometry args={[t, h, depth + t]} />
          <meshStandardMaterial color={wallColor} roughness={0.92} />
        </mesh>
      ) : null}
    </group>
  );
}

function RoomTrim({
  x,
  z,
  width,
  depth,
  wallSides = [],
  color,
}: {
  x: number;
  z: number;
  width: number;
  depth: number;
  wallSides?: Array<'north' | 'south' | 'east' | 'west'>;
  color: string;
}) {
  const y = OPC_OFFICE_DIMENSIONS.height + 0.02;
  const t = 0.08;

  return (
    <group>
      {wallSides.includes('north') ? (
        <mesh position={[x, y, z + depth / 2]}>
          <boxGeometry args={[width + 0.14, t, t]} />
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
      ) : null}
      {wallSides.includes('south') ? (
        <mesh position={[x, y, z - depth / 2]}>
          <boxGeometry args={[width + 0.14, t, t]} />
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
      ) : null}
      {wallSides.includes('east') ? (
        <mesh position={[x + width / 2, y, z]}>
          <boxGeometry args={[t, t, depth + 0.14]} />
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
      ) : null}
      {wallSides.includes('west') ? (
        <mesh position={[x - width / 2, y, z]}>
          <boxGeometry args={[t, t, depth + 0.14]} />
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
      ) : null}
    </group>
  );
}

function CeilingLightStrip({
  position,
  length,
  theme,
}: {
  position: [number, number, number];
  length: number;
  theme: OpcOfficeTheme;
}) {
  const colors = opcThemes[theme];
  const isNight = isOfficeDark(theme);

  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[length, 0.08, 0.18]} />
        <meshStandardMaterial color={isNight ? colors.wall.outer : colors.wall.trim} roughness={0.24} metalness={0.18} />
      </mesh>
      <mesh position={[0, -0.045, 0]}>
        <boxGeometry args={[length - 0.12, 0.02, 0.12]} />
        <meshStandardMaterial
          color={isNight ? colors.wall.glass : '#ffffff'}
          emissive={isNight ? colors.screen.glow : '#fff7cc'}
          emissiveIntensity={isNight ? 0.85 : 0.18}
          roughness={0.08}
        />
      </mesh>
      <pointLight
        position={[0, -0.12, 0]}
        color={isNight ? colors.screen.glow : '#fff4c2'}
        intensity={isNight ? 0.42 : 0.14}
        distance={4.8}
      />
    </group>
  );
}

function DoorSign({
  position,
  rotationY = 0,
  titleZh,
  titleEn,
  theme,
}: {
  position: [number, number, number];
  rotationY?: number;
  titleZh: string;
  titleEn: string;
  theme: OpcOfficeTheme;
}) {
  const isNight = isOfficeDark(theme);
  const colors = opcThemes[theme];
  const supportColor = isNight ? '#cbd5e1' : '#94a3b8';
  const boardColor = isNight ? '#10243c' : '#17324d';
  const borderColor = isNight ? '#38bdf8' : '#2563eb';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.02, -0.08]} castShadow>
        <boxGeometry args={[0.16, 0.6, 0.06]} />
        <meshStandardMaterial color={supportColor} roughness={0.3} metalness={0.28} />
      </mesh>
      <mesh position={[0, 1.02, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[1.22, 0.72, 0.1]} />
        <meshStandardMaterial color={colors.wall.outer} roughness={0.28} metalness={0.24} />
      </mesh>
      <mesh position={[0, 1.02, 0.056]} castShadow>
        <boxGeometry args={[1.02, 0.52, 0.02]} />
        <meshStandardMaterial
          color={boardColor}
          emissive={isNight ? colors.screen.glow : '#7dd3fc'}
          emissiveIntensity={isNight ? 0.14 : 0.06}
          roughness={0.22}
        />
      </mesh>
      <mesh position={[0, 1.02, 0.041]} castShadow>
        <boxGeometry args={[1.06, 0.56, 0.01]} />
        <meshStandardMaterial color={borderColor} emissive={borderColor} emissiveIntensity={isNight ? 0.32 : 0.1} transparent opacity={0.95} />
      </mesh>
      <Text position={[0, 1.1, 0.075]} fontSize={0.18} color="#f8fafc" anchorX="center" anchorY="middle">
        {titleZh}
      </Text>
      <Text position={[0, 0.88, 0.075]} fontSize={0.1} color="#dbeafe" anchorX="center" anchorY="middle">
        {titleEn}
      </Text>
    </group>
  );
}

function OfficeDoor({
  position,
  rotationY = 0,
  swingDirection = -1,
  hingeSide = 'left',
  theme,
}: {
  position: [number, number, number];
  rotationY?: number;
  swingDirection?: -1 | 1;
  hingeSide?: 'left' | 'right';
  theme: OpcOfficeTheme;
}) {
  const isNight = isOfficeDark(theme);
  const colors = opcThemes[theme];
  const panelColor = isNight ? '#805431' : '#9a6536';
  const frameColor = isNight ? '#d8e4f2' : '#cbd5e1';
  const casingColor = isNight ? '#334155' : '#94a3b8';
  const glassColor = colors.wall.glass;
  const openAngle = swingDirection * (Math.PI / 2);
  const hingeOffset = hingeSide === 'left' ? -0.45 : 0.45;
  const doorCenter = hingeSide === 'left' ? 0.45 : -0.45;
  const handleX = hingeSide === 'left' ? 0.78 : -0.78;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.07, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 2.2, 0.22]} />
        <meshStandardMaterial color={casingColor} roughness={0.74} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <group position={[hingeOffset, 0, 0.03]} rotation={[0, openAngle, 0]}>
        <mesh position={[doorCenter, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 2.0, 0.1]} />
          <meshStandardMaterial color={panelColor} roughness={0.46} metalness={0.06} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
        </mesh>
        <mesh position={[doorCenter, 1.28, -0.056]} castShadow>
          <boxGeometry args={[0.48, 0.62, 0.018]} />
          <meshStandardMaterial
            color={glassColor}
            emissive={isNight ? colors.screen.glow : '#93c5fd'}
            emissiveIntensity={isNight ? 0.16 : 0.04}
            transparent
            opacity={isNight ? 0.52 : 0.64}
            roughness={0.18}
            polygonOffset polygonOffsetFactor={2} polygonOffsetUnits={2}
          />
        </mesh>
        <mesh position={[handleX, 0.98, -0.11]} castShadow>
          <boxGeometry args={[0.04, 0.22, 0.03]} />
          <meshStandardMaterial color={isNight ? '#fbbf24' : '#b45309'} roughness={0.24} metalness={0.52} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
        </mesh>
        <mesh position={[doorCenter, 1.05, -0.115]} castShadow>
          <boxGeometry args={[0.78, 1.72, 0.012]} />
          <meshStandardMaterial color={isNight ? '#ead7b7' : '#f7efe2'} roughness={0.5} transparent opacity={0.16} />
        </mesh>
      </group>
      {[-0.58, 0.58].map((x) => (
        <mesh key={`door-jamb-${x}`} position={[x, 1.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.12, 2.24, 0.2]} />
          <meshStandardMaterial color={frameColor} roughness={0.38} metalness={0.18} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
        </mesh>
      ))}
      <mesh position={[0, 2.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.28, 0.12, 0.2]} />
        <meshStandardMaterial color={frameColor} roughness={0.38} metalness={0.18} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <mesh position={[0, 0.035, 0]} receiveShadow>
        <boxGeometry args={[1.28, 0.06, 0.34]} />
        <meshStandardMaterial color={isNight ? '#475569' : '#94a3b8'} roughness={0.78} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
    </group>
  );
}

function OfficeDoors({ theme }: { theme: OpcOfficeTheme }) {
  return (
    <group>
      {/* East wing — move doorways toward each room's south end, closer to the corridor's lower side */}
      <OfficeDoor position={[5.5, 0, 1.95]} rotationY={-Math.PI / 2} swingDirection={-1} hingeSide="right" theme={theme} />
      <OfficeDoor position={[5.5, 0, -5.45]} rotationY={-Math.PI / 2} swingDirection={-1} hingeSide="right" theme={theme} />

      {/* West wing — same rule: openings should sit near the south edge of each room */}
      <OfficeDoor position={[-5.6, 0, 4.25]} rotationY={Math.PI / 2} swingDirection={1} hingeSide="left" theme={theme} />
      <OfficeDoor position={[-5.6, 0, -1.1]} rotationY={Math.PI / 2} swingDirection={1} hingeSide="left" theme={theme} />
      <OfficeDoor position={[-5.6, 0, -5.35]} rotationY={Math.PI / 2} swingDirection={1} hingeSide="left" theme={theme} />
    </group>
  );
}

function BrandWall({ theme }: { theme: OpcOfficeTheme }) {
  const isNight = isOfficeDark(theme);
  const colors = opcThemes[theme];

  return (
    <group position={[-6.5, 0, -4.0]}>
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 2.9, 3.8]} />
        <meshStandardMaterial color={colors.wall.outer} roughness={0.42} />
      </mesh>

      <group position={[0.08, 1.8, 0.1]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[-0.92, 0.08, 0]} castShadow>
          <boxGeometry args={[0.52, 0.52, 0.08]} />
          <meshStandardMaterial color={colors.wall.glass} roughness={0.22} emissive={colors.screen.glow} emissiveIntensity={isNight ? 0.5 : 0.12} />
        </mesh>
        <mesh position={[-0.92, 0.08, 0.05]} rotation={[0, 0, Math.PI / 4]} castShadow>
          <boxGeometry args={[0.2, 0.72, 0.04]} />
          <meshStandardMaterial color={isNight ? '#e2efff' : '#f8fbff'} roughness={0.2} />
        </mesh>
      </group>

      <group position={[0.08, 1.68, 1.45]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.08, 1.2, 0.72]} />
          <meshStandardMaterial color={colors.wall.trim} roughness={0.36} />
        </mesh>
      </group>
    </group>
  );
}

function MainOfficeFurniture({ theme }: { theme: OpcOfficeTheme }) {
  const isNight = isOfficeDark(theme);
  const palette = isNight
    ? {
        executiveDesk: '#6f4a27',
        deskAccent: '#bda58b',
        heroDisplay: '#4c63b6',
        paper: '#dbe2ea',
        device: '#9ca3af',
        plant: '#5d8f63',
        pedestal: '#4b5563',
        stem: '#355b39',
        leafA: '#548d5a',
        leafB: '#679f6d',
        deskTagBody: '#cfd7e3',
        deskTagText: '#0f172a',
        warmLight: '#ffd98f',
      }
    : {
        executiveDesk: '#8f5e31',
        deskAccent: '#d4c3ae',
        heroDisplay: '#6b46c1',
        paper: '#f3f4f6',
        device: '#d1d5db',
        plant: '#6aa36f',
        pedestal: '#6b7280',
        stem: '#3f7043',
        leafA: '#63a96a',
        leafB: '#79bc7f',
        deskTagBody: '#f5f5f4',
        deskTagText: '#111827',
        warmLight: '#ffd98f',
      };

  return (
    <group>
      {[
        [-4.84, 0, 2.48],
        [-4.84, 0, 2.84],
        [-4.84, 0, -0.22],
        [-4.84, 0, 0.14],
        [-4.84, 0, -3.02],
        [-4.84, 0, -2.66],
        [4.84, 0, 2.48],
        [4.84, 0, 2.84],
        [4.84, 0, -0.22],
        [4.84, 0, 0.14],
        [4.84, 0, -3.02],
        [4.84, 0, -2.66],
      ].map(([x, y, z], index) => (
        <group key={`pedestal-plant-${index}`} position={[x, y, z]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.32, 0.68, 0.32]} />
            <meshStandardMaterial color={palette.pedestal} roughness={0.84} />
          </mesh>
          <mesh position={[0, 0.8, 0]} castShadow>
            <boxGeometry args={[0.05, 0.17, 0.05]} />
            <meshStandardMaterial color={palette.stem} roughness={0.8} />
          </mesh>
          <mesh position={[0.08, 0.88, 0.02]} rotation={[0, 0, 0.4]} castShadow>
            <boxGeometry args={[0.15, 0.035, 0.08]} />
            <meshStandardMaterial color={palette.leafA} roughness={0.82} />
          </mesh>
          <mesh position={[-0.07, 0.91, -0.04]} rotation={[0, 0, -0.5]} castShadow>
            <boxGeometry args={[0.15, 0.035, 0.08]} />
            <meshStandardMaterial color={palette.leafB} roughness={0.82} />
          </mesh>
        </group>
      ))}

      {isNight ? (
        <>
          <pointLight position={[-2.5, 1.7, 3.1]} color={palette.warmLight} intensity={0.65} distance={3.2} />
          <pointLight position={[2.5, 1.7, 3.1]} color={palette.warmLight} intensity={0.65} distance={3.2} />
          <pointLight position={[5, 1.7, 0.7]} color={palette.warmLight} intensity={0.65} distance={3.2} />
        </>
      ) : null}
    </group>
  );
}

function OutsourcingZone({ theme }: { theme: OpcOfficeTheme }) {
  const colors = opcThemes[theme];

  return (
    <group>
      {OPC_OUTSOURCING_DESKS.map((desk, index) => (
        <group key={`outsource-desk-${index}`} position={desk}>
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[1, 0.08, 0.6]} />
            <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.72} />
          </mesh>
          <group rotation={[0, Math.PI, 0]}>
            <VoxelMonitor
              width={0.62}
              height={0.4}
              position={[0, 1.24, -0.15]}
              status="thinking"
              animate
            />
          </group>
          <group scale={1.35}>
            <VoxelChair
              position={[0, 0, -0.38]}
              rotation={[0, 0, 0]}
              color={colors.furniture.deskSeat}
            />
          </group>
        </group>
      ))}
    </group>
  );
}

function MeetingRoom({ theme }: { theme: OpcOfficeTheme }) {
  const colors = opcThemes[theme];
  const dark = isOfficeDark(theme);

  return (
    <group position={[8.0, 0, -3.5]}>
      {/* Floor */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[4.0, 0.04, 6.5]} />
        <meshStandardMaterial color={colors.furniture.deskSurface} roughness={0.95} />
      </mesh>

      {/* Central conference table */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.1, 4.8]} />
        <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.72} />
      </mesh>

      {/* Chairs — left side (6) */}
      {Array.from({ length: 6 }, (_, index) => (
        <mesh key={`meeting-chair-left-${index}`} position={[-0.9, 0.42, -1.85 + index * 0.74]} castShadow>
          <boxGeometry args={[0.36, 0.54, 0.36]} />
          <meshStandardMaterial color={colors.furniture.accentBlue} roughness={0.8} />
        </mesh>
      ))}
      {/* Chairs — right side (6) */}
      {Array.from({ length: 6 }, (_, index) => (
        <mesh key={`meeting-chair-right-${index}`} position={[0.9, 0.42, -1.85 + index * 0.74]} castShadow>
          <boxGeometry args={[0.36, 0.54, 0.36]} />
          <meshStandardMaterial color={colors.furniture.accentBlue} roughness={0.8} />
        </mesh>
      ))}
      {/* End chairs */}
      <mesh position={[0, 0.42, -2.55]} castShadow>
        <boxGeometry args={[0.38, 0.54, 0.38]} />
        <meshStandardMaterial color={colors.furniture.accentBlueSoft} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.42, 2.55]} castShadow>
        <boxGeometry args={[0.38, 0.54, 0.38]} />
        <meshStandardMaterial color={colors.furniture.accentBlueSoft} roughness={0.8} />
      </mesh>

      {/* Corner plants */}
      {[[-2.0, -2.45], [1.75, -2.45], [-2.0, 2.45], [1.75, 2.45]].map(([x, z], i) => (
        <mesh key={`meeting-plant-${i}`} position={[x, 0.32, z]} castShadow>
          <boxGeometry args={[0.32, 0.64, 0.32]} />
          <meshStandardMaterial color={colors.furniture.metal} roughness={0.82} />
        </mesh>
      ))}

      {/* Wall-mounted TV / presentation screen */}
      <mesh position={[0, 1.8, 2.5]} castShadow>
        <boxGeometry args={[2.4, 1.4, 0.06]} />
        <meshStandardMaterial
          color={colors.screen.frame}
          roughness={0.4}
          metalness={0.3}
        />
      </mesh>
      <mesh position={[0, 1.8, 2.46]}>
        <boxGeometry args={[2.1, 1.15, 0.01]} />
        <meshStandardMaterial
          color={colors.screen.panel}
          emissive={colors.screen.glow}
          emissiveIntensity={dark ? 0.35 : 0.12}
          roughness={0.25}
        />
      </mesh>

      {/* Conference speakerphone on table */}
      <mesh position={[0, 0.82, 0.8]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.04, 16]} />
        <meshStandardMaterial color={dark ? '#334155' : '#1e293b'} roughness={0.3} />
      </mesh>

      {/* Water bottles & docs on table */}
      {[[-0.3, 0.4], [0.3, 0.4], [0, -0.5], [-0.3, -0.8]].map(([x, z], i) => (
        <mesh key={`table-item-${i}`} position={[x, 0.79, z]} castShadow>
          <boxGeometry args={[0.08, 0.04, 0.12]} />
          <meshStandardMaterial color={i < 2 ? '#bae6fd' : '#fef3c7'} roughness={0.25} />
        </mesh>
      ))}

      {/* Ceiling pendant light */}
      <mesh position={[0, 2.7, 0]} castShadow>
        <boxGeometry args={[1.8, 0.04, 0.6]} />
        <meshStandardMaterial
          color={dark ? '#334155' : '#e2e8f0'}
          emissive={dark ? '#cfe8ff' : '#ffffff'}
          emissiveIntensity={dark ? 0.3 : 0.15}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>

    </group>
  );
}

function TeaBreakZone({ theme }: { theme: OpcOfficeTheme }) {
  const colors = opcThemes[theme];
  const dark = isOfficeDark(theme);

  return (
    <group position={[-8.0, 0, 5.5]}>
      {/* Back service cabinet against the north wall */}
      <mesh position={[0, 0.52, 1.36]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 1.04, 0.46]} />
        <meshStandardMaterial color={colors.furniture.deskSurface} roughness={0.66} />
      </mesh>
      <mesh position={[0, 1.18, 1.24]} castShadow receiveShadow>
        <boxGeometry args={[3.22, 0.08, 0.74]} />
        <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.68} />
      </mesh>

      {/* Main tea counter */}
      <mesh position={[0, 0.76, 0.5]} castShadow receiveShadow>
        <boxGeometry args={[3.05, 0.14, 0.86]} />
        <meshStandardMaterial color={colors.furniture.accentOrange} roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.06, 0.68]} castShadow receiveShadow>
        <boxGeometry args={[3.16, 0.14, 0.24]} />
        <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.74} />
      </mesh>

      {/* Counter supports */}
      {[-1.12, 0, 1.12].map((x) => (
        <mesh key={`tea-counter-leg-${x}`} position={[x, 0.37, 0.54]} castShadow>
          <boxGeometry args={[0.14, 0.74, 0.14]} />
          <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.78} />
        </mesh>
      ))}

      {/* Bar stools — aligned to the south side of the counter */}
      {[-1.0, 0, 1.0].map((x, index) => (
        <group key={`bar-stool-${index}`} position={[x, 0, -0.16]}>
          <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.12, 14]} />
            <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.64, 8]} />
            <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Coffee machine */}
      <mesh position={[-1.02, 1.36, 1.2]} castShadow>
        <boxGeometry args={[0.35, 0.28, 0.3]} />
        <meshStandardMaterial color={dark ? '#2d2d35' : '#3a3a42'} roughness={0.28} metalness={0.3} />
      </mesh>

      {/* Water dispenser */}
      <mesh position={[-1.42, 0.55, -1.02]} castShadow receiveShadow>
        <boxGeometry args={[0.44, 1.1, 0.44]} />
        <meshStandardMaterial color={dark ? '#dbe4ef' : '#ffffff'} roughness={0.22} />
      </mesh>
      <mesh position={[-1.42, 1.24, -1.02]} castShadow>
        <boxGeometry args={[0.34, 0.44, 0.34]} />
        <meshStandardMaterial
          color={colors.furniture.glass}
          transparent
          opacity={0.55}
          roughness={0.24}
        />
      </mesh>

      {/* Plant pot */}
      <mesh position={[1.34, 1.29, 1.18]} castShadow>
        <boxGeometry args={[0.22, 0.16, 0.22]} />
        <meshStandardMaterial color={colors.furniture.plant} roughness={0.78} />
      </mesh>

      {/* Cups on counter */}
      {[-0.26, 0.08, 0.42].map((x, i) => (
        <mesh key={`cup-${i}`} position={[x, 1.16, 0.72]} castShadow>
          <cylinderGeometry args={[0.05, 0.04, 0.09, 8]} />
          <meshStandardMaterial color={i === 0 ? '#fafafa' : i === 1 ? '#e5e7eb' : '#d1d5db'} roughness={0.2} />
        </mesh>
      ))}

      {/* Mini fridge */}
      <mesh position={[1.32, 0.46, 1.3]} castShadow receiveShadow>
        <boxGeometry args={[0.55, 0.82, 0.55]} />
        <meshStandardMaterial color={dark ? '#2d3038' : '#dde1e8'} roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[1.32, 0.45, 1.58]} castShadow>
        <boxGeometry args={[0.48, 0.7, 0.01]} />
        <meshStandardMaterial color={dark ? '#3a3d45' : '#c8ccd4'} roughness={0.25} metalness={0.2} />
      </mesh>

      {/* Microwave on back cabinet */}
      <mesh position={[1.08, 1.36, 1.2]} castShadow>
        <boxGeometry args={[0.38, 0.26, 0.32]} />
        <meshStandardMaterial color={dark ? '#2a2d35' : '#e0e3e9'} roughness={0.3} metalness={0.2} />
      </mesh>
      <mesh position={[1.08, 1.36, 1.38]}>
        <boxGeometry args={[0.3, 0.18, 0.01]} />
        <meshStandardMaterial
          color={dark ? '#1a1d24' : '#8b8f98'}
          emissive={dark ? '#3b82f6' : '#60a5fa'}
          emissiveIntensity={0.15}
        />
      </mesh>

      {/* Small side cafe table */}
      <mesh position={[1.28, 0.62, -1.0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.4, 0.44, 0.08, 18]} />
        <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.66} />
      </mesh>
      <mesh position={[1.28, 0.3, -1.0]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.56, 12]} />
        <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.5} />
      </mesh>
      {[-0.34, 0.34].map((z, index) => (
        <group key={`tea-side-stool-${index}`} position={[0.52, 0, -1.0 + z]}>
          <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.1, 14]} />
            <meshStandardMaterial color={colors.furniture.accentBlueSoft} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.5, 10]} />
            <meshStandardMaterial color={colors.furniture.metal} roughness={0.28} metalness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function FitnessZone({ theme }: { theme: OpcOfficeTheme }) {
  const colors = opcThemes[theme];
  const dark = isOfficeDark(theme);

  return (
    <group position={[-8.0, 0, 0.5]}>
      {/* Stationary bikes × 2 */}
      {[0.7, -0.7].map((x, index) => (
        <group key={`bike-${index}`} position={[x, 0, 0.45]}>
          {/* Bike frame */}
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.22, 0.84, 0.22]} />
            <meshStandardMaterial color={colors.furniture.charcoal} roughness={0.72} />
          </mesh>
          {/* Handlebars */}
          <mesh position={[0.18, 0.68, 0]} castShadow rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.12, 0.58, 0.12]} />
            <meshStandardMaterial color={colors.screen.frame} roughness={0.72} />
          </mesh>
          {/* Seat */}
          <mesh position={[-0.1, 0.68, 0]} castShadow>
            <boxGeometry args={[0.2, 0.08, 0.14]} />
            <meshStandardMaterial color={dark ? '#374151' : '#2d3748'} roughness={0.5} />
          </mesh>
          {/* Pedals */}
          <mesh position={[0, 0.14, 0.14]} castShadow>
            <boxGeometry args={[0.12, 0.04, 0.06]} />
            <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.6} />
          </mesh>
          {/* Display screen */}
          <mesh position={[0.16, 0.78, 0.08]} castShadow>
            <boxGeometry args={[0.08, 0.12, 0.02]} />
            <meshStandardMaterial
              color={dark ? '#0f172a' : '#1e293b'}
              emissive="#3b82f6"
              emissiveIntensity={0.3}
            />
          </mesh>
        </group>
      ))}

      {/* Treadmill */}
      <mesh position={[-1.55, 0.68, 0.35]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 1.36, 1.6]} />
        <meshStandardMaterial color={colors.furniture.divider} roughness={0.76} />
      </mesh>
      {/* Treadmill screen/display */}
      <mesh position={[-1.55, 1.34, 0.08]} castShadow>
        <boxGeometry args={[0.52, 0.08, 0.82]} />
        <meshStandardMaterial
          color={colors.screen.glow}
          emissive={colors.screen.glow}
          emissiveIntensity={0.2}
        />
      </mesh>
      {/* Treadmill running deck */}
      <mesh position={[-1.55, 0.18, -0.48]} castShadow>
        <boxGeometry args={[0.92, 0.1, 0.18]} />
        <meshStandardMaterial color={colors.furniture.charcoal} roughness={0.72} />
      </mesh>
      {/* Treadmill side rails */}
      {[-1.28, -1.82].map((x) => (
        <mesh key={`treadmill-rail-${x}`} position={[x, 0.59, 0.7]} castShadow>
          <boxGeometry args={[0.06, 0.96, 0.06]} />
          <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.5} />
        </mesh>
      ))}

      {/* Yoga mats */}
      <mesh position={[0.7, 0.06, -1.0]} receiveShadow>
        <boxGeometry args={[0.9, 0.04, 0.9]} />
        <meshStandardMaterial color={colors.furniture.matPurple} roughness={0.82} />
      </mesh>
      <mesh position={[-0.7, 0.06, -1.0]} receiveShadow>
        <boxGeometry args={[0.9, 0.04, 0.9]} />
        <meshStandardMaterial color={colors.furniture.matBlue} roughness={0.82} />
      </mesh>

      {/* Dumbbell rack */}
      <mesh position={[1.55, 0.28, -1.65]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.56, 0.35]} />
        <meshStandardMaterial color={colors.furniture.metal} roughness={0.35} metalness={0.55} />
      </mesh>
      {/* Dumbbells on rack */}
      {[-0.22, 0, 0.22].map((x, i) => (
        <group key={`dumbbell-${i}`} position={[1.55 + x, 0.22 + i * 0.08, -1.45]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.22, 8]} />
            <meshStandardMaterial color={dark ? '#334155' : '#64748b'} roughness={0.3} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.14]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.04, 8]} />
            <meshStandardMaterial color={dark ? '#1e293b' : '#334155'} roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, -0.14]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.04, 8]} />
            <meshStandardMaterial color={dark ? '#1e293b' : '#334155'} roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Exercise bench */}
      <mesh position={[0, 0.22, 1.8]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 0.08, 0.35]} />
        <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.65} />
      </mesh>
      {/* Bench legs */}
      {[-0.4, 0.4].map((x) => (
        <Fragment key={`bench-leg-${x}`}>
          <mesh position={[x, 0.1, 1.92]} castShadow>
            <boxGeometry args={[0.06, 0.2, 0.06]} />
            <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.5} />
          </mesh>
          <mesh position={[x, 0.1, 1.68]} castShadow>
            <boxGeometry args={[0.06, 0.2, 0.06]} />
            <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.5} />
          </mesh>
        </Fragment>
      ))}

      {/* Yoga ball (sphere) */}
      <mesh position={[1.6, 0.22, -0.4]} castShadow>
        <sphereGeometry args={[0.2, 12, 8]} />
        <meshStandardMaterial color={dark ? '#4a1d6d' : '#7c3aed'} roughness={0.5} />
      </mesh>

      {/* Wall mirror */}
      <mesh position={[-0.95, 1.4, 1.95]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 2.0, 0.06]} />
        <meshStandardMaterial
          color={dark ? '#1e293b' : '#cbd5e1'}
          metalness={0.6}
          roughness={0.1}
        />
      </mesh>
      {/* Mirror frame */}
      <mesh position={[-0.95, 1.4, 1.99]}>
        <boxGeometry args={[1.9, 2.1, 0.02]} />
        <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Water cooler */}
      <mesh position={[-1.6, 0.65, -1.65]} castShadow>
        <boxGeometry args={[0.35, 0.9, 0.35]} />
        <meshStandardMaterial color={dark ? '#e2e8f0' : '#ffffff'} roughness={0.2} />
      </mesh>
      <mesh position={[-1.6, 1.15, -1.65]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.14, 12]} />
        <meshStandardMaterial color={colors.furniture.glass} roughness={0.2} transparent opacity={0.5} />
      </mesh>

    </group>
  );
}

function LoungeZone({ theme }: { theme: OpcOfficeTheme }) {
  const colors = opcThemes[theme];
  const dark = isOfficeDark(theme);

  return (
    <group position={[-8.0, 0, -4.0]}>
      {/* Main sofa along the west wall */}
      <mesh position={[-1.08, 0.45, 0.12]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.9, 2.2]} />
        <meshStandardMaterial color={colors.furniture.accentBlue} roughness={0.82} />
      </mesh>
      {[[-1.08, -0.52], [-1.08, 0.12], [-1.08, 0.76]].map(([x, z], i) => (
        <mesh key={`lounge-cushion-${i}`} position={[x, 0.72, z]} castShadow>
          <boxGeometry args={[0.5, 0.12, 0.5]} />
          <meshStandardMaterial color={i === 1 ? colors.furniture.accentOrange : '#e2e8f0'} roughness={0.55} />
        </mesh>
      ))}
      {[-0.92, 0.92].map((z) => (
        <mesh key={`lounge-arm-${z}`} position={[-1.08, 0.45, z]} castShadow>
          <boxGeometry args={[0.9, 0.6, 0.16]} />
          <meshStandardMaterial color={colors.furniture.accentBlueSoft} roughness={0.78} />
        </mesh>
      ))}

      {/* Ottoman / pouf */}
      <mesh position={[-0.08, 0.28, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.56, 0.72]} />
        <meshStandardMaterial color={colors.furniture.accentOrange} roughness={0.82} />
      </mesh>

      {/* Side armchair */}
      <mesh position={[1.2, 0.45, -0.58]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        <meshStandardMaterial color={colors.furniture.accentBlueSoft} roughness={0.82} />
      </mesh>

      {/* Coffee table */}
      <mesh position={[0.56, 0.28, 0.18]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 0.2, 0.92]} />
        <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.72} />
      </mesh>
      {[[-0.46, -0.28], [0.46, -0.28], [-0.46, 0.28], [0.46, 0.28]].map(([x, z], i) => (
        <mesh key={`lounge-table-leg-${i}`} position={[0.56 + x, 0.1, 0.18 + z]} castShadow>
          <boxGeometry args={[0.06, 0.2, 0.06]} />
          <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.5} />
        </mesh>
      ))}

      {/* Plant on coffee table */}
      <mesh position={[0.82, 0.5, 0.2]} castShadow>
        <boxGeometry args={[0.18, 0.08, 0.18]} />
        <meshStandardMaterial color={colors.furniture.plant} roughness={0.72} />
      </mesh>

      {/* Magazine / book on table */}
      <mesh position={[0.22, 0.4, -0.02]} castShadow rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.26, 0.02, 0.18]} />
        <meshStandardMaterial color={dark ? '#cbd5e1' : '#f1f5f9'} roughness={0.3} />
      </mesh>

      {/* Coffee mug on table */}
      <mesh position={[0.42, 0.4, 0.46]} castShadow>
        <cylinderGeometry args={[0.06, 0.05, 0.08, 8]} />
        <meshStandardMaterial color={dark ? '#e2e8f0' : '#ffffff'} roughness={0.2} />
      </mesh>

      {/* Glass room divider */}
      <mesh position={[1.58, 1.08, -0.12]} castShadow receiveShadow>
        <boxGeometry args={[0.08, 1.6, 1.9]} />
        <meshStandardMaterial
          color={colors.furniture.glass}
          transparent
          opacity={dark ? 0.22 : 0.7}
          roughness={0.18}
        />
      </mesh>

      {/* Floor lamp — tall standing lamp */}
      <mesh position={[1.52, 0.8, -1.34]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
        <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[1.52, 0.03, -1.34]} castShadow>
        <cylinderGeometry args={[0.15, 0.18, 0.06, 12]} />
        <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[1.52, 1.6, -1.34]} castShadow>
        <cylinderGeometry args={[0.12, 0.22, 0.32, 12]} />
        <meshStandardMaterial
          color={dark ? '#fef3c7' : '#fefce8'}
          emissive={dark ? '#fde68a' : '#fef9c3'}
          emissiveIntensity={dark ? 0.4 : 0.1}
          roughness={0.4}
        />
      </mesh>

      {/* Bookshelf */}
      <mesh position={[-1.48, 0.75, -1.46]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 1.5, 0.35]} />
        <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.68} />
      </mesh>
      {[0.25, 0.55, 0.85].map((y, i) => (
        <Fragment key={`shelf-row-${i}`}>
          <mesh position={[-1.48, y, -1.3]} castShadow>
            <boxGeometry args={[0.7, 0.02, 0.3]} />
            <meshStandardMaterial color={colors.furniture.deskSurface} roughness={0.5} />
          </mesh>
          {[0, 1, 2].map((bx) => (
            <mesh key={`book-${i}-${bx}`} position={[-1.76 + bx * 0.14, y + 0.06, -1.3]} castShadow>
              <boxGeometry args={[0.1, 0.1, 0.18]} />
              <meshStandardMaterial
                color={['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6'][(i + bx) % 5]}
                roughness={0.4}
              />
            </mesh>
          ))}
        </Fragment>
      ))}

      {/* Wall art / picture frame */}
      <mesh position={[0.18, 1.65, -1.55]} castShadow>
        <boxGeometry args={[0.9, 0.7, 0.04]} />
        <meshStandardMaterial color={colors.furniture.metal} roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh position={[0.18, 1.65, -1.53]}>
        <boxGeometry args={[0.75, 0.55, 0.005]} />
        <meshStandardMaterial color={dark ? '#1e293b' : '#f8fafc'} roughness={0.2} />
      </mesh>

      {/* Small rug under coffee table */}
      <mesh position={[0.3, 0.02, 0.14]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.2, 1.8]} />
        <meshStandardMaterial color={dark ? '#1e2530' : '#e8ecf2'} roughness={0.9} />
      </mesh>

    </group>
  );
}

function ReceptionZone({ theme }: { theme: OpcOfficeTheme }) {
  const colors = opcThemes[theme];
  const isNight = isOfficeDark(theme);
  const receptionistAgent: AgentConfig = {
    id: 'receptionist',
    name: 'Receptionist',
    emoji: '',
    deskPosition: [0, 0, 0],
    seatPosition: [0, 0, 0],
    tablePosition: [0, 0, 0],
    faceDirection: 0,
    color: isNight ? '#60a5fa' : '#2563eb',
    role: 'Reception',
    position: [0, 0, 0],
    scale: 0.86,
  };
  const receptionistPalette = isNight
    ? {
        suit: '#334155',
        shirt: '#cbd5e1',
        skin: '#f1c6a8',
        hair: '#111827',
        screen: '#38bdf8',
        chair: '#475569',
        accent: '#22c55e',
        deskItem: '#cbd5e1',
      }
    : {
        suit: '#64748b',
        shirt: '#f8fafc',
        skin: '#f2c4a0',
        hair: '#3f3a34',
        screen: '#0ea5e9',
        chair: '#94a3b8',
        accent: '#16a34a',
        deskItem: '#e2e8f0',
      };

  return (
    <group position={[0.0, 0, -6.3]}>
      <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 1.3, 1]} />
        <meshStandardMaterial color={colors.furniture.deskWood} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.2, 0.46]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.82, 0.06]} />
        <meshStandardMaterial color={isNight ? '#1f2937' : '#2f2f33'} roughness={0.24} />
      </mesh>
      <mesh position={[0.16, 1.06, 0.18]} castShadow>
        <boxGeometry args={[0.56, 0.18, 0.18]} />
        <meshStandardMaterial color={colors.furniture.glass} roughness={0.3} />
      </mesh>
      <mesh position={[-0.72, 0.9, 0.16]} castShadow>
        <boxGeometry args={[0.22, 0.18, 0.18]} />
        <meshStandardMaterial color={colors.furniture.plant} roughness={0.74} />
      </mesh>
      <mesh position={[0.78, 0.84, 0.12]} castShadow>
        <boxGeometry args={[0.18, 0.14, 0.22]} />
        <meshStandardMaterial color={colors.furniture.charcoal} roughness={0.52} />
      </mesh>
      <mesh position={[0.82, 1.04, 0.24]} castShadow>
        <boxGeometry args={[0.28, 0.22, 0.04]} />
        <meshStandardMaterial color={colors.screen.frame} roughness={0.24} metalness={0.2} />
      </mesh>
      <mesh position={[0.82, 1.04, 0.27]}>
        <boxGeometry args={[0.23, 0.17, 0.01]} />
        <meshStandardMaterial
          color={isNight ? '#0b1f3a' : '#10284d'}
          emissive={receptionistPalette.screen}
          emissiveIntensity={isNight ? 0.42 : 0.24}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0.82, 0.92, 0.12]} castShadow>
        <boxGeometry args={[0.26, 0.025, 0.12]} />
        <meshStandardMaterial color={receptionistPalette.deskItem} roughness={0.24} />
      </mesh>
      <mesh position={[0.38, 0.92, 0.16]} castShadow>
        <boxGeometry args={[0.16, 0.03, 0.11]} />
        <meshStandardMaterial color={receptionistPalette.deskItem} roughness={0.22} />
      </mesh>
      <mesh position={[0.38, 0.965, 0.16]} castShadow>
        <boxGeometry args={[0.04, 0.07, 0.04]} />
        <meshStandardMaterial color={receptionistPalette.accent} roughness={0.38} />
      </mesh>
      <mesh position={[-0.12, 0.92, 0.18]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.04, 12]} />
        <meshStandardMaterial color={isNight ? '#e2e8f0' : '#ffffff'} roughness={0.18} />
      </mesh>
      <mesh position={[-0.12, 0.95, 0.18]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.03, 10]} />
        <meshStandardMaterial color={receptionistPalette.accent} roughness={0.24} />
      </mesh>
      <mesh position={[1.62, 0.52, -0.18]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 1.04, 0.24]} />
        <meshStandardMaterial color={isOfficeDark(theme) ? '#334155' : '#d7dce3'} roughness={0.42} />
      </mesh>
      <mesh position={[1.62, 1.12, -0.18]} castShadow>
        <boxGeometry args={[0.34, 0.14, 0.28]} />
        <meshStandardMaterial color={isOfficeDark(theme) ? '#0f172a' : '#ffffff'} roughness={0.2} />
      </mesh>
      <mesh position={[0.15, 0.02, -1.95]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.4, 1.1]} />
        <meshStandardMaterial color={isNight ? '#123b8a' : '#1d4ed8'} roughness={0.88} />
      </mesh>

      <group position={[0.74, 0, -0.34]} scale={1.08}>
        <VoxelChair
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
          color={receptionistPalette.chair}
        />
      </group>

      <group position={[0.74, 1.18, -0.34]} rotation={[0, 0, 0]} scale={1.72}>
        <VoxelAvatar
          agent={receptionistAgent}
          position={[0, 0, 0]}
          isSitting
          isWorking
          hideStatusIndicator
        />
      </group>

      <group position={[0.74, 1.46, 0.08]} rotation={[0, Math.PI, 0]} scale={0.54}>
        <VoxelMonitor width={1.12} height={0.74} status="working" />
      </group>

      <mesh position={[0.74, 1.31, 0.06]} castShadow>
        <boxGeometry args={[0.08, 0.18, 0.08]} />
        <meshStandardMaterial color={colors.furniture.metal} roughness={0.24} metalness={0.42} />
      </mesh>
      <mesh position={[0.74, 0.95, -0.06]} castShadow>
        <boxGeometry args={[0.34, 0.03, 0.16]} />
        <meshStandardMaterial color={receptionistPalette.deskItem} roughness={0.2} />
      </mesh>
    </group>
  );
}

export default function OpcScene({
  theme,
  agents,
  agentStates,
  selectedAgent,
  onDeskClick,
}: OpcSceneProps) {
  const colors = opcThemes[theme];
  const isNight = isOfficeDark(theme);
  const { invalidate } = useThree();
  const [sleepingDebugEntries, setSleepingDebugEntries] = useState<OfficeAvatarDebugEntry[]>([]);
  const mainLead = useMemo(() => agents.find((agent) => agent.id === 'main') ?? null, [agents]);
  const mainLeadState = useMemo(
    () => (mainLead ? (agentStates[mainLead.id] ?? { id: mainLead.id, status: 'idle' as const }) : null),
    [agentStates, mainLead]
  );
  const regularDeskSlots = useMemo(() => OPC_MAIN_DESK_SLOTS.filter((slot) => !slot.isMain), []);
  const regularAssignedAgents = useMemo(() => agents.filter((agent) => agent.id !== 'main' && agent.seatCode), [agents]);
  const sleepingAgents = useMemo(
    () => agents.filter((agent) => agent.id !== 'main' && !agent.seatCode && (agentStates[agent.id]?.status ?? 'idle') === 'sleeping'),
    [agentStates, agents]
  );
  const occupiedSeatCodes = useMemo(
    () => new Set(regularAssignedAgents.map((agent) => agent.seatCode).filter(Boolean)),
    [regularAssignedAgents]
  );

  // Force scene re-render when theme changes (needed with frameloop="demand")
  useEffect(() => {
    invalidate();
  }, [theme, invalidate]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const isDebugEnabled = new URLSearchParams(window.location.search).get(OFFICE_AVATAR_DEBUG_QUERY_PARAM) === '1';
    if (!isDebugEnabled) {
      setSleepingDebugEntries([]);
      return;
    }

    const syncDebugEntries = () => {
      const entries = Object.values(window.__officeAvatarDebug?.avatars ?? {}).filter(
        (entry) => entry.status === 'sleeping'
      );
      setSleepingDebugEntries(entries);
    };

    syncDebugEntries();
    const interval = window.setInterval(syncDebugEntries, 250);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[OPC_OFFICE_DIMENSIONS.width, OPC_OFFICE_DIMENSIONS.depth]} />
        <meshStandardMaterial color={colors.floor.base} roughness={0.98} />
      </mesh>

      <mesh position={[-0.6, 0.015, -4.95]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.2, 2.1]} />
        <meshStandardMaterial color={isNight ? '#151f31' : '#e8e4dc'} roughness={0.86} />
      </mesh>
      <mesh position={[0.15, 0.016, -0.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.8, 6.7]} />
        <meshStandardMaterial color={isNight ? '#172335' : '#ece7de'} roughness={0.9} />
      </mesh>
      <mesh position={[4.9, 0.016, 1.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.55, 4.65]} />
        <meshStandardMaterial color={isNight ? '#142033' : '#ece8e2'} roughness={0.92} />
      </mesh>
      <mesh position={[-7.35, 0.016, 1.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.35, 4.15]} />
        <meshStandardMaterial color={isNight ? '#142032' : '#ebe6dc'} roughness={0.92} />
      </mesh>
      <mesh position={[1.55, 0.017, 1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.5, 7.1]} />
        <meshStandardMaterial color={isNight ? '#1a2739' : '#e4e1d8'} roughness={0.9} />
      </mesh>
      <mesh position={[4.9, 0.017, 4.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.45, 0.96]} />
        <meshStandardMaterial color={isNight ? '#132133' : '#ebe7df'} roughness={0.92} />
      </mesh>
      <mesh position={[4.9, 0.017, -0.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.45, 1.05]} />
        <meshStandardMaterial color={isNight ? '#132133' : '#ebe7df'} roughness={0.92} />
      </mesh>
      <mesh position={[4.9, 0.017, -3.15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.45, 1.05]} />
        <meshStandardMaterial color={isNight ? '#132133' : '#ebe7df'} roughness={0.92} />
      </mesh>

      {Array.from({ length: 20 }, (_, xIndex) =>
        Array.from({ length: 15 }, (_, zIndex) => (
          <mesh
            key={`tile-${xIndex}-${zIndex}`}
            position={[-9.5 + xIndex, 0.001, -7 + zIndex]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.92, 0.92]} />
            <meshStandardMaterial
              color={(xIndex + zIndex) % 2 === 0 ? colors.floor.base : colors.floor.main}
              transparent
              opacity={0.22}
              roughness={0.96}
            />
          </mesh>
        ))
      )}

      {Array.from({ length: 21 }, (_, xIndex) => (
        <mesh key={`grid-x-${xIndex}`} position={[-10 + xIndex, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.02, OPC_OFFICE_DIMENSIONS.depth]} />
          <meshStandardMaterial color={colors.floor.grid} transparent opacity={0.22} />
        </mesh>
      ))}
      {Array.from({ length: 16 }, (_, zIndex) => (
        <mesh key={`grid-z-${zIndex}`} position={[0, 0.002, -7.5 + zIndex]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[0.02, OPC_OFFICE_DIMENSIONS.width]} />
          <meshStandardMaterial color={colors.floor.grid} transparent opacity={0.22} />
        </mesh>
      ))}

      {/* North outer wall — single continuous wall behind the command screen */}
      <mesh position={[0, 1.5, 7.45]}>
        <boxGeometry args={[OPC_OFFICE_DIMENSIONS.width, OPC_OFFICE_DIMENSIONS.height, OPC_OFFICE_DIMENSIONS.wallThickness]} />
        <meshStandardMaterial color={colors.wall.outer} roughness={0.92} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <mesh position={[0, 3.02, 7.42]}>
        <boxGeometry args={[OPC_OFFICE_DIMENSIONS.width, 0.12, 0.2]} />
        <meshStandardMaterial color={colors.wall.trim} roughness={0.7} />
      </mesh>
      <mesh position={[-10, 1.5, 0]}>
        <boxGeometry args={[OPC_OFFICE_DIMENSIONS.wallThickness, OPC_OFFICE_DIMENSIONS.height, OPC_OFFICE_DIMENSIONS.depth]} />
        <meshStandardMaterial color={colors.wall.outer} roughness={0.92} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <mesh position={[-9.97, 3.02, 0]}>
        <boxGeometry args={[0.2, 0.12, OPC_OFFICE_DIMENSIONS.depth]} />
        <meshStandardMaterial color={colors.wall.trim} roughness={0.7} />
      </mesh>
      <mesh position={[10, 1.5, 0]}>
        <boxGeometry args={[OPC_OFFICE_DIMENSIONS.wallThickness, OPC_OFFICE_DIMENSIONS.height, OPC_OFFICE_DIMENSIONS.depth]} />
        <meshStandardMaterial color={colors.wall.outer} roughness={0.92} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <mesh position={[9.97, 3.02, 0]}>
        <boxGeometry args={[0.2, 0.12, OPC_OFFICE_DIMENSIONS.depth]} />
        <meshStandardMaterial color={colors.wall.trim} roughness={0.7} />
      </mesh>
      <mesh position={[-4.5, 1.5, -7.5]}>
        <boxGeometry args={[7, OPC_OFFICE_DIMENSIONS.height, OPC_OFFICE_DIMENSIONS.wallThickness]} />
        <meshStandardMaterial color={colors.wall.outer} roughness={0.92} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <mesh position={[4.5, 1.5, -7.5]}>
        <boxGeometry args={[7, OPC_OFFICE_DIMENSIONS.height, OPC_OFFICE_DIMENSIONS.wallThickness]} />
        <meshStandardMaterial color={colors.wall.outer} roughness={0.92} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <mesh position={[0, 1.5, -5.2]}>
        <boxGeometry args={[2.2, OPC_OFFICE_DIMENSIONS.height, OPC_OFFICE_DIMENSIONS.wallThickness]} />
        <meshStandardMaterial color={colors.wall.inner} roughness={0.92} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <mesh position={[0, 3.02, -5.2]}>
        <boxGeometry args={[2.34, 0.08, 0.08]} />
        <meshStandardMaterial color={colors.wall.trim} roughness={0.78} />
      </mesh>

      {/* West wing divider wall — between tea break and fitness, with a corridor-side gap */}
      <mesh position={[-8.25, 1.5, 3.22]}>
        <boxGeometry args={[3.5, OPC_OFFICE_DIMENSIONS.height, OPC_OFFICE_DIMENSIONS.wallThickness]} />
        <meshStandardMaterial color={colors.wall.inner} roughness={0.92} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <mesh position={[-8.25, 3.02, 3.22]}>
        <boxGeometry args={[3.64, 0.08, 0.08]} />
        <meshStandardMaterial color={colors.wall.trim} roughness={0.78} />
      </mesh>

      <mesh position={[0, 0.02, -7.5]} receiveShadow>
        <boxGeometry args={[2.6, 0.04, 1.2]} />
        <meshStandardMaterial color={colors.furniture.deskSurface} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.01, -8.85]} receiveShadow>
        <boxGeometry args={[2.8, 0.04, 2.1]} />
        <meshStandardMaterial color={isNight ? '#d7dee8' : colors.wall.inner} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.012, -9.8]} receiveShadow>
        <boxGeometry args={[1.4, 0.04, 1.2]} />
        <meshStandardMaterial color={isNight ? '#d7dee8' : colors.wall.inner} roughness={0.92} />
      </mesh>
      <mesh position={[-1.95, 0.55, -8.5]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 1.1, 0.8]} />
        <meshStandardMaterial color={isNight ? colors.wall.trim : '#c5cdd8'} roughness={0.42} />
      </mesh>
      <mesh position={[1.95, 0.55, -8.5]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 1.1, 0.8]} />
        <meshStandardMaterial color={isNight ? colors.wall.trim : '#c5cdd8'} roughness={0.42} />
      </mesh>
      <mesh position={[-1.95, 1.18, -8.5]} castShadow>
        <boxGeometry args={[0.48, 0.16, 0.48]} />
        <meshStandardMaterial color={isOfficeDark(theme) ? '#16a34a' : '#22c55e'} roughness={0.72} />
      </mesh>
      <mesh position={[1.95, 1.18, -8.5]} castShadow>
        <boxGeometry args={[0.48, 0.16, 0.48]} />
        <meshStandardMaterial color={isOfficeDark(theme) ? '#16a34a' : '#22c55e'} roughness={0.72} />
      </mesh>
      <BrandWall theme={theme} />
      {/* East wing signs — blade signs readable when moving north through the corridor */}
      <DoorSign position={[5.24, 1.72, 1.95]} rotationY={-Math.PI / 2} titleZh="外包办公区" titleEn="Outsourcing" theme={theme} />
      <DoorSign position={[5.24, 1.72, -5.45]} rotationY={-Math.PI / 2} titleZh="会议室" titleEn="Meeting Room" theme={theme} />

      {/* West wing signs — follow the same near-south doorway placement */}
      <DoorSign position={[-5.18, 1.72, 4.25]} rotationY={Math.PI / 2} titleZh="茶歇区" titleEn="Tea Break" theme={theme} />
      <DoorSign position={[-5.18, 1.72, -1.1]} rotationY={Math.PI / 2} titleZh="健身区" titleEn="Fitness" theme={theme} />
      <DoorSign position={[-5.18, 1.72, -5.35]} rotationY={Math.PI / 2} titleZh="休息区" titleEn="Lounge" theme={theme} />
      <mesh position={[0.0, 0.04, -5.95]} receiveShadow>
        <boxGeometry args={[2.25, 0.04, 1.35]} />
        <meshStandardMaterial color={isNight ? '#1b2738' : '#d5dbe3'} roughness={0.94} />
      </mesh>
      <mesh position={[0.0, 0.05, -5.95]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.16, 0.28, 24]} />
        <meshBasicMaterial color={isOfficeDark(theme) ? '#38bdf8' : '#2563eb'} transparent opacity={0.8} />
      </mesh>
      <mesh position={[-3.35, 1.02, -6.58]} castShadow receiveShadow>
        <boxGeometry args={[0.22, 1.1, 0.22]} />
        <meshStandardMaterial color={isNight ? colors.wall.trim : '#c7cfd9'} roughness={0.36} />
      </mesh>
      <mesh position={[3.35, 1.02, -6.58]} castShadow receiveShadow>
        <boxGeometry args={[0.22, 1.1, 0.22]} />
        <meshStandardMaterial color={isNight ? colors.wall.trim : '#c7cfd9'} roughness={0.36} />
      </mesh>
      <mesh position={[-3.35, 1.66, -6.58]} castShadow>
        <boxGeometry args={[0.34, 0.12, 0.34]} />
        <meshStandardMaterial color={isOfficeDark(theme) ? '#16a34a' : '#22c55e'} roughness={0.72} />
      </mesh>
      <mesh position={[3.35, 1.66, -6.58]} castShadow>
        <boxGeometry args={[0.34, 0.12, 0.34]} />
        <meshStandardMaterial color={isOfficeDark(theme) ? '#16a34a' : '#22c55e'} roughness={0.72} />
      </mesh>
      <mesh position={[0.0, 0.08, 6.58]} receiveShadow>
        <boxGeometry args={[5.8, 0.12, 0.86]} />
        <meshStandardMaterial color={isNight ? colors.wall.outer : '#d2d8e1'} roughness={0.82} />
      </mesh>
      <mesh position={[0.0, 0.16, 6.58]} receiveShadow>
        <boxGeometry args={[5.4, 0.04, 0.62]} />
        <meshStandardMaterial color={isNight ? colors.wall.outer : '#e8edf3'} roughness={0.26} metalness={0.08} />
      </mesh>
      {[-1.9, 0, 1.9].map((x, index) => (
        <group key={`command-podium-${index}`} position={[x, 0, 6.02]}>
          <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.6, 1.0, 0.48]} />
            <meshStandardMaterial color={isNight ? '#273243' : '#d5dbe4'} roughness={0.46} />
          </mesh>
          <mesh position={[0, 1.08, 0.04]} castShadow>
            <boxGeometry args={[0.42, 0.16, 0.18]} />
            <meshStandardMaterial
              color={isOfficeDark(theme) ? '#38bdf8' : '#2563eb'}
              emissive={isOfficeDark(theme) ? '#0ea5e9' : '#60a5fa'}
              emissiveIntensity={isOfficeDark(theme) ? 0.42 : 0.12}
              roughness={0.24}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0.0, 0.22, 5.36]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.6, 0.14]} />
        <meshStandardMaterial color={isOfficeDark(theme) ? '#38bdf8' : '#3b82f6'} emissive={isOfficeDark(theme) ? '#0ea5e9' : '#93c5fd'} emissiveIntensity={isOfficeDark(theme) ? 0.8 : 0.08} />
      </mesh>

      {SHOW_MAIN_OFFICE_LIGHT_STRIPS ? <CeilingLightStrip position={[0.1, 2.82, 3.45]} length={5.4} theme={theme} /> : null}
      {SHOW_MAIN_OFFICE_LIGHT_STRIPS ? <CeilingLightStrip position={[0.1, 2.82, 0.75]} length={5.4} theme={theme} /> : null}
      <CeilingLightStrip position={[8.0, 2.8, -3.5]} length={3.4} theme={theme} />
      <CeilingLightStrip position={[-8.0, 2.8, 5.5]} length={3.0} theme={theme} />
      {SHOW_MAIN_OFFICE_LIGHT_STRIPS ? <CeilingLightStrip position={[0, 2.88, 6.18]} length={4.9} theme={theme} /> : null}

      {SHOW_MAIN_OFFICE_LIGHT_STRIPS && isOfficeDark(theme) ? (
        <>
          <mesh position={[8.6, 2.7, 7.2]}>
            <boxGeometry args={[2.5, 0.06, 0.06]} />
            <meshStandardMaterial color={colors.furniture.accentBlue} emissive={colors.furniture.accentBlue} emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[-8.5, 2.7, 7.2]}>
            <boxGeometry args={[2.6, 0.06, 0.06]} />
            <meshStandardMaterial color={colors.furniture.accentBlue} emissive={colors.furniture.accentBlue} emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[-9.2, 1.35, 3.1]} rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[3.6, 0.06, 0.06]} />
            <meshStandardMaterial color={colors.furniture.accentBlue} emissive={colors.furniture.accentBlue} emissiveIntensity={0.72} />
          </mesh>
          <mesh position={[9.2, 1.35, 1.2]} rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[3.2, 0.06, 0.06]} />
            <meshStandardMaterial color={colors.furniture.accentBlue} emissive={colors.furniture.accentBlue} emissiveIntensity={0.72} />
          </mesh>
        </>
      ) : null}

      {OPC_ROOMS.map((room) => (
        <Fragment key={room.id}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[room.bounds.x, 0.01, room.bounds.z]} receiveShadow>
            <planeGeometry args={[room.bounds.width, room.bounds.depth]} />
            <meshStandardMaterial
              color={
                room.id === 'main'
                  ? colors.floor.main
                  : room.id === 'outsourcing'
                    ? colors.floor.outsourcing
                    : room.id === 'meeting'
                      ? colors.floor.meeting
                      : room.id === 'tea'
                        ? colors.floor.tea
                        : room.id === 'fitness'
                          ? colors.floor.fitness
                          : colors.floor.lounge
              }
              roughness={0.96}
            />
          </mesh>
          <RoomShell
            x={room.bounds.x}
            z={room.bounds.z}
            width={room.bounds.width}
            depth={room.bounds.depth}
            wallSides={room.wallSides}
            wallColor={colors.wall.inner}
          />
          {room.wallSides?.length ? (
            <RoomTrim
              x={room.bounds.x}
              z={room.bounds.z}
              width={room.bounds.width}
              depth={room.bounds.depth}
              wallSides={room.wallSides}
              color={colors.wall.trim}
            />
          ) : null}
        </Fragment>
      ))}

      <CommandScreen theme={theme} />
      <MainOfficeFurniture theme={theme} />
      <OutsourcingZone theme={theme} />
      <MeetingRoom theme={theme} />
      <OfficeDoors theme={theme} />
      <mesh position={[9.72, 1.65, -2.15]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[1.1, 1.7, 0.08]} />
        <meshStandardMaterial color={colors.furniture.glass} emissive={colors.screen.glow} emissiveIntensity={isOfficeDark(theme) ? 0.3 : 0.16} roughness={0.2} />
      </mesh>
      <TeaBreakZone theme={theme} />
      <FitnessZone theme={theme} />
      <LoungeZone theme={theme} />
      <ReceptionZone theme={theme} />

     {regularDeskSlots.map((slot, index) => {
       const seatCode = String(index + 1);
       if (occupiedSeatCodes.has(seatCode)) {
         return null;
       }

       const placeholderAgent: AgentConfig = {
         id: `empty-seat-${seatCode}`,
         name: '',
         emoji: '',
         seatCode,
         deskPosition: slot.deskPosition,
         seatPosition: slot.seatPosition,
         workPosition: slot.workPosition ?? slot.seatPosition,
         tablePosition: slot.tablePosition,
         faceDirection: slot.faceDirection,
         color: '#64748b',
         role: 'Empty Seat',
         position: slot.deskPosition,
         scale: 1,
       };

       return (
         <AgentDesk
           key={placeholderAgent.id}
           agent={placeholderAgent}
           state={{ id: placeholderAgent.id, status: 'idle' }}
           onClick={() => undefined}
           isSelected={false}
         />
       );
     })}

     {regularAssignedAgents.map((agent) => {
       const state = agentStates[agent.id] ?? { id: agent.id, status: 'idle' as const };
       return (
       <Fragment key={agent.id}>
          <AgentDesk
            agent={agent}
            state={state}
            onClick={() => onDeskClick(agent.id)}
            isSelected={selectedAgent === agent.id}
          />
          <AgentAvatar
            agent={agent}
           state={state}
          />
        </Fragment>
     )})}

      {sleepingAgents.map((agent) => (
        <AgentAvatar
          key={agent.id}
          agent={agent}
          state={agentStates[agent.id] ?? { id: agent.id, status: 'sleeping' as const }}
        />
      ))}

      {mainLead && mainLeadState ? (
        <Fragment key={mainLead.id}>
          <MainExecutiveDesk
            agent={mainLead}
            state={mainLeadState}
            onClick={() => onDeskClick(mainLead.id)}
            isSelected={selectedAgent === mainLead.id}
            theme={theme}
          />
          <AgentAvatar
            agent={mainLead}
            state={mainLeadState}
          />
        </Fragment>
      ) : null}

      {sleepingDebugEntries.length > 0 ? <SleepingRouteDebugLayer entries={sleepingDebugEntries} /> : null}

      {isOfficeDark(theme) ? (
        <>
          <pointLight position={[7.5, 2.4, 7.1]} color="#1f8fff" intensity={1.1} distance={6} />
          <pointLight position={[-7.5, 2.2, 5.7]} color="#1f8fff" intensity={0.9} distance={5} />
          <pointLight position={[-7.5, 1.8, 0.3]} color="#60a5fa" intensity={0.65} distance={4.5} />
        </>
      ) : null}
    </group>
  );
}
