
export interface StoreObservation {
  id: string;
  timestamp: number;
  chain: string;
  town: string;
  condition: number;
  traffic: string;
  notes: string;
}

export interface PodcastSegment {
  id: string;
  title: string;
  timestamp: number;
  type: 'insight' | 'quote' | 'pattern' | 'funny';
  content: string;
}

export interface UserSession {
  industry: string;
  territory: string;
  startTime: number;
  isDriving: boolean;
}

export enum SafetyStatus {
  OK = 'OK',
  WARNING = 'WARNING',
  DANGER = 'DANGER'
}
