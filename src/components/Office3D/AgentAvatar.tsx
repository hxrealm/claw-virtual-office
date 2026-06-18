'use client';

 import { useCallback, useEffect, useRef, useState } from 'react';
 import { useFrame } from '@react-three/fiber';
 import { Text } from '@react-three/drei';
 import { Group, Vector3 } from 'three';
import VoxelAvatar from './VoxelAvatar';
import type { AgentConfig, AgentState } from './agentsConfig';
import { useTranslation } from "@/i18n/context";
import { useTheme } from '@/app/ThemeProvider';
import { isOfficeDark } from './officeTheme';

interface AgentAvatarProps {
  agent: AgentConfig;
  state: AgentState;
}

const MOVE_SPEED = 6;
const SNAP_THRESHOLD = 0.05;
const EMPTY_DEBUG_AVATARS = 0;
const OFFICE_AVATAR_DEBUG_QUERY_PARAM = 'officeAvatarDebug';

type AvatarDebugPosition = {
  x: number;
  y: number;
  z: number;
};

type OfficeAvatarDebugEntry = {
  id: string;
  status: AgentState['status'];
  currentPosition: AvatarDebugPosition;
  targetPosition: AvatarDebugPosition;
  rotationY: number;
  restPose: AgentConfig['restPose'] | 'sit';
  isSleeping: boolean;
};

type OfficeAvatarDebugState = {
  avatars: Record<string, OfficeAvatarDebugEntry>;
  updatedAt: number;
};

declare global {
  interface Window {
    __officeAvatarDebug?: OfficeAvatarDebugState;
  }
}

const debugWorldPosition = new Vector3();
const scratchDirection = new Vector3();
function getDeskWorkPosition(agent: AgentConfig) {
  return new Vector3(...(agent.workPosition ?? agent.seatPosition));
}

function getMainDeskSleepingPosition(agent: AgentConfig) {
  const [x, y, z] = agent.seatPosition;
  return new Vector3(x, y, z + 0.22);
}

function getOffDeskPosition(agent: AgentConfig) {
  return new Vector3(...(agent.restPosition ?? agent.seatPosition));
}

function toDebugPosition(vector: Vector3): AvatarDebugPosition {
  return {
    x: Number(vector.x.toFixed(3)),
    y: Number(vector.y.toFixed(3)),
    z: Number(vector.z.toFixed(3)),
  };
}

function ensureOfficeAvatarDebugState() {
  if (typeof window === 'undefined') {
    return null;
  }

  window.__officeAvatarDebug ??= {
    avatars: {},
    updatedAt: Date.now(),
  };

  return window.__officeAvatarDebug;
}

function isOfficeAvatarDebugEnabled() {
  if (typeof window === 'undefined') {
    return false;
  }

  return new URLSearchParams(window.location.search).get(OFFICE_AVATAR_DEBUG_QUERY_PARAM) === '1';
}

function areDebugPositionsEqual(left: AvatarDebugPosition, right: AvatarDebugPosition) {
  return left.x === right.x && left.y === right.y && left.z === right.z;
}

function areDebugEntriesEqual(left: OfficeAvatarDebugEntry | undefined, right: OfficeAvatarDebugEntry) {
  if (!left) {
    return false;
  }

  return (
    left.status === right.status
    && left.rotationY === right.rotationY
    && left.restPose === right.restPose
    && left.isSleeping === right.isSleeping
    && areDebugPositionsEqual(left.currentPosition, right.currentPosition)
    && areDebugPositionsEqual(left.targetPosition, right.targetPosition)
  );
}

export default function AgentAvatar({ agent, state }: AgentAvatarProps) {
  const groupRef = useRef<Group>(null);
  const currentPos = useRef(new Vector3(...agent.seatPosition));
  const initialized = useRef(false);
  const prevStatus = useRef<string>('');
  const arrivedAtRest = useRef(false);
  const [hovered, setHovered] = useState(false);
  const { t } = useTranslation();
  const { officeTheme } = useTheme();

  const status = state?.status ?? 'idle';
  const isMain = agent.isMain === true;
  const isDebugEnabled = isOfficeAvatarDebugEnabled();
  const isResting = status === 'sleeping';
  const isDeskWorking = status === 'working';
  const isDeskIdle = status === 'idle';
  const isOffDeskStatus = status === 'thinking' || status === 'error';
  const restPose = agent.restPose ?? 'sit';

  const getInitialPosition = () => {
    if (isResting && !isMain && agent.restPosition) {
      return new Vector3(...agent.restPosition);
    }
    return new Vector3(...agent.seatPosition);
  };

  const getTarget = (): Vector3 => {
    if (isDeskWorking) {
      return getDeskWorkPosition(agent);
    }
    if (isResting) {
      if (isMain) {
        return getMainDeskSleepingPosition(agent);
      }
      return new Vector3(...(agent.restPosition ?? agent.seatPosition));
    }
    if (isOffDeskStatus) {
      return getOffDeskPosition(agent);
    }
    return new Vector3(...agent.seatPosition);
  };

  const getTargetRotation = (target?: Vector3) => {
    const rotationOffset = agent.rotationOffset ?? 0;
    if (isDeskWorking || isDeskIdle) {
      return agent.faceDirection + rotationOffset;
    }
    if (isResting) {
      if (isMain) {
        return agent.faceDirection + rotationOffset;
      }
      if (!arrivedAtRest.current && target) {
        scratchDirection.subVectors(target, currentPos.current).setY(0);
        if (scratchDirection.lengthSq() > 0.001) {
          return Math.atan2(scratchDirection.x, scratchDirection.z) + rotationOffset;
        }
      }
      if (agent.restRotation !== undefined) {
        return agent.restRotation + rotationOffset;
      }
    }
    if (isOffDeskStatus && agent.restRotation !== undefined) {
      return agent.restRotation + rotationOffset;
    }
    return agent.faceDirection + rotationOffset;
  };

  const avatarScale = (agent.scale ?? (isMain ? 1.5 : 1)) * 3;
  const isSleeping = status === 'sleeping';
  const isSitting = isDeskWorking || isDeskIdle || (isResting && arrivedAtRest.current);
  const effectiveScale = isMain && isSitting
    ? avatarScale * 0.72
    : isDeskWorking
      ? avatarScale * (isMain ? 0.6 : 0.64)
      : avatarScale;
  const hasDisplayName = agent.name.trim().length > 0;
  const labelColor = isOfficeDark(officeTheme) ? '#e5edf8' : '#2f2f33';
  const labelOutline = isOfficeDark(officeTheme) ? '#0f172a' : '#f4f4f5';

  const cleanupDebugSnapshot = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const debugState = window.__officeAvatarDebug;
    const hadAvatarEntry = Boolean(debugState?.avatars[agent.id]);

    if (!debugState || !hadAvatarEntry) {
      return;
    }

    delete debugState.avatars[agent.id];

    if (Object.keys(debugState.avatars).length === EMPTY_DEBUG_AVATARS) {
      delete window.__officeAvatarDebug;
      return;
    }

    debugState.updatedAt = Date.now();
  }, [agent.id]);

  const publishDebugSnapshot = (target: Vector3) => {
    if (typeof window === 'undefined' || !groupRef.current || !isDebugEnabled) {
      return;
    }

    const debugState = ensureOfficeAvatarDebugState();
    if (!debugState) {
      return;
    }

    groupRef.current.getWorldPosition(debugWorldPosition);

    const nextSnapshot: OfficeAvatarDebugEntry = {
      id: agent.id,
      status,
      currentPosition: toDebugPosition(debugWorldPosition),
      targetPosition: toDebugPosition(target),
      rotationY: Number(groupRef.current.rotation.y.toFixed(3)),
      restPose,
      isSleeping,
    };

    if (areDebugEntriesEqual(debugState.avatars[agent.id], nextSnapshot)) {
      return;
    }

    debugState.avatars[agent.id] = nextSnapshot;
    debugState.updatedAt = Date.now();
  };

  useFrame((_state, delta) => {
    if (!groupRef.current) return;

    // Initialize position on first frame
    if (!initialized.current) {
      initialized.current = true;
      const initPos = getInitialPosition();
      currentPos.current.copy(initPos);
      groupRef.current.position.copy(initPos);
      arrivedAtRest.current = isResting;
      groupRef.current.rotation.y = getTargetRotation(getTarget());
    }

    // Reset arrival state when not sleeping
    if (!isResting) {
      arrivedAtRest.current = false;
    }

    const target = getTarget();
    const direction = new Vector3().subVectors(target, currentPos.current);
    const distance = direction.length();

    if (distance < SNAP_THRESHOLD) {
      if (!currentPos.current.equals(target)) {
        currentPos.current.copy(target);
        groupRef.current.position.copy(target);
      }
      groupRef.current.rotation.y = getTargetRotation(target);
      if (isResting && !arrivedAtRest.current) {
        arrivedAtRest.current = true;
        requestAnimationFrame(() => {});
      }
      publishDebugSnapshot(target);
      return;
    }

    direction.normalize().multiplyScalar(Math.min(MOVE_SPEED * delta, distance));
    currentPos.current.add(direction);
    groupRef.current.position.copy(currentPos.current);
    groupRef.current.rotation.y = isMain && (isDeskWorking || isDeskIdle || isResting)
      ? getTargetRotation(target)
      : Math.atan2(direction.x, direction.z);
    publishDebugSnapshot(target);
  });

  if (prevStatus.current !== status) {
    prevStatus.current = status;
    requestAnimationFrame(() => {});
  }

  useEffect(() => {
    if (isDebugEnabled) {
      return;
    }

    cleanupDebugSnapshot();
  }, [cleanupDebugSnapshot, isDebugEnabled]);

  useEffect(() => {
    return () => {
      cleanupDebugSnapshot();
    };
  }, [cleanupDebugSnapshot]);

  return (
    <group
      ref={groupRef}
      scale={effectiveScale}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <VoxelAvatar
        agent={agent}
        position={[0, 0, 0]}
        isWorking={status === 'working'}
        isThinking={status === 'thinking'}
        isError={status === 'error'}
        isSitting={isSitting}
        isSleeping={isSleeping}
        sleepPose={restPose}
      />
      {hasDisplayName && hovered ? (
        <Text
          position={[0, 1.08, 0]}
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
      ) : null}
    </group>
  );
}
