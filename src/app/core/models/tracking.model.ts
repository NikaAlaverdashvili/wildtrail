import { GeoPoint } from './trail.model';

export type TrackingStatus = 'idle' | 'tracking' | 'paused' | 'finished';

export interface TrackPoint extends GeoPoint {
  timestamp: number;
  accuracy?: number;
}

export interface HikeTrack {
  id: string;
  userId: string | null; // null = guest track
  startedAt: number;
  finishedAt: number;
  points: TrackPoint[];
  distanceKm: number;
  durationSeconds: number;
  avgSpeedKmh: number;
  trailId?: string; // optional link back to a library trail
}
