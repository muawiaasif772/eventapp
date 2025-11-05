import {
  Platform,
  Alert,
  Linking,
  AppState,
  AppStateStatus,
} from "react-native";
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  Permission,
} from "react-native-permissions";
import Geolocation from "react-native-geolocation-service";
import { promptForEnableLocationIfNeeded } from "react-native-android-location-enabler";

// Types
export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude: number | null;
  heading: number | null;
  speed: number | null;
  altitudeAccuracy: number | null;
}

export interface LocationPosition {
  coords: LocationCoordinates;
  timestamp: number;
}

type SuccessCallback = (position: LocationPosition) => void;
type ErrorCallback = (error: string) => void;

interface GeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
}

export let onPermissionBlockedModal: (() => void) | null = null;
export const clearPermissionBlockedModalHandler = () => {
  onPermissionBlockedModal = null;
};

// Store pending location callbacks
let pendingLocationRequest: {
  onSuccess: SuccessCallback | null;
  onError: ErrorCallback | null;
  options?: GeolocationOptions;
} = {
  onSuccess: null,
  onError: null,
};

export const turnOnLocation = async (): Promise<boolean> => {
  const permission =
    Platform.OS === "ios"
      ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
      : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

  const permissionStatus = await check(permission);
  let granted = permissionStatus === RESULTS.GRANTED;

  if (!granted) {
    const newStatus = await request(permission);
    granted = newStatus === RESULTS.GRANTED;
  }

  if (!granted) return false;

  if (Platform.OS === "android") {
    try {
      const result = await promptForEnableLocationIfNeeded({
        interval: 10000,
        fastInterval: 5000,
      });

      return result === "enabled" || result === "already-enabled";
    } catch (e) {
      return false;
    }
  }

  // On iOS, if permission is granted, GPS is usually auto-handled
  return true;
};

export const setPermissionBlockedModalHandler = (cb: () => void) => {
  onPermissionBlockedModal = cb;

  checkIfLocationServiceIsOff(); // Check location service immediately
};

// App state change listener for post-Settings return
export const setupAppStateListener = (
  onLocationReceived: SuccessCallback,
  onError?: ErrorCallback,
  options?: GeolocationOptions
): (() => void) => {
  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (nextAppState === "active") {
      const permission: Permission =
        Platform.OS === "ios"
          ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
          : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

      const permissionStatus = await check(permission);

      if (
        permissionStatus === RESULTS.GRANTED &&
        pendingLocationRequest.onSuccess
      ) {
        getCurrentLocation(
          pendingLocationRequest.onSuccess,
          pendingLocationRequest.onError || undefined,
          pendingLocationRequest.options
        );

        pendingLocationRequest = { onSuccess: null, onError: null };
      }
    }
  };

  pendingLocationRequest = {
    onSuccess: onLocationReceived,
    onError: onError || null,
    options,
  };

  const subscription = AppState.addEventListener(
    "change",
    handleAppStateChange
  );

  return () => {
    subscription.remove();
    pendingLocationRequest = { onSuccess: null, onError: null };
  };
};

const checkIfLocationServiceIsOff = () => {
  Geolocation.getCurrentPosition(
    () => {
      // ✅ Location is available; do nothing
    },
    (error) => {
      const isLocationOff =
        error.code === 1 || // PERMISSION_DENIED (some devices)
        error.code === 2 || // POSITION_UNAVAILABLE (GPS off)
        error.code === 3; // TIMEOUT (may indicate GPS off or slow)

      if (isLocationOff && onPermissionBlockedModal) {
        onPermissionBlockedModal(); // ⛔️ Trigger your modal
      }
    },
    {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    }
  );
};

// REQUEST LOCATION PERMISSION - COMPLIANT
export const requestLocationPermission = async (
  onSuccess?: () => void,
  onError?: (msg: string) => void
): Promise<boolean> => {
  try {
    const permission: Permission =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
        : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

    const permissionStatus = await check(permission);

    switch (permissionStatus) {
      case RESULTS.UNAVAILABLE:
        onError?.("Location services are not available on this device.");
        return false;

      case RESULTS.BLOCKED:
        // Show Settings alert only after user has already denied
        showPermissionBlockedAlert();
        onError?.("Location permission blocked.");
        return false;

      case RESULTS.DENIED:
        const result = await request(permission);
        if (result === RESULTS.GRANTED) {
          onSuccess?.();
          return true;
        } else if (result === RESULTS.BLOCKED) {
          showPermissionBlockedAlert(); // Still OK, user denied system prompt
        }
        onError?.("Location permission denied.");
        return false;

      case RESULTS.GRANTED:
        onSuccess?.();
        return true;

      default:
        onError?.("Unknown location permission status.");
        return false;
    }
  } catch (error) {
    onError?.(
      error instanceof Error
        ? error.message
        : "Failed to request location permission"
    );
    return false;
  }
};

// SHOW ALERT TO OPEN SETTINGS AFTER DENIAL
const showPermissionBlockedAlert = (): void => {
  Alert.alert(
    "Location Permission Needed",
    "Please enable location access in Settings to use location features.",
    [
      { text: "Open Settings", onPress: openAppSettings },
      // ⚠️ Removed Cancel option per Apple guidelines
    ],
    { cancelable: false }
  );
};

// Open settings (only allowed AFTER denial)
const openAppSettings = (): void => {
  if (Platform.OS === "ios") {
    Linking.openURL("app-settings:");
  } else {
    Linking.openSettings();
  }
};

// GET CURRENT LOCATION
export const getCurrentLocation = (
  onSuccess: SuccessCallback,
  onError?: ErrorCallback,
  options?: GeolocationOptions
): void => {
  const defaultOptions: GeolocationOptions = {
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 1000,
  };

  const geolocationOptions = { ...defaultOptions, ...options };

  try {
    Geolocation.getCurrentPosition(
      (position) => {
        if (position && position.coords) {
          onSuccess(position as LocationPosition);
        } else {
          onError?.("Invalid location data received.");
        }
      },
      (error) => {
        onError?.(error.message || "Failed to get location.");
      },
      geolocationOptions
    );
  } catch (err) {
    onError?.("Error retrieving location: " + (err as Error)?.message);
  }
};

// HIGH-LEVEL HELPER
export const getUserCurrentLocation = async (
  onLocationReceived: SuccessCallback,
  onError?: ErrorCallback,
  options?: GeolocationOptions
): Promise<boolean> => {
  const permissionGranted = await requestLocationPermission(
    () => {
      getCurrentLocation(
        (position) => onLocationReceived(position),
        (errorMsg) => onError?.(errorMsg),
        options
      );
    },
    (errorMsg) => onError?.(errorMsg)
  );

  return permissionGranted;
};
