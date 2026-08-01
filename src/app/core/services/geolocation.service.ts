import { Injectable, signal } from '@angular/core';
import { GeoPoint } from '../models/trail.model';

export type GeoPermissionState = 'unknown' | 'granted' | 'denied' | 'unsupported';

@Injectable({ providedIn: 'root' })
export class GeolocationService {
  readonly permission = signal<GeoPermissionState>(
    'geolocation' in navigator ? 'unknown' : 'unsupported',
  );

  /** One-shot current position, used by the Home dashboard, Map centering and the SOS dialog. */
  getCurrentPosition(options: PositionOptions = { enableHighAccuracy: true, timeout: 10000 }): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        this.permission.set('unsupported');
        reject(new Error('unsupported'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.permission.set('granted');
          resolve(pos);
        },
        (err) => {
          this.permission.set(err.code === err.PERMISSION_DENIED ? 'denied' : 'unknown');
          reject(err);
        },
        options,
      );
    });
  }

  /** Continuous position watch, used by the GPS Tracking feature. Returns the watch id so callers can clearWatch(). */
  watchPosition(
    onPosition: (point: GeoPoint, raw: GeolocationPosition) => void,
    onError: (err: GeolocationPositionError) => void,
  ): number | null {
    if (!('geolocation' in navigator)) {
      this.permission.set('unsupported');
      return null;
    }
    return navigator.geolocation.watchPosition(
      (pos) => {
        this.permission.set('granted');
        onPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }, pos);
      },
      (err) => {
        this.permission.set(err.code === err.PERMISSION_DENIED ? 'denied' : 'unknown');
        onError(err);
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 },
    );
  }

  clearWatch(id: number | null): void {
    if (id !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(id);
    }
  }

  /** Great-circle distance between two points, in kilometres (haversine formula). */
  static distanceKm(a: GeoPoint, b: GeoPoint): number {
    const R = 6371;
    const dLat = GeolocationService.toRad(b.lat - a.lat);
    const dLng = GeolocationService.toRad(b.lng - a.lng);
    const lat1 = GeolocationService.toRad(a.lat);
    const lat2 = GeolocationService.toRad(b.lat);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }

  private static toRad(deg: number): number {
    return (deg * Math.PI) / 180;
  }
}
