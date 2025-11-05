import {
  Platform,
  PermissionsAndroid,
  I18nManager,
  Linking,
  Alert,
  NativeModules,
} from "react-native";
import { v4 as uuid } from "uuid";
import { appleAuthAndroid } from "@invertase/react-native-apple-authentication";
import Geocoder from "react-native-geocoding";
import * as Yup from "yup";
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  Permission,
} from "react-native-permissions";

import { fontConfig } from "./constants";

import { BASE_URL } from "@/config/apiConfig";
import Config from "react-native-config";
import { useTranslation } from "react-i18next";

type Item = {
  price: number;
  [key: string]: any;
};

type PageResponse<T> = {
  is_success: boolean;
  total: number;
  page_no: number;
  per_page: number;
  data_count: number;
  data: T[];
};

export const androidAppleLogin = async () => {
  try {
    const rawNonce = uuid();
    const state = uuid();
    appleAuthAndroid.configure({
      clientId: Config.CLIENT_ID,
      redirectUri: `{${BASE_URL}/mobile/apple/}`,
      responseType: appleAuthAndroid.ResponseType.ALL,
      scope: appleAuthAndroid.Scope.ALL,
      nonce: rawNonce,
      state,
    });
    const response = await appleAuthAndroid.signIn();
    const data = {
      code: response.code,
      id_token: response.id_token,
      access_token: response.id_token,
      // platform: "web",
    };

    return data;
  } catch (error) {}
};

export const getFontFamily = (
  fontKey: keyof (typeof fontConfig)["en"]
): string => {
  const language = I18nManager.isRTL ? "ar" : "en";
  return fontConfig[language][fontKey] || "default-font";
};

export const combineResultsArrays = <T = any>(
  pages: PageResponse<T>[]
): T[] => {
  return pages
    .filter((page) => Array.isArray(page?.data) && page.data.length > 0)
    .flatMap((page) => page.data);
};

export const getLocationByCoordinates = async (
  lat: number,
  long: number
): Promise<{ city?: string; country?: string } | undefined> => {
  Geocoder.init(`${Config.GEOLOCATION_KEY}`, { language: "en" });
  if (lat && long) {
    try {
      const res = await Geocoder.from(lat, long);
      const addressComponents = res?.results?.[0]?.address_components;

      if (addressComponents) {
        let city: string | undefined;
        let country: string | undefined;

        addressComponents.forEach((component: any) => {
          if (component?.types?.includes("locality")) {
            city = component?.long_name;
          }
          if (component?.types?.includes("country")) {
            country = component?.long_name;
          }
        });
        return { city, country };
      }
    } catch (error) {
      return undefined;
    }
  }

  return undefined;
};

export const getMinMaxPrice = (
  items: Item[]
): { min: number | null; max: number | null } => {
  if (!Array.isArray(items) || items.length === 0) {
    return { min: null, max: null };
  }

  const prices = items
    .map((item) => item.price)
    .filter((price) => typeof price === "number" && !isNaN(price));

  if (prices.length === 0) {
    return { min: null, max: null };
  }

  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
};

export const isHttpUri = (uri?: string): boolean => {
  if (!uri || typeof uri !== "string") return false;

  try {
    return uri.startsWith("http://") || uri.startsWith("https://");
  } catch {
    return false;
  }
};

export const htmlToPlainText = (html?: string): string => {
  if (!html || typeof html !== "string") return "";
  return html.replace(/<[^>]*>?/gm, "").trim();
};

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
        // showPermissionBlockedAlert();
        onError?.("Location permission blocked.");
        return false;

      case RESULTS.DENIED:
        const result = await request(permission);
        if (result === RESULTS.GRANTED) {
          onSuccess?.();
          return true;
        } else if (result === RESULTS.BLOCKED) {
          // showPermissionBlockedAlert();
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

export const generateValidationSchema = (fields: any[]) => {
  const shape: Record<string, any> = {};
  const { t } = useTranslation();

  fields.forEach((f) => {
    if (f.required) {
      switch (f.type || f.fieldType) {
        case "email":
          shape[f.name] = Yup.string()
            .email(t("emailInvalidError"))
            .required(`${f.label || f.name} is required`);
          break;
        case "firstname":
          shape[f.name] = Yup.string()
            .min(2, t("firstNameMinError"))
            .max(50, t("firstNameMaxError"))
            .required(`${f.label || f.name} is required`);
          break;
        case "lastname":
          shape[f.name] = Yup.string()
            .min(2, t("lastNameMinError"))
            .max(50, t("lastNameMaxError"))
            .required(`${f.label || f.name} is required`);
          break;
        case "phone":
          shape[f.name] = Yup.string()
            .matches(/^\d{10}$/, "Phone number must be 10 digits")

            .required(`${f.label || f.name} is required`);

          break;
        case "password":
          shape[f.name] = Yup.string()
            .min(8, "Password must be at least 8 chars")
            .matches(
              /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
              "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character."
            )
            .required(`${f.label || f.name} is required`);
          break;

        case "Checkbox":
          shape[f.name] = Yup.boolean().oneOf(
            [true],
            `${f.label || f.name} must be checked`
          );
          break;
        case "FileUpload":
          shape[f.name] = Yup.mixed()
            .test("file-required", `${f.name} is required`, (value) => {
              if (!value) return false;
              if (typeof value === "string") return value.trim() !== "";
              if (typeof value === "object" && value.uri) return true;
              return false;
            })
            .test("file-type", "Invalid file type", (value) => {
              if (!value || !value.type) return true; // skip if no file selected
              const allowedTypes = [
                "image/jpeg",
                "image/png",
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
              ];
              return allowedTypes.includes(value.type);
            });
          break;
        default:
          shape[f.name] = Yup.string().required(
            `${f.label || f.name} is required`
          );
      }
    }
  });

  return Yup.object().shape(shape);
};
