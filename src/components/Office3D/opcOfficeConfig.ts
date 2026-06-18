import type { LucideIcon } from 'lucide-react';
import {
  Bird,
  BriefcaseBusiness,
  Building2,
  Coffee,
  Compass,
  DoorOpen,
  Dumbbell,
  Handshake,
  Monitor,
  Route,
  Warehouse,
} from 'lucide-react';

export type OpcOfficeTheme = 'day' | 'night' | 'trendy-day' | 'trendy-night' | 'business-day' | 'business-night';

export interface OpcCameraPreset {
  id: string;
  camera: {
    position: [number, number, number];
    fov: number;
  };
  orbitTarget: [number, number, number];
}

export interface OpcRoomBounds {
  x: number;
  z: number;
  width: number;
  depth: number;
}

export interface OpcRoomConfig {
  id: string;
  name: string;
  bounds: OpcRoomBounds;
  wallSides?: Array<'north' | 'south' | 'east' | 'west'>;
}

export interface OpcThemeConfig {
  background: string;
  ambientLight: { color: string; intensity: number };
  directionalLight: { color: string; intensity: number; position: [number, number, number] };
  hemisphereLight: { sky: string; ground: string; intensity: number };
  accentLight: { color: string; intensity: number };
  wall: {
    outer: string;
    inner: string;
    trim: string;
    glass: string;
    glassOpacity: number;
  };
  floor: {
    base: string;
    grid: string;
    main: string;
    outsourcing: string;
    meeting: string;
    lounge: string;
    tea: string;
    fitness: string;
  };
  screen: {
    frame: string;
    panel: string;
    glow: string;
    title: string;
    subtitle: string;
    card: string;
    cardGlow: string;
    label: string;
    metric: string;
    metricAccent: string;
  };
  furniture: {
    divider: string;
    deskWood: string;
    deskSeat: string;
    monitor: string;
    metal: string;
    glass: string;
    plant: string;
    charcoal: string;
    accentBlue: string;
    accentBlueSoft: string;
    accentOrange: string;
    matPurple: string;
    matBlue: string;
    deskSurface: string;
  };
}

export const OPC_OFFICE_DIMENSIONS = {
  width: 20,
  depth: 15,
  wallThickness: 0.15,
  height: 3,
} as const;

export const OPC_ROOMS: OpcRoomConfig[] = [
  // ── East wing: Outsourcing Office (north-east) ──
  {
    id: 'outsourcing',
    name: 'Outsourcing Office',
    bounds: { x: 7.75, z: 4.0, width: 4.5, depth: 6.2 },
    wallSides: ['west'],
  },
  // ── East wing: Meeting Room (south-east) ──
  {
    id: 'meeting',
    name: 'Meeting Room',
    bounds: { x: 7.75, z: -3.5, width: 4.5, depth: 6.8 },
    wallSides: ['north', 'south', 'west'],
  },
  // ── Center: Main Office (open-plan, occupies most space) ──
  {
    id: 'main',
    name: 'Main Office',
    bounds: { x: 0.0, z: 1.0, width: 10.5, depth: 12.5 },
  },
  // ── West wing: Tea Break (north-west) ──
  {
    id: 'tea',
    name: 'Tea Break',
    bounds: { x: -7.8, z: 5.5, width: 4.4, depth: 4.0 },
    wallSides: ['north', 'east'],
  },
  // ── West wing: Fitness Area (mid-west) ──
  {
    id: 'fitness',
    name: 'Fitness Area',
    bounds: { x: -7.8, z: 0.5, width: 4.4, depth: 4.9 },
    wallSides: ['south', 'east'],
  },
  // ── West wing: Lounge (south-west) ──
  {
    id: 'lounge',
    name: 'Lounge',
    bounds: { x: -7.8, z: -4.0, width: 4.4, depth: 4.4 },
    wallSides: ['south', 'east'],
  },
  // ── South: Reception ──
  {
    id: 'reception',
    name: 'Reception',
    bounds: { x: 0.0, z: -6.3, width: 4.0, depth: 2.2 },
    wallSides: ['north', 'west'],
  },
];

export const OPC_REGULAR_DESK_SLOTS: Array<{
  deskPosition: [number, number, number];
  seatPosition: [number, number, number];
  workPosition?: [number, number, number];
  tablePosition: [number, number, number];
  faceDirection: number;
}> = [
  // Row 1 (north) — Z=2.7, even 2.5 spacing centered at X=0
  { deskPosition: [-3.75, 0, 2.7], seatPosition: [-3.75, 0.56, 2.16], workPosition: [-3.75, 0.5, 2.01], tablePosition: [-3.75, 0.6, 2.18], faceDirection: 0 },
  { deskPosition: [-1.6, 0, 2.7], seatPosition: [-1.6, 0.56, 2.16], workPosition: [-1.6, 0.5, 2.01], tablePosition: [-1.6, 0.6, 2.18], faceDirection: 0 },
  { deskPosition: [1.6, 0, 2.7], seatPosition: [1.6, 0.56, 2.16], workPosition: [1.6, 0.5, 2.01], tablePosition: [1.6, 0.6, 2.18], faceDirection: 0 },
  { deskPosition: [3.75, 0, 2.7], seatPosition: [3.75, 0.56, 2.16], workPosition: [3.75, 0.5, 2.01], tablePosition: [3.75, 0.6, 2.18], faceDirection: 0 },
  // Row 2 (mid) — Z=0.0
  { deskPosition: [-3.75, 0, 0.0], seatPosition: [-3.75, 0.56, -0.54], workPosition: [-3.75, 0.5, -0.69], tablePosition: [-3.75, 0.6, -0.52], faceDirection: 0 },
  { deskPosition: [-1.6, 0, 0.0], seatPosition: [-1.6, 0.56, -0.54], workPosition: [-1.6, 0.5, -0.69], tablePosition: [-1.6, 0.6, -0.52], faceDirection: 0 },
  { deskPosition: [1.6, 0, 0.0], seatPosition: [1.6, 0.56, -0.54], workPosition: [1.6, 0.5, -0.69], tablePosition: [1.6, 0.6, -0.52], faceDirection: 0 },
  { deskPosition: [3.75, 0, 0.0], seatPosition: [3.75, 0.56, -0.54], workPosition: [3.75, 0.5, -0.69], tablePosition: [3.75, 0.6, -0.52], faceDirection: 0 },
  // Row 3 (south) — Z=-2.8
  { deskPosition: [-3.75, 0, -2.8], seatPosition: [-3.75, 0.56, -3.34], workPosition: [-3.75, 0.5, -3.49], tablePosition: [-3.75, 0.6, -3.32], faceDirection: 0 },
  { deskPosition: [-1.6, 0, -2.8], seatPosition: [-1.6, 0.56, -3.34], workPosition: [-1.6, 0.5, -3.49], tablePosition: [-1.6, 0.6, -3.32], faceDirection: 0 },
  { deskPosition: [1.6, 0, -2.8], seatPosition: [1.6, 0.56, -3.34], workPosition: [1.6, 0.5, -3.49], tablePosition: [1.6, 0.6, -3.32], faceDirection: 0 },
  { deskPosition: [3.75, 0, -2.8], seatPosition: [3.75, 0.56, -3.34], workPosition: [3.75, 0.5, -3.49], tablePosition: [3.75, 0.6, -3.32], faceDirection: 0 },
];

// Executive desk: unlike regular desks, the agent sits on the north side of the desk
// and faces south toward the entrance. Keep this separate so regular-desk tweaks do
// not accidentally flip the main workstation again.
export const OPC_MAIN_EXECUTIVE_DESK_SLOT: {
  deskPosition: [number, number, number];
  seatPosition: [number, number, number];
  workPosition: [number, number, number];
  tablePosition: [number, number, number];
  faceDirection: number;
  isMain: true;
} = {
  deskPosition: [0.0, 0, 5.4],
  seatPosition: [0.0, 0.56, 5.98],
  workPosition: [0.0, 0.5, 5.96],
  tablePosition: [0.0, 0.6, 5.05],
  faceDirection: Math.PI,
  isMain: true,
};

export const OPC_MAIN_DESK_SLOTS = [
  ...OPC_REGULAR_DESK_SLOTS,
  OPC_MAIN_EXECUTIVE_DESK_SLOT,
] as const;

export const OPC_REST_SLOTS: Array<{
  position: [number, number, number];
  rotation: number;
  pose: 'sit' | 'lie';
}> = [
  // Lounge and tea-break area: sleeping agents should idle away from active desks.
  { position: [-8.62, 0.62, -4.55], rotation: Math.PI / 2, pose: 'sit' },
  { position: [-8.62, 0.62, -3.95], rotation: Math.PI / 2, pose: 'sit' },
  { position: [-8.62, 0.62, -3.3], rotation: Math.PI / 2, pose: 'sit' },
  { position: [-9.0, 0.62, 5.34], rotation: 0, pose: 'sit' },
  { position: [-8.0, 0.62, 5.34], rotation: 0, pose: 'sit' },
  { position: [-7.0, 0.62, 5.34], rotation: 0, pose: 'sit' },
  // Meeting room: face back toward the conference table center.
  { position: [8.6, 0.62, -4.9], rotation: -0.405, pose: 'sit' },
  { position: [7.9, 0.62, -5.9], rotation: 0.042, pose: 'sit' },
  { position: [6.9, 0.62, -4.6], rotation: 0.785, pose: 'sit' },
  // Outsourcing room: south-side seats should face north toward their desks.
  { position: [8.85, 0.62, 4.9], rotation: 0, pose: 'sit' },
  { position: [7.5, 0.62, 4.9], rotation: 0, pose: 'sit' },
  { position: [6.15, 0.62, 4.9], rotation: 0, pose: 'sit' },
];

export const OPC_OUTSOURCING_DESKS: Array<[number, number, number]> = Array.from({ length: 16 }, (_, index) => {
  const row = Math.floor(index / 4);
  const col = index % 4;
  // Fit within outsourcing room: X [5.5, 10.0], Z [0.9, 7.1]
  return [6.15 + col * 1.1, 0, 6.0 - row * 1.28];
});

export const OPC_CAMERA_PRESETS: Record<string, OpcCameraPreset> = {
  // ── Default overview: high angle from the south ──
  overview: {
    id: 'overview',
    camera: { position: [0, 19.8, -23.2], fov: 51 },
    orbitTarget: [0, 1.0, 5.2],
  },
  // ── Entrance: from the south entrance looking into the office ──
  entrance: {
    id: 'entrance',
    camera: { position: [0, 8.9, -18.6], fov: 42 },
    orbitTarget: [0, 2.1, 4.9],
  },
  // ── 45° Overview: elevated angle from the south-east corner ──
  overview45: {
    id: 'overview45',
    camera: { position: [15, 16, 13], fov: 50 },
    orbitTarget: [1, 0.5, 2],
  },
  // ── Corridor: from the south corridor looking north across the full office ──
  corridor: {
    id: 'corridor',
    camera: { position: [0, 5, 13], fov: 65 },
    orbitTarget: [0, 1.7, 0],
  },
  // ── Main Office: close-up of the main open-plan area ──
  mainOffice: {
    id: 'mainOffice',
    camera: { position: [0, 10, -10], fov: 55 },
    orbitTarget: [0, 1.7, -1.2],
  },
  // ── Command Screen: close-up of the north wall command display ──
  commandScreen: {
    id: 'commandScreen',
    camera: { position: [0, 4, -4], fov: 55 },
    orbitTarget: [0, 2, 5.5],
  },
  // ── Meeting Room: zoom into the south-east meeting room ──
  meetingRoom: {
    id: 'meetingRoom',
    camera: { position: [13, 5, -7], fov: 55 },
    orbitTarget: [7.5, 1.7, -3.5],
  },
  // ── Outsourcing Office: zoom into the north-east outsourcing pod ──
  outsourcing: {
    id: 'outsourcing',
    camera: { position: [13, 6, 7], fov: 55 },
    orbitTarget: [7.5, 1.7, 4.0],
  },
  // ── Fitness Area: zoom into the west fitness zone ──
  fitness: {
    id: 'fitness',
    camera: { position: [-13, 5, 2], fov: 55 },
    orbitTarget: [-7.5, 1.7, 0.5],
  },
  // ── Lounge & Tea Break: west-side rest areas ──
  lounge: {
    id: 'lounge',
    camera: { position: [-14, 7, -1], fov: 55 },
    orbitTarget: [-7.5, 1.7, -3.5],
  },
  // ── Bird's Eye: top-down view of the entire office ──
  birdsEye: {
    id: 'birdsEye',
    camera: { position: [0, 22, -8], fov: 42 },
    orbitTarget: [0, 0, 0],
  },
};

/** Ordered list of camera perspectives for the switcher UI */
export interface PerspectiveDef {
  id: string;
  icon: LucideIcon;
}

export const PERSPECTIVES: PerspectiveDef[] = [
  { id: 'overview', icon: Building2 },
  { id: 'entrance', icon: DoorOpen },
  { id: 'overview45', icon: Compass },
  { id: 'corridor', icon: Route },
  { id: 'mainOffice', icon: BriefcaseBusiness },
  { id: 'commandScreen', icon: Monitor },
  { id: 'meetingRoom', icon: Handshake },
  { id: 'outsourcing', icon: Warehouse },
  { id: 'fitness', icon: Dumbbell },
  { id: 'lounge', icon: Coffee },
  { id: 'birdsEye', icon: Bird },
];

export const opcThemes: Record<OpcOfficeTheme, OpcThemeConfig> = {
  day: {
    background: '#f5f3ef',
    ambientLight: { color: '#fffaf3', intensity: 0.95 },
    directionalLight: { color: '#fffefb', intensity: 1.2, position: [10, 20, 10] },
    hemisphereLight: { sky: '#ffffff', ground: '#c8ced9', intensity: 0.55 },
    accentLight: { color: '#2196f3', intensity: 0.18 },
    wall: {
      outer: '#23476e',
      inner: '#eee9e2',
      trim: '#708199',
      glass: '#cfe3f2',
      glassOpacity: 0.28,
    },
    floor: {
      base: '#e7e5e4',
      grid: '#d4d4d8',
      main: '#ece9e4',
      outsourcing: '#e9e7e2',
      meeting: '#e5e7eb',
      lounge: '#e4e2dc',
      tea: '#ede7dd',
      fitness: '#dde5ef',
    },
    screen: {
      frame: '#1f2937',
      panel: '#08152b',
      glow: '#27b7ff',
      title: '#25c6ff',
      subtitle: '#35b4ff',
      card: '#0c2340',
      cardGlow: '#103f7a',
      label: '#45b8ff',
      metric: '#6ec7ff',
      metricAccent: '#4df0c8',
    },
    furniture: {
      divider: '#4b5563',
      deskWood: '#8b5a2b',
      deskSeat: '#1e3a8a',
      monitor: '#2ea4ff',
      metal: '#94a3b8',
      glass: '#dbeafe',
      plant: '#6aa36f',
      charcoal: '#374151',
      accentBlue: '#2563eb',
      accentBlueSoft: '#1d4ed8',
      accentOrange: '#d97706',
      matPurple: '#8b5cf6',
      matBlue: '#3b82f6',
      deskSurface: '#d8dde6',
    },
  },
  night: {
    background: '#050b16',
    ambientLight: { color: '#dbeafe', intensity: 0.28 },
    directionalLight: { color: '#fef3c7', intensity: 0.32, position: [10, 20, 10] },
    hemisphereLight: { sky: '#1d4ed8', ground: '#0f172a', intensity: 0.2 },
    accentLight: { color: '#1d9bf0', intensity: 0.45 },
    wall: {
      outer: '#0b1d35',
      inner: '#5f5c5a',
      trim: '#4d6f99',
      glass: '#71bbf0',
      glassOpacity: 0.12,
    },
    floor: {
      base: '#151922',
      grid: '#222938',
      main: '#1a1f2b',
      outsourcing: '#181d29',
      meeting: '#171b24',
      lounge: '#131826',
      tea: '#191c25',
      fitness: '#101827',
    },
    screen: {
      frame: '#0b1120',
      panel: '#03101f',
      glow: '#15b8ff',
      title: '#6ad6ff',
      subtitle: '#5ac8ff',
      card: '#081a30',
      cardGlow: '#0e4f88',
      label: '#69d2ff',
      metric: '#8edaff',
      metricAccent: '#71f7ce',
    },
    furniture: {
      divider: '#334155',
      deskWood: '#6d4421',
      deskSeat: '#1d4ed8',
      monitor: '#38bdf8',
      metal: '#64748b',
      glass: '#7dd3fc',
      plant: '#4f8a57',
      charcoal: '#111827',
      accentBlue: '#3b82f6',
      accentBlueSoft: '#2563eb',
      accentOrange: '#f59e0b',
      matPurple: '#6d28d9',
      matBlue: '#1d4ed8',
      deskSurface: '#1f2937',
    },
  },

  // ─────────────────────────────────────────────
  //  Trendy (潮流)  —  Cyberpunk / neon modern
  // ─────────────────────────────────────────────
  'trendy-day': {
    background: '#f8f6ff',
    ambientLight: { color: '#fffaf8', intensity: 1.0 },
    directionalLight: { color: '#fffefd', intensity: 1.25, position: [10, 20, 10] },
    hemisphereLight: { sky: '#ffffff', ground: '#c8c4d9', intensity: 0.58 },
    accentLight: { color: '#c026d3', intensity: 0.22 },
    wall: {
      outer: '#3b4574',
      inner: '#ede6f1',
      trim: '#8a79b5',
      glass: '#ddd7f8',
      glassOpacity: 0.3,
    },
    floor: {
      base: '#ece8f2',
      grid: '#d8d0e8',
      main: '#f0ecf6',
      outsourcing: '#ede8f4',
      meeting: '#e8e4f0',
      lounge: '#e7e2ee',
      tea: '#efe8f4',
      fitness: '#e2dcf5',
    },
    screen: {
      frame: '#2d2258',
      panel: '#1a1038',
      glow: '#e040fb',
      title: '#d946ef',
      subtitle: '#c084fc',
      card: '#1e1448',
      cardGlow: '#3b1f88',
      label: '#c084fc',
      metric: '#e879f9',
      metricAccent: '#22d3ee',
    },
    furniture: {
      divider: '#4c3d7a',
      deskWood: '#7c5cbf',
      deskSeat: '#7c3aed',
      monitor: '#d946ef',
      metal: '#a78bfa',
      glass: '#e9d5ff',
      plant: '#7aa86a',
      charcoal: '#3d3260',
      accentBlue: '#6366f1',
      accentBlueSoft: '#4f46e5',
      accentOrange: '#f97316',
      matPurple: '#a855f7',
      matBlue: '#6366f1',
      deskSurface: '#d8d0e8',
    },
  },
  'trendy-night': {
    background: '#0c0518',
    ambientLight: { color: '#e8d8ff', intensity: 0.24 },
    directionalLight: { color: '#f5e0ff', intensity: 0.28, position: [10, 20, 10] },
    hemisphereLight: { sky: '#5b21b6', ground: '#0c0118', intensity: 0.18 },
    accentLight: { color: '#d946ef', intensity: 0.55 },
    wall: {
      outer: '#171d38',
      inner: '#625b6a',
      trim: '#8d75c7',
      glass: '#bbaaf7',
      glassOpacity: 0.12,
    },
    floor: {
      base: '#120820',
      grid: '#1e1035',
      main: '#160a25',
      outsourcing: '#140922',
      meeting: '#13081e',
      lounge: '#10071a',
      tea: '#150920',
      fitness: '#0e061f',
    },
    screen: {
      frame: '#0d041c',
      panel: '#030010',
      glow: '#e040fb',
      title: '#f0abfc',
      subtitle: '#e879f9',
      card: '#1a0a35',
      cardGlow: '#3b1f88',
      label: '#d946ef',
      metric: '#f0abfc',
      metricAccent: '#22d3ee',
    },
    furniture: {
      divider: '#2d1b50',
      deskWood: '#5a3a8a',
      deskSeat: '#5b21b6',
      monitor: '#c026d3',
      metal: '#7c3aed',
      glass: '#a78bfa',
      plant: '#4a7a42',
      charcoal: '#1a0a2e',
      accentBlue: '#6366f1',
      accentBlueSoft: '#4f46e5',
      accentOrange: '#f59e0b',
      matPurple: '#7c3aed',
      matBlue: '#4f46e5',
      deskSurface: '#1c1230',
    },
  },

  // ─────────────────────────────────────────────
  //  Business (商务)  —  Professional corporate
  // ─────────────────────────────────────────────
  'business-day': {
    background: '#f4f6f9',
    ambientLight: { color: '#fffaf7', intensity: 0.92 },
    directionalLight: { color: '#fffefc', intensity: 1.18, position: [10, 20, 10] },
    hemisphereLight: { sky: '#ffffff', ground: '#c0c8d8', intensity: 0.52 },
    accentLight: { color: '#1d4ed8', intensity: 0.16 },
    wall: {
      outer: '#2f4663',
      inner: '#eceff3',
      trim: '#72839a',
      glass: '#d3deeb',
      glassOpacity: 0.26,
    },
    floor: {
      base: '#e4e8ef',
      grid: '#cdd3de',
      main: '#eaedf3',
      outsourcing: '#e6eaf0',
      meeting: '#e2e6ed',
      lounge: '#e0e4ea',
      tea: '#e8ebf2',
      fitness: '#dce2ed',
    },
    screen: {
      frame: '#1f2937',
      panel: '#0a1424',
      glow: '#2563eb',
      title: '#3b82f6',
      subtitle: '#60a5fa',
      card: '#0c1e3a',
      cardGlow: '#1e3a6a',
      label: '#60a5fa',
      metric: '#93c5fd',
      metricAccent: '#34d399',
    },
    furniture: {
      divider: '#475569',
      deskWood: '#6b4c3a',
      deskSeat: '#1e3a5f',
      monitor: '#2563eb',
      metal: '#94a3b8',
      glass: '#d4dff5',
      plant: '#5a8a5e',
      charcoal: '#374151',
      accentBlue: '#1d4ed8',
      accentBlueSoft: '#1e40af',
      accentOrange: '#b45309',
      matPurple: '#6366f1',
      matBlue: '#3b82f6',
      deskSurface: '#d5dce8',
    },
  },
  'business-night': {
    background: '#0d1117',
    ambientLight: { color: '#e0dcd5', intensity: 0.26 },
    directionalLight: { color: '#faf3e0', intensity: 0.30, position: [10, 20, 10] },
    hemisphereLight: { sky: '#1e3a5f', ground: '#0c1018', intensity: 0.18 },
    accentLight: { color: '#ca8a04', intensity: 0.42 },
    wall: {
      outer: '#121d2e',
      inner: '#5a5d63',
      trim: '#5b6c84',
      glass: '#79a9ce',
      glassOpacity: 0.10,
    },
    floor: {
      base: '#131822',
      grid: '#1f2530',
      main: '#181d28',
      outsourcing: '#161b26',
      meeting: '#151922',
      lounge: '#111620',
      tea: '#171a24',
      fitness: '#0e1525',
    },
    screen: {
      frame: '#0a1018',
      panel: '#020a14',
      glow: '#f59e0b',
      title: '#fbbf24',
      subtitle: '#fcd34d',
      card: '#081420',
      cardGlow: '#1e3a52',
      label: '#fbbf24',
      metric: '#fde68a',
      metricAccent: '#34d399',
    },
    furniture: {
      divider: '#2d3a4a',
      deskWood: '#5a3d28',
      deskSeat: '#1e3a5f',
      monitor: '#2563eb',
      metal: '#64748b',
      glass: '#6aa3ce',
      plant: '#3a6a3e',
      charcoal: '#111827',
      accentBlue: '#2563eb',
      accentBlueSoft: '#1d4ed8',
      accentOrange: '#d97706',
      matPurple: '#5b21b6',
      matBlue: '#1d4ed8',
      deskSurface: '#1c2432',
    },
  },
};
