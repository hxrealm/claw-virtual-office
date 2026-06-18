'use client';

import { Box } from '@react-three/drei';
import { useTheme } from '@/app/ThemeProvider';
import { isOfficeDark } from './officeTheme';

interface VoxelMacMiniProps {
  position: [number, number, number];
}

export default function VoxelMacMini({ position }: VoxelMacMiniProps) {
  const { officeTheme } = useTheme();
  const isNight = isOfficeDark(officeTheme);
  const bodyColor = isNight ? '#374151' : '#d1d5db';
  const topColor = isNight ? '#4b5563' : '#f3f4f6';
  const logoColor = isNight ? '#94a3b8' : '#9ca3af';
  const logoEmissive = isNight ? '#1e3a8a' : '#6b7280';
  const portColor = isNight ? '#0f172a' : '#1f2937';
  const footColor = isNight ? '#020617' : '#1f2937';

  return (
    <group position={position}>
      {/* Main body (Mac mini - low square) */}
      <Box args={[0.2, 0.05, 0.2]} position={[0, 0.025, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={bodyColor} metalness={0.7} roughness={0.3} />
      </Box>

      {/* Top edge */}
      <Box args={[0.21, 0.01, 0.21]} position={[0, 0.055, 0]} castShadow>
        <meshStandardMaterial color={topColor} metalness={0.6} roughness={0.2} />
      </Box>

      {/* Apple logo (simple) */}
      <Box args={[0.04, 0.04, 0.01]} position={[0, 0.03, 0.105]} castShadow>
        <meshStandardMaterial color={logoColor} emissive={logoEmissive} emissiveIntensity={isNight ? 0.18 : 0.3} />
      </Box>

      {/* Front ports (small black rectangles) */}
      <Box args={[0.015, 0.008, 0.005]} position={[-0.04, 0.03, 0.105]} castShadow>
        <meshStandardMaterial color={portColor} />
      </Box>
      <Box args={[0.015, 0.008, 0.005]} position={[-0.02, 0.03, 0.105]} castShadow>
        <meshStandardMaterial color={portColor} />
      </Box>

      {/* Power LED (green) */}
      <Box args={[0.008, 0.008, 0.003]} position={[0.06, 0.03, 0.105]} castShadow>
        <meshStandardMaterial 
          color="#22c55e" 
          emissive="#15803d" 
          emissiveIntensity={0.8}
        />
      </Box>

      {/* Rubber feet (4 corners) */}
      {[-0.08, 0.08].map(x => 
        [-0.08, 0.08].map((z, i) => (
          <Box
            key={`foot-${x}-${z}`}
            args={[0.03, 0.005, 0.03]}
            position={[x, 0.0025, z]}
            receiveShadow
          >
            <meshStandardMaterial color="#1f2937" roughness={1} />
          </Box>
        ))
      )}
    </group>
  );
}
