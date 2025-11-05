import { useMutation } from "@tanstack/react-query";
import {
  loginApi,
  socialAuthApi,
  signUpUserApi,
  signUpUserCompletedApi,
  sendForgotPasswordOtpApi,
  verifyOtpResetPasswordApi,
  verifyForgotPasswordOtpApi,
  resetNewPasswordApi,
} from "@/api/auth/auth";
import { errorHandler } from "@/utiles/errorHandler";
import { showMessage } from "react-native-flash-message";

type useAuthQuery = {
  onSuccess?: (data: any) => void;
  onVerifySuccess?: (data: any) => void;
  onLoginSuccess?: (data: any) => void;
  onOtpResetSuccess?: (data: any) => void;
  onOtpVerifySuccess?: (data: any) => void;
  onPasswordResetSuccess?: (data: any) => void;
};

export function useAuthQuery({
  onSuccess,
  onVerifySuccess,
  onLoginSuccess,
  onOtpResetSuccess,
  onOtpVerifySuccess,
  onPasswordResetSuccess,
}: useAuthQuery) {
  const {
    mutate: loginUser,
    isPending: isLoginLoading,
    data: userLoginData,
    isError: isErrorLogin,
    error,
  } = useMutation({
    mutationFn: loginApi,
    mutationKey: ["loginUser"],
    retry: false,
    onError: (error: object) => {
      errorHandler(error);
    },
    onSuccess: (data) => {
      onLoginSuccess && onLoginSuccess(data);

      showMessage({
        type: "success",
        message: "Success",
        description: "Login successful! Welcome back. 😊",
        floating: true,
      });
    },
  });

  const { mutate: signUpUser, isPending: isSignUpLoading } = useMutation({
    mutationFn: signUpUserApi,
    mutationKey: ["signUpUser"],
    retry: false,
    onError: (error: object) => {
      errorHandler(error);
    },
    onSuccess: (data) => {
      onSuccess && onSuccess(data);
    },
  });

  const { mutate: signUpUserComplete, isPending: isSignCompleteUpLoading } =
    useMutation({
      mutationFn: signUpUserCompletedApi,
      mutationKey: ["signUpUserComplete"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
      },
      onSuccess: (data) => {
        onVerifySuccess && onVerifySuccess(data);
      },
    });

  const { mutate: socialAuthPost, isPending: isLoadingSocialAuth } =
    useMutation({
      mutationFn: socialAuthApi,
      mutationKey: ["socialAuth"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
      },
      onSuccess: (data) => {
        onSuccess && onSuccess(data);
      },
    });

  const { mutate: verifyOtpResetPassword, isPending: isResetPasswordLoading } =
    useMutation({
      mutationFn: verifyOtpResetPasswordApi,
      mutationKey: ["verifyOtpResetPassword"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
      },
      onSuccess: (data) => {
        onVerifySuccess && onVerifySuccess(data);
      },
    });

  const { mutate: sendForgotPasswordOtp, isPending: isSendOtpLoading } =
    useMutation({
      mutationFn: sendForgotPasswordOtpApi,
      mutationKey: ["sendForgotPasswordOtp"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
      },
      onSuccess: (data) => {
        onOtpResetSuccess && onOtpResetSuccess(data);
      },
    });

  const { mutate: verifyForgotPasswordOtp, isPending: isVerifyOtpLoading } =
    useMutation({
      mutationFn: verifyForgotPasswordOtpApi,
      mutationKey: ["verifyForgotPasswordOtpApi"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
      },
      onSuccess: (data) => {
        onOtpVerifySuccess && onOtpVerifySuccess(data);
      },
    });
  const { mutate: resetNewPassword, isPending: isResetLoading } = useMutation({
    mutationFn: resetNewPasswordApi,
    mutationKey: ["resetNewPassworApi"],
    retry: false,
    onError: (error: object) => {
      errorHandler(error);
    },
    onSuccess: (data) => {
      onPasswordResetSuccess && onPasswordResetSuccess(data);
    },
  });

  return {
    loginUser,
    isLoginLoading,
    userLoginData,
    isErrorLogin,
    signUpUser,
    isSignUpLoading,
    signUpUserComplete,
    isSignCompleteUpLoading,
    socialAuthPost,
    isLoadingSocialAuth,
    verifyOtpResetPassword,
    isResetPasswordLoading,
    sendForgotPasswordOtp,
    isSendOtpLoading,
    isVerifyOtpLoading,
    verifyForgotPasswordOtp,
    resetNewPassword,
    isResetLoading,
  };
}
