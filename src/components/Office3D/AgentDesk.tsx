'use client';

import { useRef, useState } from 'react';
import { Text, Box, Image as DreiImage } from '@react-three/drei';
import type { Mesh } from 'three';
import type { AgentConfig, AgentState } from './agentsConfig';
import { useTranslation } from "@/i18n/context";
import { useTheme } from '@/app/ThemeProvider';
import { isOfficeDark } from './officeTheme';
import { opcThemes } from './opcOfficeConfig';
import VoxelChair from './VoxelChair';
import VoxelKeyboard from './VoxelKeyboard';
import VoxelMacMini from './VoxelMacMini';
import VoxelMonitor from './VoxelMonitor';

interface AgentDeskProps {
  agent: AgentConfig;
  state: AgentState;
  onClick: () => void;
  isSelected: boolean;
}

function isImageAvatarSource(value?: string | null): value is string {
  if (!value) return false;
  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/')) {
    return true;
  }

  return /\.(png|jpe?g|webp|gif|svg)$/i.test(value);
}

export default function AgentDesk({ agent, state, onClick, isSelected }: AgentDeskProps) {
  const deskRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { t } = useTranslation();
  const { officeTheme } = useTheme();

  const status = state?.status ?? 'idle';
  const isMain = agent.isMain === true;
  const deskScale = agent.scale ?? 1;
  const deskWidth = isMain ? 2.8 : 1.72;
  const deskDepth = isMain ? 1.5 : 1.36;
  const chairZ = isMain ? 0.28 : -0.78;
  const monitorWidth = 1.1;
  const monitorHeight = 0.66;

  // Use theme config colors — consistent with outsourcing desks
  const dark = isOfficeDark(officeTheme);
  const colors = opcThemes[officeTheme];
  const deskColor = colors.furniture.deskWood;
  const chairColor = colors.furniture.deskSeat;
  const deskLegColor = colors.furniture.metal;
  const labelColor = dark ? '#e5edf8' : '#2f2f33';
  const labelOutline = dark ? '#0f172a' : '#f4f4f5';
  const hasDisplayName = agent.name.trim().length > 0;
  const showFloatingLabel = hasDisplayName && (hovered || isSelected);
  const hasAvatarImage = isImageAvatarSource(agent.avatar);
  const badgeFrameColor = dark ? '#2f3f55' : '#d9e0ea';
  const badgePanelColor = dark ? '#f8fafc' : '#ffffff';
  const badgeClipColor = dark ? '#94a3b8' : '#64748b';
  const badgeTextColor = dark ? '#0f172a' : '#1f2937';

  return (
    <group position={agent.deskPosition} scale={deskScale}>
      {/* Desk surface */}
      <Box
        ref={deskRef}
        args={[deskWidth, 0.1, deskDepth]}
        position={[0, 0.75, 0]}
        castShadow
        receiveShadow
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={hovered || isSelected ? agent.color : deskColor}
          emissive={hovered || isSelected ? agent.color : '#000000'}
          emissiveIntensity={hovered || isSelected ? 0.2 : 0}
        />
      </Box>

      {isMain ? (
        <group position={[0, 0.84, -0.02]} rotation={[0, 0, 0]} onClick={onClick}>
          <Box args={[1.12, 0.04, 0.72]} position={[0, 0, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={dark ? '#3f4652' : '#c7ccd4'} roughness={0.26} metalness={0.42} />
          </Box>
          <Box args={[1.0, 0.02, 0.4]} position={[0, 0.035, -0.12]} castShadow>
            <meshStandardMaterial color={dark ? '#1f2937' : '#e5e7eb'} roughness={0.38} metalness={0.12} />
          </Box>
          {[-0.32, -0.16, 0, 0.16, 0.32].map((x) => (
            <Box key={`main-laptop-key-${x}`} args={[0.08, 0.012, 0.045]} position={[x, 0.055, -0.16]} castShadow>
              <meshStandardMaterial color={dark ? '#0f172a' : '#64748b'} roughness={0.44} />
            </Box>
          ))}
          <Box args={[0.26, 0.012, 0.15]} position={[0, 0.056, 0.1]} castShadow>
            <meshStandardMaterial color={dark ? '#111827' : '#d1d5db'} roughness={0.32} />
          </Box>
          <group position={[0, 0.38, -0.42]} rotation={[-0.28, 0, 0]}>
            <Box args={[1.0, 0.62, 0.045]} castShadow>
              <meshStandardMaterial color={dark ? '#1f2937' : '#374151'} roughness={0.3} metalness={0.18} />
            </Box>
            <Box args={[0.86, 0.48, 0.012]} position={[0, 0, 0.03]}>
              <meshStandardMaterial
                color={dark ? '#0b1f3a' : '#10284d'}
                emissive="#3b82f6"
                emissiveIntensity={dark ? 0.44 : 0.32}
                roughness={0.22}
              />
            </Box>
          </group>
        </group>
      ) : (
        <>
          {/* Monitor - north side, facing seated agent */}
          <group rotation={[0, Math.PI, 0]} onClick={onClick}>
            <VoxelMonitor
              width={monitorWidth}
              height={monitorHeight}
              position={[0, 1.47, -0.5]}
              status={status}
              animate
            />
          </group>

          {/* Keyboard - between seat and monitor */}
          <VoxelKeyboard position={[0, 0.81, 0.02]} rotation={[0, Math.PI, 0]} />

          {/* Mac mini */}
          <VoxelMacMini position={[0.5, 0.825, 0.42]} />
        </>
      )}

      {!isMain && (
        <>
          {/* Desk accessories */}
          <Box args={[0.2, 0.03, 0.16]} position={[-0.56, 0.82, 0.34]} castShadow receiveShadow>
            <meshStandardMaterial color={dark ? '#0f172a' : '#f8fafc'} roughness={0.22} />
          </Box>
          <Box args={[0.18, 0.02, 0.14]} position={[-0.56, 0.845, 0.34]} castShadow>
            <meshStandardMaterial color={dark ? '#cbd5e1' : '#ffffff'} roughness={0.16} />
          </Box>
          <Box args={[0.06, 0.12, 0.06]} position={[0.72, 0.87, 0.18]} castShadow>
            <meshStandardMaterial color={dark ? '#4b5563' : '#d1d5db'} roughness={0.32} />
          </Box>
          <Box args={[0.09, 0.02, 0.09]} position={[0.72, 0.94, 0.18]} castShadow>
            <meshStandardMaterial color={dark ? '#16a34a' : '#22c55e'} roughness={0.68} />
          </Box>
          <Box args={[0.12, 0.05, 0.12]} position={[-0.3, 0.84, -0.22]} castShadow>
            <meshStandardMaterial color={dark ? '#7c3aed' : '#8b5cf6'} roughness={0.4} />
          </Box>
          <Box args={[0.05, 0.07, 0.05]} position={[-0.26, 0.905, -0.18]} castShadow>
            <meshStandardMaterial color={dark ? '#dbeafe' : '#ffffff'} roughness={0.16} />
          </Box>

          <group position={[-0.56, 0.93, 0.33]} rotation={[-0.32, Math.PI, 0]} scale={1.04} onClick={onClick}>
            <Box args={[0.18, 0.22, 0.03]} castShadow receiveShadow>
              <meshStandardMaterial color={badgeFrameColor} roughness={0.34} metalness={0.18} />
            </Box>
            <Box args={[0.14, 0.18, 0.012]} position={[0, 0, 0.022]} castShadow>
              <meshStandardMaterial color={badgePanelColor} roughness={0.12} />
            </Box>
            <Box args={[0.08, 0.026, 0.024]} position={[0, 0.138, 0]} castShadow>
              <meshStandardMaterial color={badgeClipColor} roughness={0.28} metalness={0.3} />
            </Box>
            {hasAvatarImage ? (
              <group position={[0, 0.035, 0.03]}>
                <Box args={[0.118, 0.118, 0.004]} position={[0, 0, -0.002]} castShadow>
                  <meshStandardMaterial color="#ffffff" roughness={0.1} />
                </Box>
                <DreiImage
                  url={agent.avatar!}
                  scale={[0.11, 0.11, 1]}
                  position={[0, 0, 0.003]}
                  transparent
                />
              </group>
            ) : (
              <Text
                position={[0, 0.03, 0.03]}
                fontSize={0.07}
                color={badgeTextColor}
                anchorX="center"
                anchorY="middle"
              >
                {agent.emoji}
              </Text>
            )}
          </group>
        </>
      )}

      {showFloatingLabel && (
        <Text
          position={[0, 2.45, 0]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.12}
          color={labelColor}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.008}
          outlineColor={labelOutline}
        >
          {t(`agent.name.${agent.id}`) === `agent.name.${agent.id}` ? agent.name : t(`agent.name.${agent.id}`)}
        </Text>
      )}

      {/* Chair */}
      <group scale={2}>
        <VoxelChair
          position={[0, 0, chairZ]}
          rotation={[0, isMain ? Math.PI : 0, 0]}
          color={chairColor}
          seatCode={isMain ? undefined : agent.seatCode}
        />
      </group>

      {/* Desk legs */}
      {[-deskWidth / 2 + 0.2, deskWidth / 2 - 0.2].map((x, i) =>
        [-deskDepth / 2 + 0.15, deskDepth / 2 - 0.15].map((z, j) => (
          <Box
            key={`leg-${i}-${j}`}
            args={[0.05, 0.7, 0.05]}
            position={[x, 0.35, z]}
            castShadow
          >
            <meshStandardMaterial color={deskLegColor} />
          </Box>
        ))
      )}

      {/* Floor glow when selected */}
      {isSelected && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.5, 32]} />
          <meshBasicMaterial color={agent.color} transparent opacity={0.3} />
        </mesh>
      )}
    </group>
  );
}
