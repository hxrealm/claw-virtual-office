'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box } from '@react-three/drei';
import type { Group } from 'three';
import type { AgentConfig } from './agentsConfig';
import { useTheme } from '@/app/ThemeProvider';
import { isOfficeDark } from './officeTheme';

interface VoxelAvatarProps {
  agent: AgentConfig;
  position: [number, number, number];
  isWorking?: boolean;
  isThinking?: boolean;
  isError?: boolean;
  isSitting?: boolean;
  isSleeping?: boolean;
  sleepPose?: 'sit' | 'lie';
  hideStatusIndicator?: boolean;
}

interface AvatarLegProps {
  x: number;
  pose: 'stand' | 'sit' | 'office';
  pantsColor: string;
}

function AvatarLeg({ x, pose, pantsColor }: AvatarLegProps) {
  if (pose === 'stand') {
    return (
      <group position={[x, -0.09, 0]}>
        <Box args={[0.09, 0.18, 0.09]} castShadow>
          <meshStandardMaterial color={pantsColor} />
        </Box>
        <Box args={[0.09, 0.04, 0.12]} position={[0, -0.11, 0.015]} castShadow>
          <meshStandardMaterial color="#1f2937" />
        </Box>
      </group>
    );
  }

  if (pose === 'office') {
    return (
      <group position={[x, -0.04, 0.1]}>
        <Box args={[0.09, 0.08, 0.12]} position={[0, 0, 0.03]} castShadow>
          <meshStandardMaterial color={pantsColor} />
        </Box>
        <Box args={[0.08, 0.1, 0.08]} position={[0, -0.085, 0.12]} castShadow>
          <meshStandardMaterial color={pantsColor} />
        </Box>
        <Box args={[0.09, 0.035, 0.11]} position={[0, -0.145, 0.13]} castShadow>
          <meshStandardMaterial color="#1f2937" />
        </Box>
      </group>
    );
  }

  return (
    <group position={[x, -0.06, 0.04]}>
      <Box args={[0.09, 0.09, 0.14]} position={[0, 0, 0.05]} castShadow>
        <meshStandardMaterial color={pantsColor} />
      </Box>
      <Box args={[0.08, 0.12, 0.08]} position={[0, -0.1, 0.12]} castShadow>
        <meshStandardMaterial color={pantsColor} />
      </Box>
      <Box args={[0.09, 0.035, 0.11]} position={[0, -0.17, 0.12]} castShadow>
        <meshStandardMaterial color="#1f2937" />
      </Box>
    </group>
  );
}

export default function VoxelAvatar({
  agent,
  position,
  isWorking = false,
  isThinking = false,
  isError = false,
  isSitting = false,
  isSleeping = false,
  sleepPose = 'sit',
  hideStatusIndicator = false,
}: VoxelAvatarProps) {
  const groupRef = useRef<Group>(null);
  const poseRef = useRef<Group>(null);
  const torsoRef = useRef<Group>(null);
  const leftArmRef = useRef<Group>(null);
  const rightArmRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const { officeTheme } = useTheme();
  const isNightTheme = isOfficeDark(officeTheme);

  const bodyPose = isSleeping ? sleepPose : isSitting ? 'sit' : 'stand';
  const isSeatedPose = bodyPose === 'sit';
  const isOfficeWorkingPose = isWorking;
  const isMainAgent = agent.isMain === true;
  const useMainDeskIdlePose = isMainAgent && isSitting && !isSleeping && !isWorking;
  const useMainDeskPose = isMainAgent && isSitting && !isSleeping;
  const useMainDeskSleepingPose = isMainAgent && isSleeping && bodyPose === 'sit';
  const useMainDeskSeatedPose = isMainAgent && isSitting;

  useFrame((state) => {
    if (!groupRef.current || !poseRef.current || !torsoRef.current || !headRef.current || !leftArmRef.current || !rightArmRef.current) {
      return;
    }

    if (bodyPose === 'lie') {
      poseRef.current.position.set(0, 0.1, 0.02);
      poseRef.current.rotation.set(-Math.PI / 2, 0, 0);
      torsoRef.current.position.set(0, 0.01, 0);
      torsoRef.current.rotation.set(0, 0, 0);
      headRef.current.position.set(0, 0.35, 0);
      headRef.current.rotation.set(0, 0, 0);
      leftArmRef.current.position.set(-0.15, 0.16, -0.01);
      rightArmRef.current.position.set(0.15, 0.16, -0.01);
      leftArmRef.current.rotation.set(-0.12, 0, 0.08);
      rightArmRef.current.rotation.set(-0.12, 0, -0.08);
    } else {
      poseRef.current.position.set(0, 0, 0);
      poseRef.current.rotation.set(0, 0, 0);
      torsoRef.current.position.set(0, isSeatedPose ? -0.04 : 0, isSeatedPose ? 0.045 : 0);
      torsoRef.current.rotation.set(isSeatedPose ? 0.1 : 0, 0, 0);
      headRef.current.position.set(0, isSeatedPose ? 0.32 : 0.35, isSeatedPose ? 0.03 : 0);
      headRef.current.rotation.set(0, 0, 0);
      leftArmRef.current.position.set(-0.13, isSeatedPose ? 0.145 : 0.18, isSeatedPose ? 0.04 : 0);
      rightArmRef.current.position.set(0.13, isSeatedPose ? 0.145 : 0.18, isSeatedPose ? 0.04 : 0);
      leftArmRef.current.rotation.set(isSeatedPose ? -0.72 : 0, isSeatedPose ? 0.08 : 0, isSeatedPose ? 0.12 : 0);
      rightArmRef.current.rotation.set(isSeatedPose ? -0.72 : 0, isSeatedPose ? -0.08 : 0, isSeatedPose ? -0.12 : 0);

      if (useMainDeskSeatedPose) {
        poseRef.current.position.set(0, -0.052, -0.042);
        torsoRef.current.position.set(0, -0.042, -0.01);
        torsoRef.current.rotation.set(-0.03, 0, 0);
        headRef.current.position.set(0, 0.304, 0.098);
        headRef.current.rotation.set(-0.1, 0, 0);
        leftArmRef.current.position.set(-0.136, 0.092, -0.056);
        rightArmRef.current.position.set(0.136, 0.092, -0.056);
        leftArmRef.current.rotation.set(-0.24, 0.03, 0.04);
        rightArmRef.current.rotation.set(-0.24, -0.03, -0.04);
      }

      if (useMainDeskIdlePose) {
        torsoRef.current.rotation.set(-0.055, 0, 0);
        headRef.current.position.set(0, 0.322, 0.122);
        headRef.current.rotation.set(-0.135, 0, 0);
        leftArmRef.current.position.set(-0.14, 0.106, -0.084);
        rightArmRef.current.position.set(0.14, 0.106, -0.084);
        leftArmRef.current.rotation.set(-0.12, 0.025, 0.03);
        rightArmRef.current.rotation.set(-0.12, -0.025, -0.03);
      } else if (useMainDeskPose) {
        poseRef.current.position.set(0, -0.058, -0.028);
        torsoRef.current.position.set(0, -0.048, -0.004);
        torsoRef.current.rotation.set(0.02, 0, 0);
        headRef.current.position.set(0, 0.29, 0.052);
        headRef.current.rotation.set(-0.065, 0, 0);
        leftArmRef.current.position.set(-0.128, 0.07, -0.022);
        rightArmRef.current.position.set(0.128, 0.07, -0.022);
        leftArmRef.current.rotation.set(-0.68, 0.05, 0.06);
        rightArmRef.current.rotation.set(-0.68, -0.05, -0.06);
      }

      if (useMainDeskSleepingPose) {
        poseRef.current.position.set(0, -0.05, -0.046);
        torsoRef.current.position.set(0, -0.04, -0.018);
        torsoRef.current.rotation.set(-0.075, 0, 0);
        headRef.current.position.set(0, 0.304, 0.1);
        headRef.current.rotation.set(-0.16, 0, 0);
        leftArmRef.current.position.set(-0.132, 0.084, -0.062);
        rightArmRef.current.position.set(0.132, 0.084, -0.062);
        leftArmRef.current.rotation.set(-0.34, 0.04, 0.05);
        rightArmRef.current.rotation.set(-0.34, -0.04, -0.05);
      }
    }

    if (isWorking) {
      const time = state.clock.elapsedTime * (isMainAgent ? 8 : 10);
      const tapAmplitude = isMainAgent ? 0.022 : 0.03;
      const leftTap = Math.sin(time) * tapAmplitude;
      const rightTap = Math.sin(time + Math.PI) * tapAmplitude;

      if (isMainAgent) {
        poseRef.current.position.set(0, -0.058, -0.028);
        torsoRef.current.position.set(0, -0.048, -0.004);
        torsoRef.current.rotation.set(0.02 + Math.sin(time * 0.16) * 0.0015, 0, 0);
        headRef.current.position.set(0, 0.29 + Math.sin(time * 0.2) * 0.0012, 0.052);
        headRef.current.rotation.set(-0.07, 0, 0);

        leftArmRef.current.position.set(-0.128, 0.07 + leftTap * 0.04, -0.022 + leftTap * 0.08);
        rightArmRef.current.position.set(0.128, 0.07 + rightTap * 0.04, -0.022 + rightTap * 0.08);
        leftArmRef.current.rotation.set(-0.68 + leftTap * 0.14, 0.05, 0.06);
        rightArmRef.current.rotation.set(-0.68 + rightTap * 0.14, -0.05, -0.06);
      } else {
        poseRef.current.position.set(0, -0.106, 0.006);
        torsoRef.current.position.set(0, -0.108, 0.016);
        torsoRef.current.rotation.set(0.135 + Math.sin(time * 0.18) * 0.006, 0, 0);
        headRef.current.position.set(0, 0.21 + Math.sin(time * 0.24) * 0.003, 0.016);
        headRef.current.rotation.set(-0.07, 0, 0);

        leftArmRef.current.position.set(-0.136, 0.018 + leftTap * 0.22, 0.055 + leftTap * 0.46);
        rightArmRef.current.position.set(0.136, 0.018 + rightTap * 0.22, 0.055 + rightTap * 0.46);
        leftArmRef.current.rotation.set(-1.7 + leftTap * 0.92, 0.1, 0.14);
        rightArmRef.current.rotation.set(-1.7 + rightTap * 0.92, -0.1, -0.14);
      }
    }

    if (isThinking) {
      headRef.current.position.y = 0.35 + Math.sin(state.clock.elapsedTime * 2) * 0.03;
      headRef.current.rotation.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }

    if (isError) {
      headRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 5) * 0.1;
      headRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 4) * 0.15;
    }

    if (!isWorking && !isThinking && !isError && bodyPose === 'stand') {
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.01;
    } else {
      groupRef.current.position.y = position[1];
    }
  });

  const skinColor = '#ffa07a';
  const shirtColor = agent.color;
  const pantsColor = isNightTheme ? '#334155' : '#4a5568';
  const indicatorColor = isError ? '#ff4444' : isWorking ? '#ffaa00' : isSleeping ? '#8ab4f8' : '#6ee7b7';
  const sleepingShirtColor = isNightTheme ? '#64748b' : '#b7c2d0';
  const effectiveShirtColor = isSleeping ? sleepingShirtColor : shirtColor;
  const eyeColor = isNightTheme ? '#cbd5e1' : '#1f2937';
  const mouthColor = isNightTheme ? '#94a3b8' : '#000000';
  const indicatorIntensity = isWorking || isError ? 1.0 : isSleeping ? 0.2 : (isNightTheme ? 0.28 : 0.45);
  const headYOffset = isSleeping && bodyPose === 'sit' ? 0.28 : 0.35;
  const indicatorPosition = bodyPose === 'lie' ? [0, 0.18, -0.12] as const : [0, isSleeping ? 0.32 : 0.42, 0] as const;

  return (
    <group ref={groupRef} position={position}>
      <group ref={poseRef}>
        <group ref={torsoRef}>
          <group ref={headRef} position={[0, headYOffset, 0]}>
            <Box args={[0.2, 0.2, 0.2]} castShadow>
              <meshStandardMaterial color={skinColor} />
            </Box>
            <Box args={[0.04, 0.04, 0.02]} position={[-0.05, 0.02, 0.11]} castShadow>
              <meshStandardMaterial color={eyeColor} />
            </Box>
            <Box args={[0.04, 0.04, 0.02]} position={[0.05, 0.02, 0.11]} castShadow>
              <meshStandardMaterial color={eyeColor} />
            </Box>
            {!isError && (
              <Box args={[0.08, 0.02, 0.01]} position={[0, -0.04, 0.11]} castShadow>
                <meshStandardMaterial color={mouthColor} />
              </Box>
            )}
            {isError && (
              <Box args={[0.08, 0.02, 0.01]} position={[0, -0.06, 0.11]} rotation={[0, 0, Math.PI]} castShadow>
                <meshStandardMaterial color="#ef4444" />
              </Box>
            )}
            {isThinking && (
              <>
                <mesh position={[-0.15, 0.15, 0]}>
                  <sphereGeometry args={[0.02]} />
                  <meshBasicMaterial color="#3b82f6" transparent opacity={0.6} />
                </mesh>
                <mesh position={[-0.18, 0.2, 0]}>
                  <sphereGeometry args={[0.03]} />
                  <meshBasicMaterial color="#3b82f6" transparent opacity={0.5} />
                </mesh>
                <mesh position={[-0.22, 0.26, 0]}>
                  <sphereGeometry args={[0.04]} />
                  <meshBasicMaterial color="#3b82f6" transparent opacity={0.4} />
                </mesh>
              </>
            )}
          </group>

          <Box args={[0.2, 0.25, 0.12]} position={[0, 0.125, 0]} castShadow>
            <meshStandardMaterial color={effectiveShirtColor} />
          </Box>

          <group ref={leftArmRef} position={[-0.12, 0.18, 0]}>
            <Box args={[0.08, 0.2, 0.08]} position={[0, -0.1, 0]} castShadow>
              <meshStandardMaterial color={effectiveShirtColor} />
            </Box>
            <Box args={[0.08, 0.06, 0.08]} position={[0, -0.23, 0]} castShadow>
              <meshStandardMaterial color={skinColor} />
            </Box>
          </group>

          <group ref={rightArmRef} position={[0.12, 0.18, 0]}>
            <Box args={[0.08, 0.2, 0.08]} position={[0, -0.1, 0]} castShadow>
              <meshStandardMaterial color={effectiveShirtColor} />
            </Box>
            <Box args={[0.08, 0.06, 0.08]} position={[0, -0.23, 0]} castShadow>
              <meshStandardMaterial color={skinColor} />
            </Box>
          </group>
        </group>

        <AvatarLeg x={-0.05} pose={(isOfficeWorkingPose || useMainDeskSeatedPose) ? 'office' : bodyPose === 'sit' ? 'sit' : 'stand'} pantsColor={pantsColor} />
        <AvatarLeg x={0.05} pose={(isOfficeWorkingPose || useMainDeskSeatedPose) ? 'office' : bodyPose === 'sit' ? 'sit' : 'stand'} pantsColor={pantsColor} />
      </group>

      {!hideStatusIndicator && (
        <mesh position={indicatorPosition}>
          <sphereGeometry args={[0.03]} />
          <meshStandardMaterial
            color={indicatorColor}
            emissive={indicatorColor}
            emissiveIntensity={indicatorIntensity}
          />
        </mesh>
      )}

      {isError && (
        <>
          <mesh position={[0.15, 0.3, 0]}>
            <boxGeometry args={[0.02, 0.02, 0.02]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <mesh position={[-0.15, 0.25, 0]}>
            <boxGeometry args={[0.02, 0.02, 0.02]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>
        </>
      )}
    </group>
  );
}
