'use client';

import { useMemo } from 'react';
import { CanvasTexture, RepeatWrapping } from 'three';
import { officeThemes, type OfficeTheme } from './officeTheme';

function buildMicrocementTexture(gradientTop: string, gradientBottom: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const gradient = ctx.createLinearGradient(0, 0, 512, 512);
  gradient.addColorStop(0, gradientTop);
  gradient.addColorStop(1, gradientBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1800; i++) {
    const shade = 210 + (i % 5) * 3;
    ctx.fillStyle = `rgba(${shade}, ${shade - 2}, ${shade - 5}, 0.05)`;
    ctx.fillRect((i * 37) % 512, (i * 53) % 512, 2, 2);
  }

  for (let y = 48; y < 512; y += 112) {
    ctx.strokeStyle = 'rgba(200, 196, 190, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + 12);
    ctx.stroke();
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(7, 7);
  return texture;
}

function buildWoodTexture(baseColor: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  const plankWidth = 48;
  for (let x = 0; x < 512; x += plankWidth) {
    const tone = 212 + ((x / plankWidth) % 4) * 6;
    ctx.fillStyle = `rgb(${tone}, ${tone - 5}, ${tone - 10})`;
    ctx.fillRect(x, 0, plankWidth - 2, 512);

    ctx.strokeStyle = 'rgba(160, 155, 145, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + plankWidth - 2, 0);
    ctx.lineTo(x + plankWidth - 2, 512);
    ctx.stroke();

    for (let y = 0; y < 512; y += 24) {
      ctx.fillStyle = `rgba(170, 165, 158, ${0.04 + ((x + y) % 3) * 0.015})`;
      ctx.fillRect(x + 4, y + ((x / plankWidth) % 2 === 0 ? 3 : 8), plankWidth - 10, 1.5);
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(4.5, 4.5);
  return texture;
}

export default function Floor({ theme }: { theme: OfficeTheme }) {
  const t = officeThemes[theme];

  const microcementTexture = useMemo(
    () => buildMicrocementTexture(t.floor.microcement[0], t.floor.microcement[1]),
    [t.floor.microcement[0], t.floor.microcement[1]]
  );
  const woodTexture = useMemo(
    () => buildWoodTexture(t.floor.wood),
    [t.floor.wood]
  );

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial map={microcementTexture} roughness={0.93} metalness={0.04} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.01, -0.4]} receiveShadow>
        <planeGeometry args={[16.5, 11.5]} />
        <meshStandardMaterial map={woodTexture} roughness={0.78} metalness={0.04} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[11.15, 0.012, 7.15]} receiveShadow>
        <planeGeometry args={[7.8, 6.8]} />
        <meshStandardMaterial map={woodTexture} roughness={0.65} metalness={0.05} color={t.floor.breakRoom} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, -8.15]} receiveShadow>
        <planeGeometry args={[9.2, 3.2]} />
        <meshStandardMaterial color={t.floor.studyPlatform} roughness={0.8} metalness={0.02} />
      </mesh>

      {/* Zone rugs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6.5, 0.006, 0.5]} receiveShadow>
        <planeGeometry args={[6, 11]} />
        <meshStandardMaterial color={t.floor.rugLeft} roughness={0.92} transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[6.5, 0.006, 0.5]} receiveShadow>
        <planeGeometry args={[6, 11]} />
        <meshStandardMaterial color={t.floor.rugRight} roughness={0.92} transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -6.5]} receiveShadow>
        <planeGeometry args={[14, 2.5]} />
        <meshStandardMaterial color={t.floor.rugCenter} roughness={0.94} transparent opacity={0.3} />
      </mesh>
    </group>
  );
}
