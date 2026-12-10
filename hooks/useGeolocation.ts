import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

export interface UseGeolocationOptions extends PositionOptions {
  /** Whether geolocation watching is active (default: `true`) */
  enabled?: boolean;
}

export interface GeolocationState {
  /** Whether `navigator.geolocation` is supported in the current environment */
  isSupported: boolean;
  /** Whether the initial position is currently being resolved */
  loading: boolean;
  /** Accuracy of latitude and longitude coordinates in meters */
  accuracy: number | null;
  /** Altitude in meters above the WGS84 ellipsoid, or `null` */
  altitude: number | null;
  /** Accuracy of the altitude value in meters, or `null` */
  altitudeAccuracy: number | null;
  /** Direction of travel in degrees (`0`–`360`), or `null` */
  heading: number | null;
  /** Latitude in decimal degrees, or `null` */
  latitude: number | null;
  /** Longitude in decimal degrees, or `null` */
  longitude: number | null;
  /** Velocity in meters per second, or `null` */
  speed: number | null;
  /** Timestamp when the position was acquired, or `null` */
  timestamp: number | null;
  /** Latest `GeolocationPositionError`, or `null` */
  error: GeolocationPositionError | null;
}

type WatchState = Omit<GeolocationState, "isSupported">;

function subscribeNever(): () => void {
  return () => {};
}

function checkIsSupported(): boolean {
  return typeof navigator !== "undefined" && "geolocation" in navigator;
}

function getServerSupported(): boolean {
  return false;
}

const INITIAL_STATE: Omit<GeolocationState, "isSupported" | "loading"> = {
  accuracy: null,
  altitude: null,
  altitudeAccuracy: null,
  heading: null,
  latitude: null,
  longitude: null,
  speed: null,
  timestamp: null,
  error: null,
};

/**
 * Watches the user's geographic location reactively using `navigator.geolocation.watchPosition`.
 *
 * @category Sensors
 * @param options - Geolocation `PositionOptions` (`enableHighAccuracy`, `maximumAge`, `timeout`) and `enabled` flag
 * @returns Reactive geolocation coordinates, loading flag, support status, and error state
 *
 * @example
 * ```tsx
 * const { latitude, longitude, loading, error } = useGeolocation({
 *   enableHighAccuracy: true,
 * });
 * ```
 */
export function useGeolocation(options: UseGeolocationOptions = {}): GeolocationState {
  const {
    enabled = true,
    enableHighAccuracy = false,
    maximumAge = 0,
    timeout = Infinity,
  } = options;

  // Support is read through useSyncExternalStore so the first client render matches the server HTML.
  const isSupported = useSyncExternalStore(subscribeNever, checkIsSupported, getServerSupported);
  const [state, setState] = useState<WatchState>(() => ({ ...INITIAL_STATE, loading: enabled }));
  const watchKey = `${enabled}:${enableHighAccuracy}:${maximumAge}:${timeout}`;
  const [prevWatchKey, setPrevWatchKey] = useState(watchKey);
  if (prevWatchKey !== watchKey) {
    setPrevWatchKey(watchKey);
    if (enabled) {
      setState((prev) => ({ ...prev, loading: true, error: null }));
    }
  }

  useEffect(() => {
    if (!isSupported || !enabled) {
      return;
    }

    const onSuccess = (position: GeolocationPosition): void => {
      const { coords, timestamp } = position;
      setState({
        loading: false,
        accuracy: coords.accuracy,
        altitude: coords.altitude,
        altitudeAccuracy: coords.altitudeAccuracy,
        heading: coords.heading,
        latitude: coords.latitude,
        longitude: coords.longitude,
        speed: coords.speed,
        timestamp,
        error: null,
      });
    };

    const onError = (error: GeolocationPositionError): void => {
      setState((prev) => ({
        ...prev,
        loading: false,
        error,
      }));
    };

    const watchId = navigator.geolocation.watchPosition(onSuccess, onError, {
      enableHighAccuracy,
      maximumAge,
      timeout,
    });

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [isSupported, enabled, enableHighAccuracy, maximumAge, timeout]);

  return useMemo(
    () => ({ ...state, isSupported, loading: isSupported && enabled && state.loading }),
    [state, isSupported, enabled],
  );
}
