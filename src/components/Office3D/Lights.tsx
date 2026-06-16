'use client';

import { officeThemes, type OfficeTheme } from './officeTheme';

export default function Lights({ theme }: { theme: OfficeTheme }) {
  const t = officeThemes[theme];

  return (
    <>
      <ambientLight intensity={t.ambientLight.intensity} color={t.ambientLight.color} />

      <directionalLight
        position={[-8, 14, 10]}
        intensity={t.directionalLight.intensity}
        color={t.directionalLight.color}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      <hemisphereLight args={[t.hemisphereLight.sky, t.hemisphereLight.ground, t.hemisphereLight.intensity]} />

      <directionalLight position={[-15, 6, 2]} intensity={t.fillLeft.intensity} color={t.fillLeft.color} />
      <directionalLight position={[15, 6, 2]} intensity={t.fillRight.intensity} color={t.fillRight.color} />

      <pointLight position={[0, 4.3, 0.5]} intensity={t.pointCentral.intensity} color={t.pointCentral.color} distance={11} />
      <pointLight position={[11.5, 2.8, 7.1]} intensity={t.pointBreak.intensity} color={t.pointBreak.color} distance={9} />
      <pointLight position={[-7.5, 3.0, -2.0]} intensity={t.pointStudy.intensity} color={t.pointStudy.color} distance={7} />
    </>
  );
}
