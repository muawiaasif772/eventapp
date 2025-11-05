import { MMKV } from "react-native-mmkv";
import { Storage } from "redux-persist";

export const storage = new MMKV();

export const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const passwordRegx =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d\s]).{8,}$/;

export const reduxStorage: Storage = {
  setItem: (key, value) => {
    storage.set(key, value);
    return Promise.resolve(true);
  },
  getItem: (key) => {
    const value = storage.getString(key);
    return Promise.resolve(value);
  },
  removeItem: (key) => {
    storage.delete(key);
    return Promise.resolve();
  },
};

export const getAccessTokenFromRedux = () => {
  const accessToken = storage.getString("accessToken");
  return accessToken;
};


export const fontConfig = {
  en: {
    bold: "Poppins-Bold",
    semiBold: "Poppins-SemiBold",
    extraBold: "Poppins-ExtraBold",
    regular: "Poppins-Regular",
    semiBoldItalic: "Poppins-SemiBoldItalic",
    blackItalic: "Poppins-BlackItalic",
    extraBoldItalic: "Poppins-ExtraBoldItalic",
    medium: "Poppins-Medium",
  },
  ar: {},
};
