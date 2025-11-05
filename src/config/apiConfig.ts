import { I18nManager } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from "axios";

import { showMessage } from "react-native-flash-message";
import Config from "react-native-config";
import { getAccessTokenFromRedux } from "@/utiles/constants";

export const BASE_URL = Config.BASE_URL;

const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
});

// ✅ Dynamic headers helper
const buildHeaders = (config: AxiosRequestConfig, isFormData: boolean) => {
  const contentType = isFormData ? "multipart/form-data" : "application/json";

  return {
    Accept: "application/json",
    "Content-Type": contentType,
    "Accept-Language": I18nManager.isRTL ? "bn" : "en",
    ...config.headers,
  };
};

// ✅ Request interceptor: adds token, language, and checks network
axiosInstance.interceptors.request.use(
  async (config) => {
    const networkState = await NetInfo.fetch();
    if (!networkState.isConnected) {
      showMessage({
        type: "danger",
        message: "No internet connection",
        floating: true,
      });
      return Promise.reject({ noInternet: true });
    }

    const accessToken = getAccessTokenFromRedux();

    if (accessToken) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${accessToken}`,
      };
    }

    config.headers = {
      ...config.headers,
      "Accept-Language": I18nManager.isRTL ? "ar" : "en",
    };

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// ✅ Core API object
const api = {
  request(config: AxiosRequestConfig = {}) {
    return axiosInstance.request(config);
  },

  get(url: string, config: AxiosRequestConfig = {}) {
    return axiosInstance.get(url, config);
  },

  post(url: string, data: any = {}, config: AxiosRequestConfig = {}) {
    const isFormData = data instanceof FormData;
    return axiosInstance.post(url, isFormData ? data : JSON.stringify(data), {
      ...config,
      headers: buildHeaders(config, isFormData),
    });
  },

  put(url: string, data: any = {}, config: AxiosRequestConfig = {}) {
    const isFormData = data instanceof FormData;
    return axiosInstance.put(url, isFormData ? data : JSON.stringify(data), {
      ...config,
      headers: buildHeaders(config, isFormData),
    });
  },

  patch(url: string, data: any = {}, config: AxiosRequestConfig = {}) {
    const isFormData = data instanceof FormData;
    return axiosInstance.patch(url, isFormData ? data : JSON.stringify(data), {
      ...config,
      headers: buildHeaders(config, isFormData),
    });
  },

  delete(url: string, config: AxiosRequestConfig = {}) {
    return axiosInstance.delete(url, config);
  },

  pageSize: 999999,
};

export default api;
