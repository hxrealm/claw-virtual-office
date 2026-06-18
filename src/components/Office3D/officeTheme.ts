export type OfficeStyle = 'modern' | 'trendy' | 'business';
export type OfficeTheme = 'day' | 'night' | 'trendy-day' | 'trendy-night' | 'business-day' | 'business-night';

/** Returns true for any dark-mode theme (night, trendy-night, business-night) */
export function isOfficeDark(theme: string): boolean {
  return theme === 'night' || theme.endsWith('-night');
}

/** Extract the style family from a full theme ID */
export function getOfficeStyle(theme: OfficeTheme): OfficeStyle {
  if (theme === 'day' || theme === 'night') return 'modern';
  if (theme.startsWith('trendy-')) return 'trendy';
  return 'business';
}

export interface OfficeThemeColors {
  background: string;
  ambientLight: { color: string; intensity: number };
  directionalLight: { color: string; intensity: number };
  hemisphereLight: { sky: string; ground: string; intensity: number };
  fillLeft: { color: string; intensity: number };
  fillRight: { color: string; intensity: number };
  pointCentral: { color: string; intensity: number };
  pointBreak: { color: string; intensity: number };
  pointStudy: { color: string; intensity: number };
  walls: { glass: string; opacity: number; frame: string; mullion: string };
  floor: {
    microcement: [string, string];
    wood: string;
    breakRoom: string;
    studyPlatform: string;
    rugLeft: string;
    rugRight: string;
    rugCenter: string;
  };
}

export const officeThemes: Record<OfficeTheme, OfficeThemeColors> = {
  // ─────────────────────────────────────────────
  //  Modern Warm (现代温馨)  —  Scandinavian / warm neutrals
  // ─────────────────────────────────────────────
  day: {
    background: '#f2f0eb',
    ambientLight: { color: '#FFFFFF', intensity: 1.2 },
    directionalLight: { color: '#FFFFFF', intensity: 1.6 },
    hemisphereLight: { sky: '#FFFFFF', ground: '#C8C6C2', intensity: 0.55 },
    fillLeft: { color: '#FFFFFF', intensity: 0.45 },
    fillRight: { color: '#FFFFFF', intensity: 0.4 },
    pointCentral: { color: '#FFFFFF', intensity: 0.4 },
    pointBreak: { color: '#FFFFFF', intensity: 0.4 },
    pointStudy: { color: '#FFFFFF', intensity: 0.3 },
    walls: { glass: '#F5F3F0', opacity: 0.7, frame: '#DDD8D0', mullion: '#E0DCD5' },
    floor: {
      microcement: ['#EDEBE7', '#E2DFDA'],
      wood: '#D5CFC5',
      breakRoom: '#F0EDE8',
      studyPlatform: '#F2F0EB',
      rugLeft: '#E5E2DC',
      rugRight: '#E6E3DD',
      rugCenter: '#E3E0DA',
    },
  },
  night: {
    background: '#0a1628',
    ambientLight: { color: '#FFF9F1', intensity: 0.78 },
    directionalLight: { color: '#FFF5E8', intensity: 1.18 },
    hemisphereLight: { sky: '#FEFCF7', ground: '#C7B398', intensity: 0.38 },
    fillLeft: { color: '#F6FCFF', intensity: 0.34 },
    fillRight: { color: '#F2FBFF', intensity: 0.28 },
    pointCentral: { color: '#FFF1D8', intensity: 0.26 },
    pointBreak: { color: '#FFEED6', intensity: 0.32 },
    pointStudy: { color: '#F5EEDF', intensity: 0.18 },
    walls: { glass: '#DCEAF0', opacity: 0.26, frame: '#C9BAA6', mullion: '#D8CBB9' },
    floor: {
      microcement: ['#ECE8E1', '#DDD8D0'],
      wood: '#D8BE97',
      breakRoom: '#f4ede2',
      studyPlatform: '#F7F3ED',
      rugLeft: '#E8E2D8',
      rugRight: '#EAE4DA',
      rugCenter: '#E6DFD5',
    },
  },

  // ─────────────────────────────────────────────
  //  Trendy (潮流)  —  Cyberpunk / neon modern
  // ─────────────────────────────────────────────
  'trendy-day': {
    background: '#f8f6ff',
    ambientLight: { color: '#FFFDFF', intensity: 1.25 },
    directionalLight: { color: '#FFFFFF', intensity: 1.7 },
    hemisphereLight: { sky: '#FEFCFF', ground: '#C5C0D4', intensity: 0.58 },
    fillLeft: { color: '#F0EEFF', intensity: 0.48 },
    fillRight: { color: '#FFEEFC', intensity: 0.42 },
    pointCentral: { color: '#E8E4FF', intensity: 0.42 },
    pointBreak: { color: '#FFE4FA', intensity: 0.42 },
    pointStudy: { color: '#E0DEFF', intensity: 0.32 },
    walls: { glass: '#F5F0FF', opacity: 0.72, frame: '#D5CCE8', mullion: '#E0D5F0' },
    floor: {
      microcement: ['#F0EDF8', '#E5E0F0'],
      wood: '#D8CCE5',
      breakRoom: '#F2EEFA',
      studyPlatform: '#F5F2FF',
      rugLeft: '#E8E2F2',
      rugRight: '#EAE4F4',
      rugCenter: '#E5DFF0',
    },
  },
  'trendy-night': {
    background: '#0c0518',
    ambientLight: { color: '#F0E8FF', intensity: 0.65 },
    directionalLight: { color: '#F5E8FF', intensity: 1.05 },
    hemisphereLight: { sky: '#4a1d8a', ground: '#120524', intensity: 0.32 },
    fillLeft: { color: '#F0E0FF', intensity: 0.28 },
    fillRight: { color: '#FFE0F8', intensity: 0.22 },
    pointCentral: { color: '#E0C0FF', intensity: 0.2 },
    pointBreak: { color: '#FFD0F0', intensity: 0.26 },
    pointStudy: { color: '#D8C0F8', intensity: 0.14 },
    walls: { glass: '#D8C8F0', opacity: 0.22, frame: '#8B6BAE', mullion: '#A088C8' },
    floor: {
      microcement: ['#E8DCF0', '#D8CCE0'],
      wood: '#C0A0D8',
      breakRoom: '#EDE2F5',
      studyPlatform: '#F0E8F8',
      rugLeft: '#E0D4E8',
      rugRight: '#E2D6EA',
      rugCenter: '#DED2E5',
    },
  },

  // ─────────────────────────────────────────────
  //  Business (商务)  —  Professional corporate
  // ─────────────────────────────────────────────
  'business-day': {
    background: '#f4f6f9',
    ambientLight: { color: '#FFFFFF', intensity: 1.15 },
    directionalLight: { color: '#FFFFFF', intensity: 1.55 },
    hemisphereLight: { sky: '#FFFFFF', ground: '#BFC5D1', intensity: 0.52 },
    fillLeft: { color: '#FFFFFF', intensity: 0.42 },
    fillRight: { color: '#FFFFFF', intensity: 0.38 },
    pointCentral: { color: '#FFFFFF', intensity: 0.38 },
    pointBreak: { color: '#FFFFFF', intensity: 0.38 },
    pointStudy: { color: '#FFFFFF', intensity: 0.28 },
    walls: { glass: '#F2F4F8', opacity: 0.68, frame: '#CDD3DE', mullion: '#D8DDE5' },
    floor: {
      microcement: ['#E8ECF2', '#DDE2EA'],
      wood: '#C8CDD8',
      breakRoom: '#EDF1F6',
      studyPlatform: '#F0F4F8',
      rugLeft: '#E2E6ED',
      rugRight: '#E4E8EF',
      rugCenter: '#DFE3EA',
    },
  },
  'business-night': {
    background: '#0d1117',
    ambientLight: { color: '#F5F0E8', intensity: 0.72 },
    directionalLight: { color: '#FFF8E8', intensity: 1.12 },
    hemisphereLight: { sky: '#F8F4EC', ground: '#9A8C6C', intensity: 0.34 },
    fillLeft: { color: '#F4F8FC', intensity: 0.3 },
    fillRight: { color: '#F0F8FC', intensity: 0.25 },
    pointCentral: { color: '#FFF0D0', intensity: 0.22 },
    pointBreak: { color: '#FFECD0', intensity: 0.28 },
    pointStudy: { color: '#F0E8D8', intensity: 0.15 },
    walls: { glass: '#D0D8E8', opacity: 0.24, frame: '#A8987C', mullion: '#C0B098' },
    floor: {
      microcement: ['#E4E0D8', '#D5D0C8'],
      wood: '#C0A880',
      breakRoom: '#E8E2D5',
      studyPlatform: '#F0EAE0',
      rugLeft: '#DDD8CC',
      rugRight: '#DFDACE',
      rugCenter: '#DAD5C8',
    },
  },
};
