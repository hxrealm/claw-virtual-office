'use client';

import { useRef } from 'react';
import { Box } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { useTheme } from '@/app/ThemeProvider';
import { isOfficeDark } from './officeTheme';

interface VoxelMonitorProps {
  /** Width of the monitor (default 1.2) */
  width?: number;
  /** Height of the monitor screen area (default 0.72) */
  height?: number;
  /** Position relative to parent group */
  position?: [number, number, number];
  /** Status for screen glow color */
  status?: 'working' | 'thinking' | 'idle' | 'error' | 'sleeping';
  /** Whether to animate the screen (pulse on thinking) */
  animate?: boolean;
}

export default function VoxelMonitor({
  width = 1.2,
  height = 0.72,
  position = [0, 0, 0],
  status = 'idle',
  animate = false,
}: VoxelMonitorProps) {
  const panelRef = useRef<Mesh>(null);
  const { officeTheme } = useTheme();
  const dark = isOfficeDark(officeTheme);

  // Pulse animation when thinking
  useFrame((state) => {
    if (panelRef.current && animate && status === 'thinking') {
      panelRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.03);
    }
  });

  const getScreenColor = () => {
    switch (status) {
      case 'working': return dark ? '#0f2318' : '#0a1a10';
      case 'thinking': return dark ? '#0f1a2e' : '#080e1a';
      case 'error': return dark ? '#2e0f0f' : '#1a0808';
      case 'sleeping': return dark ? '#0b1f3a' : '#10284d';
      case 'idle':
      default: return dark ? '#0b1f3a' : '#10284d';
    }
  };

  const getScreenEmissive = () => {
    switch (status) {
      case 'working': return '#22c55e';
      case 'thinking': return '#3b82f6';
      case 'error': return '#ef4444';
      case 'sleeping': return '#3b82f6';
      case 'idle':
      default: return '#3b82f6';
    }
  };

  const getScreenEmissiveIntensity = () => {
    switch (status) {
      case 'working': return dark ? 0.5 : 0.35;
      case 'thinking': return dark ? 0.7 : 0.5;
      case 'error': return dark ? 0.5 : 0.35;
      case 'sleeping': return dark ? 0.28 : 0.22;
      case 'idle':
      default: return dark ? 0.38 : 0.3;
    }
  };

  const bezelColor = dark ? '#1a1d24' : '#2d3038';
  const backColor = dark ? '#252830' : '#3a3d45';
  const standColor = dark ? '#4a4d55' : '#6b6e75';
  const baseColor = dark ? '#3a3d44' : '#55585f';

  return (
    <group position={position}>
      {/* Monitor back casing */}
      <Box args={[width + 0.06, height + 0.08, 0.06]} position={[0, 0, 0]}>
        <meshStandardMaterial color={backColor} roughness={0.45} metalness={0.15} />
      </Box>

      {/* Bezel / frame */}
      <Box args={[width + 0.04, height + 0.06, 0.02]} position={[0, 0, 0.035]}>
        <meshStandardMaterial color={bezelColor} roughness={0.35} metalness={0.2} />
      </Box>

      {/* Screen panel with glow */}
      <Box ref={panelRef} args={[width - 0.08, height - 0.08, 0.01]} position={[0, 0, 0.05]}>
        <meshStandardMaterial
          color={getScreenColor()}
          emissive={getScreenEmissive()}
          emissiveIntensity={getScreenEmissiveIntensity()}
          roughness={0.3}
          metalness={0.1}
        />
      </Box>

      {/* Screen content lines — simulated UI elements */}
      {(
        <>
          {/* Top title bar */}
          <Box args={[width - 0.24, 0.03, 0.005]} position={[0, height * 0.28, 0.057]}>
            <meshStandardMaterial
              color={getScreenEmissive()}
              emissive={getScreenEmissive()}
              emissiveIntensity={getScreenEmissiveIntensity() * 0.6}
              roughness={0.2}
              transparent
              opacity={0.6}
            />
          </Box>
          {/* Content area — two horizontal bars */}
          <Box args={[width - 0.28, 0.025, 0.005]} position={[0, height * 0.06, 0.057]}>
            <meshStandardMaterial
              color={getScreenEmissive()}
              emissive={getScreenEmissive()}
              emissiveIntensity={getScreenEmissiveIntensity() * 0.5}
              roughness={0.2}
              transparent
              opacity={0.45}
            />
          </Box>
          <Box args={[width - 0.2, 0.025, 0.005]} position={[0, -height * 0.06, 0.057]}>
            <meshStandardMaterial
              color={getScreenEmissive()}
              emissive={getScreenEmissive()}
              emissiveIntensity={getScreenEmissiveIntensity() * 0.5}
              roughness={0.2}
              transparent
              opacity={0.45}
            />
          </Box>
          {/* Bottom shorter bar */}
          <Box args={[width - 0.4, 0.025, 0.005]} position={[0, -height * 0.18, 0.057]}>
            <meshStandardMaterial
              color={getScreenEmissive()}
              emissive={getScreenEmissive()}
              emissiveIntensity={getScreenEmissiveIntensity() * 0.4}
              roughness={0.2}
              transparent
              opacity={0.35}
            />
          </Box>
        </>
      )}

      {/* Stand neck — slim vertical pole */}
      <Box args={[0.05, 0.28, 0.05]} position={[0, -height / 2 - 0.18, 0.02]}>
        <meshStandardMaterial color={standColor} roughness={0.3} metalness={0.5} />
      </Box>

      {/* Stand base — flat rectangular plate */}
      <Box args={[width * 0.32, 0.03, width * 0.2]} position={[0, -height / 2 - 0.33, 0.04]}>
        <meshStandardMaterial color={baseColor} roughness={0.25} metalness={0.55} />
      </Box>

      {/* Status LED indicator — tiny dot at bottom-right of bezel */}
      <Box args={[0.03, 0.03, 0.005]} position={[width * 0.35, -height * 0.42, 0.048]}>
        <meshStandardMaterial
          color={getScreenEmissive()}
          emissive={getScreenEmissive()}
          emissiveIntensity={0.8}
          roughness={0.1}
        />
      </Box>
    </group>
  );
}
