'use client';

import { Box } from '@react-three/drei';
import { useTheme } from '@/app/ThemeProvider';
import { isOfficeDark } from './officeTheme';

interface VoxelKeyboardProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export default function VoxelKeyboard({ position, rotation = [0, 0, 0] }: VoxelKeyboardProps) {
  const { officeTheme } = useTheme();
  const isNight = isOfficeDark(officeTheme);
  const baseColor = isNight ? '#111827' : '#2d3748';
  const keyColor = isNight ? '#0f172a' : '#1f2937';
  const spaceColor = isNight ? '#1f2937' : '#374151';

  return (
    <group position={position} rotation={rotation}>
      {/* Keyboard base */}
      <Box args={[0.8, 0.04, 0.3]} position={[0, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={baseColor} roughness={0.8} />
      </Box>

      {/* Key row - top (numbers) */}
      {Array.from({ length: 10 }).map((_, i) => (
        <Box
          key={`top-${i}`}
          args={[0.06, 0.03, 0.06]}
          position={[-0.32 + i * 0.072, 0.035, -0.08]}
          castShadow
        >
          <meshStandardMaterial color={keyColor} />
        </Box>
      ))}

      {/* Key row - middle (QWERTY) */}
      {Array.from({ length: 9 }).map((_, i) => (
        <Box
          key={`mid-${i}`}
          args={[0.06, 0.03, 0.06]}
          position={[-0.28 + i * 0.072, 0.035, -0.01]}
          castShadow
        >
          <meshStandardMaterial color={keyColor} />
        </Box>
      ))}

      {/* Key row - bottom (ASDF) */}
      {Array.from({ length: 8 }).map((_, i) => (
        <Box
          key={`low-${i}`}
          args={[0.06, 0.03, 0.06]}
          position={[-0.24 + i * 0.072, 0.035, 0.06]}
          castShadow
        >
          <meshStandardMaterial color={keyColor} />
        </Box>
      ))}

      {/* Space bar */}
      <Box args={[0.35, 0.03, 0.06]} position={[0, 0.035, 0.13]} castShadow>
        <meshStandardMaterial color={spaceColor} />
      </Box>

      {/* Cable */}

      <Box args={[0.02, 0.02, 0.15]} position={[0.35, -0.01, 0.22]} castShadow>
        <meshStandardMaterial color={keyColor} />
      </Box>
    </group>
  );
}
