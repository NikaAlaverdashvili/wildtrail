import { LocalizedText } from './i18n.model';

export type Difficulty = 'easy' | 'moderate' | 'hard' | 'expert';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export type TrailMarkerType = 'water' | 'shelter' | 'camping';

export interface TrailMarker {
  id: string;
  type: TrailMarkerType;
  position: GeoPoint;
  name: LocalizedText;
}

export interface Trail {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  region: LocalizedText;
  difficulty: Difficulty;
  distanceKm: number;
  elevationGainM: number;
  durationHours: number;
  rating: number;
  reviewCount: number;
  /** Emoji glyph used as a lightweight placeholder in place of a real photo. */
  glyph: string;
  path: GeoPoint[];
  markers: TrailMarker[];
}

export interface TrailFilter {
  query: string;
  difficulty: Difficulty | 'all';
  maxDistanceKm: number | null;
  region: string | 'all';
}
