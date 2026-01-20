
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CAMERA = 'CAMERA',
  MULTICAM = 'MULTICAM',
  GALLERY = 'GALLERY',
  DIRECTOR = 'DIRECTOR'
}

export interface Moment {
  id: string;
  timestamp: number;
  imageUrl: string;
  description: string;
  score: number;
  tags: string[];
  deviceId: string;
}

export interface EventSession {
  id: string;
  name: string;
  participants: number;
  moments: Moment[];
  startTime: number;
}

export interface AIAnalysis {
  isMomentWorthy: boolean;
  score: number;
  reason: string;
  tags: string[];
  suggestedZoom: number;
}
