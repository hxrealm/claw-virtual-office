export type OfficeTheme = 'day' | 'night';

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
};
