import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as en from "./en";
import * as bn from "./bn"; // Import Bengali translations
import { storage } from "@/utiles/constants";
import { I18nManager } from "react-native";

// Type for tuple union
type TupleUnion<U extends string, R extends unknown[] = []> = {
  [S in U]: Exclude<U, S> extends never
    ? [...R, S]
    : TupleUnion<Exclude<U, S>, [...R, S]>;
}[U];

// Get namespaces
const ns = Object.keys(en) as TupleUnion<keyof typeof en>;
export const defaultNS = ns[0];

// Function to detect and return the mobile language
const detectLanguage = () => {
  const getLang = storage.getString("lang");

  if (getLang === "bn") {
    return "bn";
  }
  return "en";
};

// Function to determine fallback language
export const detectFallBackLanguage = () => {
  const getLang = storage.getString("lang");

  if (getLang === "bn") {
    return "bn";
  }
  return "en";
};

// Check if RTL is required (currently no RTL for Bengali)
const isRTL = false;
I18nManager.forceRTL(isRTL);
I18nManager.allowRTL(isRTL);

// Initialize i18n with detected language
void i18n.use(initReactI18next).init({
  ns,
  defaultNS,
  resources: {
    en,
    bn,
  },
  lng: detectLanguage(),
  fallbackLng: detectFallBackLanguage(),
  interpolation: {
    escapeValue: false, // not needed for react as it escapes by default
  },
  compatibilityJSON: "v3",
});

export default i18n;
