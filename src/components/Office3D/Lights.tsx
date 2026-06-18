'use client';

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { opcThemes, type OpcOfficeTheme } from './opcOfficeConfig';
import { isOfficeDark } from './officeTheme';

export default function Lights({ theme }: { theme: OpcOfficeTheme }) {
  const t = opcThemes[theme];
  const dark = isOfficeDark(theme);
  const { invalidate } = useThree();

  // Force scene re-render when theme changes (needed with frameloop="demand")
  useEffect(() => {
    invalidate();
  }, [theme, invalidate]);

  return (
    <>
      <ambientLight intensity={t.ambientLight.intensity} color={t.ambientLight.color} />

      <directionalLight
        position={t.directionalLight.position}
        intensity={t.directionalLight.intensity}
        color={t.directionalLight.color}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />

      <hemisphereLight
        color={t.hemisphereLight.sky}
        groundColor={t.hemisphereLight.ground}
        intensity={t.hemisphereLight.intensity}
      />

      <pointLight position={[0, 3.8, 0.8]} intensity={t.accentLight.intensity} color={t.accentLight.color} distance={12} />
      <pointLight position={[0, 3.2, 7]} intensity={t.accentLight.intensity * 0.8} color={t.screen.glow} distance={11} />
      <pointLight position={[7.2, 2.2, 5.2]} intensity={dark ? 0.55 : 0.2} color={dark ? '#ffd38a' : '#ffffff'} distance={6} />
      <pointLight position={[-7.5, 2.2, -2.2]} intensity={dark ? 0.35 : 0.14} color={dark ? '#ffe4b5' : '#ffffff'} distance={5} />
    </>
  );
}
