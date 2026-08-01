import { Injectable, computed, signal } from '@angular/core';
import { GeolocationService } from './geolocation.service';
import { AuthService } from './auth.service';
import { HikeTrack, TrackPoint, TrackingStatus } from '../models/tracking.model';

const TRACKS_KEY = 'wildtrail_tracks';

@Injectable({ providedIn: 'root' })
export class TrackingService {
  private readonly _status = signal<TrackingStatus>('idle');
  private readonly _points = signal<TrackPoint[]>([]);
  private readonly _distanceKm = signal(0);
  private readonly _elapsedSeconds = signal(0);
  private readonly _lastError = signal<string | null>(null);

  readonly status = this._status.asReadonly();
  readonly points = this._points.asReadonly();
  readonly distanceKm = this._distanceKm.asReadonly();
  readonly elapsedSeconds = this._elapsedSeconds.asReadonly();
  readonly lastError = this._lastError.asReadonly();

  readonly avgSpeedKmh = computed(() => {
    const hours = this._elapsedSeconds() / 3600;
    return hours > 0 ? this._distanceKm() / hours : 0;
  });

  private watchId: number | null = null;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private startedAtMs = 0;
  private pausedAccumMs = 0;
  private pauseStartedAtMs = 0;

  constructor(
    private readonly geo: GeolocationService,
    private readonly auth: AuthService,
  ) {}

  start(): void {
    if (this._status() === 'tracking') return;
    this._lastError.set(null);

    if (this._status() === 'idle') {
      this.startedAtMs = Date.now();
      this._points.set([]);
      this._distanceKm.set(0);
      this._elapsedSeconds.set(0);
      this.pausedAccumMs = 0;
    } else if (this._status() === 'paused') {
      this.pausedAccumMs += Date.now() - this.pauseStartedAtMs;
    }

    this._status.set('tracking');
    this.watchId = this.geo.watchPosition(
      (point) => this.onPoint(point),
      () => this._lastError.set('tracking.errors.gpsUnavailable'),
    );
    this.timerId = setInterval(() => this.tick(), 1000);
  }

  pause(): void {
    if (this._status() !== 'tracking') return;
    this._status.set('paused');
    this.pauseStartedAtMs = Date.now();
    this.stopWatchAndTimer();
  }

  resume(): void {
    this.start();
  }

  finish(trailId?: string): HikeTrack | null {
    if (this._status() === 'idle') return null;
    this.stopWatchAndTimer();

    const track: HikeTrack = {
      id: crypto.randomUUID(),
      userId: this.auth.currentUser()?.id ?? null,
      startedAt: this.startedAtMs,
      finishedAt: Date.now(),
      points: this._points(),
      distanceKm: Math.round(this._distanceKm() * 100) / 100,
      durationSeconds: this._elapsedSeconds(),
      avgSpeedKmh: Math.round(this.avgSpeedKmh() * 10) / 10,
      trailId,
    };

    if (track.points.length > 1) {
      this.saveTrack(track);
    }

    this._status.set('idle');
    this._points.set([]);
    this._distanceKm.set(0);
    this._elapsedSeconds.set(0);
    return track;
  }

  discard(): void {
    this.stopWatchAndTimer();
    this._status.set('idle');
    this._points.set([]);
    this._distanceKm.set(0);
    this._elapsedSeconds.set(0);
  }

  /** All tracks belonging to the current user (or all guest tracks if signed out). */
  getSavedTracks(): HikeTrack[] {
    const all = this.loadAllTracks();
    const userId = this.auth.currentUser()?.id ?? null;
    return all
      .filter((t) => t.userId === userId)
      .sort((a, b) => b.finishedAt - a.finishedAt);
  }

  private onPoint(point: { lat: number; lng: number }): void {
    const trackPoint: TrackPoint = { ...point, timestamp: Date.now() };
    const prev = this._points();
    if (prev.length > 0) {
      const segment = GeolocationService.distanceKm(prev[prev.length - 1], trackPoint);
      // Ignore obviously noisy GPS jumps (>300m in under a second) rather than let them inflate distance.
      if (segment < 0.3) {
        this._distanceKm.update((d) => d + segment);
      }
    }
    this._points.update((pts) => [...pts, trackPoint]);
  }

  private tick(): void {
    const activeMs = Date.now() - this.startedAtMs - this.pausedAccumMs;
    this._elapsedSeconds.set(Math.max(0, Math.floor(activeMs / 1000)));
  }

  private stopWatchAndTimer(): void {
    this.geo.clearWatch(this.watchId);
    this.watchId = null;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private saveTrack(track: HikeTrack): void {
    const all = this.loadAllTracks();
    all.push(track);
    localStorage.setItem(TRACKS_KEY, JSON.stringify(all));
  }

  private loadAllTracks(): HikeTrack[] {
    try {
      const raw = localStorage.getItem(TRACKS_KEY);
      return raw ? (JSON.parse(raw) as HikeTrack[]) : [];
    } catch {
      return [];
    }
  }
}
