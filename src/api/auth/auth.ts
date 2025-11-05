import api, { BASE_URL } from "@/config/apiConfig";

import axios from "axios";

const apiResetPassword = axios.create({
  baseURL: BASE_URL,
});

export const loginApi = async (payload: object) => {
  try {
    const response = api.post("/auth/login/", payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const signUpUserApi = async (payload: object) => {
  try {
    const response = api.post("/auth/signup-send-otp-sms/", payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const signUpUserCompletedApi = async (payload: object) => {
  try {
    const response = api.post("/auth/signup/", payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const verifyOtpResetPasswordApi = async (payload: object) => {
  try {
    const response = api.put("/auth/verify-otp-reset-password/", payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const sendForgotPasswordOtpApi = async (payload: object) => {
  try {
    const response = api.post("/auth/forgot-password-send-otp/", payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const verifyForgotPasswordOtpApi = async (payload: object) => {
  try {
    const response = api.post("/auth/forgot-password-verify-otp/", payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const resetNewPasswordApi = async (payload: object) => {
  try {
    const { token, data } = payload;
    const response = await apiResetPassword.put("/auth/reset-password/", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const socialAuthApi = async ({
  type,
  payload,
}: {
  type: string;
  payload: Object;
}) => {
  try {
    const googleLogin = "/auth/google-login"
    const appleLogin = "/auth/apple-login"
    const response = api.post(type === "google" ? googleLogin : appleLogin, payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};
