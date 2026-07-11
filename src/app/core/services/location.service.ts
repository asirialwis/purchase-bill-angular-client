import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, catchError, of } from 'rxjs';
import { LocationDetail } from '../models/location.model';
import { environment } from '../../../environments/environment.development';

/**
 * LocationService fetches location data from the backend.
 * Results are cached using shareReplay to avoid redundant API calls
 * within the same session.
 */
@Injectable({ providedIn: 'root' })
export class LocationService {
  private locations$: Observable<LocationDetail[]> | null = null;

  constructor(private readonly http: HttpClient) {}

  /**
   * Get all locations from the backend.
   * Uses shareReplay(1) to cache the result — subsequent subscribers
   * receive the cached value without triggering another HTTP request.
   */
  getLocations(): Observable<LocationDetail[]> {
    if (!this.locations$) {
      this.locations$ = this.http.get<LocationDetail[]>(
        `${environment.apiBaseUrl}/Locations`
      ).pipe(
        shareReplay(1),
        catchError(error => {
          console.error('Failed to fetch locations:', error);
          this.locations$ = null; // Clear cache on error to allow retry
          return of([]);
        })
      );
    }
    return this.locations$;
  }

  /**
   * Force refresh the locations cache.
   * Useful after login when new locations may have been synced.
   */
  clearCache(): void {
    this.locations$ = null;
  }
}
