'use client';

import { Box } from '@react-three/drei';
import { Text } from '@react-three/drei';
import { useTheme } from '@/app/ThemeProvider';
import { isOfficeDark } from './officeTheme';

interface VoxelChairProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  seatCode?: string;
}

export default function VoxelChair({ 
  position, 
  rotation = [0, 0, 0],
  color = '#4a5568',
  seatCode,
}: VoxelChairProps) {
  const { officeTheme } = useTheme();
  const isNight = isOfficeDark(officeTheme);
  const legColor = isNight ? '#111827' : '#2d3748';
  const armColor = isNight ? '#1f2937' : '#374151';
  const wheelColor = isNight ? '#0f172a' : '#1f2937';
  const columnColor = isNight ? '#1e293b' : '#2d3748';
  const tagBg = isNight ? '#e2e8f0' : '#0f172a';
  const tagText = isNight ? '#0f172a' : '#f8fafc';

  return (
    <group position={position} rotation={rotation}>
      {/* Seat */}
      <Box args={[0.5, 0.08, 0.5]} position={[0, 0.4, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.7} />
      </Box>

      {/* Backrest */}
      <Box args={[0.5, 0.5, 0.08]} position={[0, 0.65, -0.21]} castShadow>
        <meshStandardMaterial color={color} roughness={0.7} />
      </Box>
      {seatCode ? (
        <group position={[0, 0.67, -0.165]}>
          <Box args={[0.26, 0.18, 0.02]} castShadow>
            <meshStandardMaterial color={tagBg} roughness={0.22} />
          </Box>
          <Text
            position={[0, -0.01, 0.015]}
            fontSize={0.12}
            color={tagText}
            anchorX="center"
            anchorY="middle"
          >
            {seatCode}
          </Text>
        </group>
      ) : null}

      {/* Legs (4) */}
      {/* Front left */}
      <Box args={[0.06, 0.4, 0.06]} position={[-0.18, 0.2, 0.18]} castShadow>
        <meshStandardMaterial color={legColor} />
      </Box>
      {/* Front right */}
      <Box args={[0.06, 0.4, 0.06]} position={[0.18, 0.2, 0.18]} castShadow>
        <meshStandardMaterial color={legColor} />
      </Box>
      {/* Back left */}
      <Box args={[0.06, 0.4, 0.06]} position={[-0.18, 0.2, -0.18]} castShadow>
        <meshStandardMaterial color={legColor} />
      </Box>
      {/* Back right */}
      <Box args={[0.06, 0.4, 0.06]} position={[0.18, 0.2, -0.18]} castShadow>
        <meshStandardMaterial color={legColor} />
      </Box>

      {/* Armrests */}
      <Box args={[0.08, 0.08, 0.3]} position={[-0.21, 0.48, -0.05]} castShadow>
        <meshStandardMaterial color={armColor} />
      </Box>
      <Box args={[0.08, 0.08, 0.3]} position={[0.21, 0.48, -0.05]} castShadow>
        <meshStandardMaterial color={armColor} />
      </Box>

      {/* Wheels (5 - office chair style) */}
      {[0, 72, 144, 216, 288].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        const x = Math.cos(rad) * 0.22;
        const z = Math.sin(rad) * 0.22;
        return (
          <group key={i} position={[x, 0.05, z]}>
            {/* Wheel */}
            <Box args={[0.08, 0.05, 0.08]} castShadow>
              <meshStandardMaterial color={wheelColor} metalness={0.5} />
            </Box>
          </group>
        );
      })}

      {/* Central column */}
      <Box args={[0.08, 0.15, 0.08]} position={[0, 0.125, 0]} castShadow>
        <meshStandardMaterial color={columnColor} metalness={0.4} />
      </Box>
    </group>
  );
}
