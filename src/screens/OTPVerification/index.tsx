import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Keyboard,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Button from "@/components/Button";
import Header from "@/components/Header";
import AppSafeAreaView from "@/components/SafeAreaView";
import { useTheme } from "@/theme";
import { getFontFamily } from "@/utiles/functions";
import { navigate, replace } from "@/utiles/navigationService";
import { useSelector } from "react-redux";
import { useAuthQuery } from "@/api/auth/useAuthQuery";
import { showMessage } from "react-native-flash-message";
import { useDispatch } from "react-redux";
import { setUserUpdate } from "@/redux/auth/reducer";

const { height, width } = Dimensions.get("window");

interface OTPInputProps {
  otpLength: number;
  phoneNumber: string;
}

const OTPVerification: React.FC<OTPInputProps> = ({
  otpLength = 6,
  phoneNumber = "",
}) => {
  const { gutters, layout } = useTheme();
  const [otp, setOtp] = useState<string[]>(Array(otpLength).fill(""));
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [resendCountdown, setResendCountdown] = useState(59);
  const inputRefs = useRef<Array<TextInput | null>>([]);
  const signupData = useSelector((state) => state.login.userUpdate);
  const dispatch = useDispatch();

  const handleSuccess = () => {
    showMessage({
      type: "success",
      message: "Success",
      description: "Signup successful! You can now log in to your account.",
      floating: true,
    });
    replace("Login");
  };
  const onOtpVerifySuccess = (data: any) => {
    showMessage({
      type: "success",
      message: "Success",
      description: "OTP verify successful!",
      floating: true,
    });
    const auth_access_token = data?.data?.auth_access_token;
    const oldData = { ...signupData, auth_access_token };
    dispatch(setUserUpdate(oldData));
    replace("NewCredentials");
  };

  const handleResendOtpSuccess = () => {
    setResendCountdown(59);
  };
  const {
    signUpUserComplete,
    isSignCompleteUpLoading,
    verifyOtpResetPassword,
    isResetPasswordLoading,
    signUpUser,
    isSignUpLoading,
    verifyForgotPasswordOtp,
    isVerifyOtpLoading,
    sendForgotPasswordOtp,
  } = useAuthQuery({
    onVerifySuccess: handleSuccess,
    onSuccess: handleResendOtpSuccess,
    onOtpResetSuccess: handleResendOtpSuccess,
    onOtpVerifySuccess: onOtpVerifySuccess,
  });

  useEffect(() => {
    setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 100); // small delay to ensure component is rendered
  }, []);

  useEffect(() => {
    const countdownInterval = setInterval(() => {
      if (resendCountdown > 0) {
        setResendCountdown((prev) => prev - 1);
      } else {
        clearInterval(countdownInterval);
      }
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [resendCountdown]);

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text.substring(0, 1);
    setOtp(newOtp);

    // Move to next input if current input is filled
    if (text && index < otpLength - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    // Move to previous input if backspace is pressed and current input is empty
    if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const otpCode = otp.join("");
    const userData = { ...signupData };

    const newObject = {
      otp: otpCode,
    };

    const combinedObject = { ...userData, ...newObject };

    if (signupData?.reset) {
      verifyForgotPasswordOtp(combinedObject);
    } else {
      signUpUserComplete(combinedObject);
    }
  };

  const handleResendCode = () => {
    if (resendCountdown === 0) {
      // Reset the OTP fields
      setOtp(Array(otpLength).fill(""));
      // Reset the countdown

      if (signupData?.reset) {
        const payload = {
          email: signupData.email,
          phone: signupData.phone,
          iso_code: signupData?.iso_code || "BD",
          is_phone_selected: signupData?.is_phone_selected,
        };

        sendForgotPasswordOtp(payload);
      } else {
        const payload = {
          email: signupData.email,
          phone: signupData.phone,
          iso_code: signupData?.iso_code || "BD",
        };
        signUpUser(payload);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}.${secs.toString().padStart(2, "0")}`;
  };

  return (
    <AppSafeAreaView>
      <View style={[gutters.marginTop_10]}>
        <Header title="Verification" />
      </View>
      <KeyboardAwareScrollView
        style={[layout.flex_1]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[layout.flexGrow]}
      >
        <View style={[styles.content, gutters.paddingHorizontal_20]}>
          <Text style={styles.description}>
            An authentication code has been sent to
          </Text>

          <Text style={styles.phoneNumber}>
            {signupData?.reset
              ? signupData?.is_phone_selected
                ? `+${signupData?.phone}`
                : signupData?.email
              : `+${signupData?.phone}`}
          </Text>

          <View style={styles.otpContainer}>
            {Array(otpLength)
              .fill(0)
              .map((_, index) => (
                <View key={index} style={styles.inputContainer}>
                  <TextInput
                    ref={(ref) => (inputRefs.current[index] = ref)}
                    style={[
                      styles.otpInput,
                      // otp[index] ? styles.otpInputFilled : {},
                      focusedIndex === index ? styles.otpInputFilled : {},
                    ]}
                    value={otp[index]}
                    onChangeText={(text) => handleChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    onFocus={() => setFocusedIndex(index)}
                    onBlur={() => setFocusedIndex(null)}
                    returnKeyType={index === otpLength - 1 ? "done" : "next"}
                    onSubmitEditing={() => {
                      if (index === otpLength - 1) {
                        Keyboard.dismiss();
                      } else {
                        inputRefs.current[index + 1]?.focus();
                      }
                    }}
                  />
                  {!otp[index] && <View style={styles.dash} />}
                </View>
              ))}
          </View>
          <View style={[layout.fullWidth, gutters.marginTop_40]}>
            <Button
              title="Verify"
              onPress={handleVerify}
              loading={
                isSignCompleteUpLoading ||
                isResetPasswordLoading ||
                isVerifyOtpLoading
              }
            />
          </View>

          <View style={styles.resendContainer}>
            {resendCountdown > 0 ? (
              <View style={[layout.row]}>
                <Text style={styles.resendText}>
                  Code Sent. Resend Code in{" "}
                </Text>
                <Text style={styles.countStyle}>
                  {formatTime(resendCountdown)}
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                onPress={handleResendCode}
                disabled={isSignUpLoading}
              >
                {isSignUpLoading ? (
                  <ActivityIndicator color={"#FFBF00"} />
                ) : (
                  <Text style={[styles.resendText, styles.tryResend]}>
                    Resend Code
                  </Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </KeyboardAwareScrollView>
    </AppSafeAreaView>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },

  content: {
    flex: 1,
    alignItems: "center",
  },
  description: {
    color: "#8A8A8A",
    fontSize: 16,
    textAlign: "center",
    fontWeight: "500",
    letterSpacing: -0.3,
  },
  phoneNumber: {
    color: "#FFC107",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 40,
    letterSpacing: 1,
    fontFamily: getFontFamily("medium"),
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    marginVertical: 40,
  },
  inputContainer: {
    position: "relative",
    marginHorizontal: 6,
  },
  otpInput: {
    width: width * 0.12,
    height: height * 0.1,
    borderRadius: 12,
    backgroundColor: "#212121",
    color: "#FFBF00",
    fontSize: 40,
    fontWeight: "bold",
    textAlign: "center",
    borderWidth: 1,
    borderColor: "#676869",
    fontFamily: getFontFamily("semiBold"),
  },
  otpInputFilled: {
    borderColor: "#FFC107",
  },
  otpInputEmpty: {
    borderColor: "#676869",
  },
  dash: {
    position: "absolute",
    width: 20,
    height: 2,
    backgroundColor: "#676869",
    top: "50%",
    marginLeft: 12,
  },
  resendContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 40,
  },
  resendText: {
    color: "#9E9E9E",
    fontSize: 15,
    letterSpacing: 1,
    fontWeight: "600",
  },
  tryResend: {
    color: "#FFBF00",
  },
  countStyle: {
    color: "#FFBF00",
    fontSize: 15,
    fontWeight: "bold",
    fontFamily: getFontFamily("semiBold"),
  },
});

export default OTPVerification;
