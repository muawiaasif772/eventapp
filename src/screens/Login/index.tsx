import React, { useEffect, useState } from "react";

import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import Header from "@/components/Header";
import TextInputField from "@/components/TextInputField";
import { useTheme } from "@/theme";
import { Images } from "@/theme/Images";
import Button from "@/components/Button";
import { getFontFamily } from "@/utiles/functions";
import AppSafeAreaView from "@/components/SafeAreaView";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useAuthQuery } from "@/api/auth/useAuthQuery";
import SocialComponent from "@/components/SocialComponent";
import { storage } from "@/utiles/constants";
import { useDispatch } from "react-redux";
import { setUser, setUserLogout, setUserUpdate } from "@/redux/auth/reducer";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import {
  ICountry,
  isValidPhoneNumber,
} from "react-native-international-phone-number";
import { useTranslation } from "react-i18next";

interface FormData {
  email: string;
  password: string;
  phone: string;
}

interface LoginProps {
  navigation: any;
}

const Login: React.FC<LoginProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const [selectedCountry, setSelectedCountry] = useState<null | ICountry>(null);
  const [loginType, setLoginType] = useState<"email" | "phone">("email");
  const { gutters, layout } = useTheme();
  const { Lock, Sms, Phone, MobileIcon } = Images;
  const dispatch = useDispatch();

  const [rememberMe, setRememberMe] = useState<boolean>(false);

  // Create localized validation schemas
  const withEmailSchema = yup.object().shape({
    email: yup
      .string()
      .required(t("emailRequired"))
      .email(t("emailInvalidError")),
    password: yup.string().required(t("passwordRequired")),
  });

  const withPhoneSchema = yup.object().shape({
    phone: yup.string().required(t("phoneRequired")),
    password: yup.string().required(t("passwordRequired")),
  });

  const handleSuccess = (data: object) => {
    storage.set("accessToken", data?.data?.access_token);
    dispatch(setUserUpdate({}));
    dispatch(setUser(data?.data));
  };

  const { loginUser, isLoginLoading, isLoadingSocialAuth } = useAuthQuery({
    onLoginSuccess: handleSuccess,
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: yupResolver(
      loginType === "email" ? withEmailSchema : withPhoneSchema
    ),
    context: { loginType }, // Pass loginType to schema context
    defaultValues: {
      email: "",
      password: "",
      phone: "",
    },
  });

  const handleSignIn = (data: FormData) => {
    const callingCode = selectedCountry?.callingCode?.replace(/\+/g, "");
    const phoneFormate = data.phone.replace(/\s/g, "");

    const newData = {
      is_phone_selected: false,
      email: data.email,
      password: data.password,
    };

    const withPhoneData = {
      is_phone_selected: true,
      phone: "+" + callingCode + phoneFormate,
      password: data.password,
      iso_code: selectedCountry?.cca2 || "BD",
    };

    loginUser(loginType === "email" ? newData : withPhoneData);
    if (rememberMe) {
      if (loginType === "email") {
        saveLoginCredentials(data.email, data.password);
      } else {
        saveLoginCredentials(data.phone, data.password);
      }
    } else {
      storage.delete("rememberMe");
    }
  };

  const navigateToSignUp = () => {
    navigation.navigate("SignUp");
  };

  const saveLoginCredentials = (identifier: string, password: string) => {
    storage.set(
      "rememberMe",
      JSON.stringify({ identifier, password, loginType })
    );
  };

  const getLoginCredentials = () => {
    const data = storage.getString("rememberMe");
    return data ? JSON.parse(data) : null;
  };

  const handleRememberMe = () => {
    setRememberMe(!rememberMe);
  };

  const handleLoginTypeChange = (type: "email" | "phone") => {
    setLoginType(type);
    // Reset form when switching login type
    reset({
      email: "",
      password: "",
      phone: "",
    });
  };

  useEffect(() => {
    dispatch(setUserLogout(false));
    const savedCredentials = getLoginCredentials();
    if (savedCredentials) {
      setRememberMe(true);
      setLoginType(savedCredentials.loginType || "email");
      reset({
        email:
          savedCredentials.loginType === "email"
            ? savedCredentials.identifier
            : "",
        phone:
          savedCredentials.loginType === "phone"
            ? savedCredentials.identifier
            : "",
        password: savedCredentials.password,
      });
    }
  }, []);

  const handleSelectedCountry = (country: ICountry) => {
    setSelectedCountry(country);
  };

  // Custom validation function for phone number with localized message
  const validatePhoneNumber = (value: string) => {
    if (!value) return t("phoneRequired");
    if (!isValidPhoneNumber(value, selectedCountry?.cca2 || "US")) {
      return t("phoneInvalidError");
    }
    return true;
  };

  return (
    <AppSafeAreaView>
      <View style={[gutters.marginTop_10]}>
        <Header title={t("signInLink")} screenName={"Onboarding"} />
      </View>
      <KeyboardAwareScrollView
        style={[layout.flex_1]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[layout.flexGrow, gutters.paddingHorizontal_20]}
      >
        <Text style={styles.subtitle}>{t("signinSubtitle")}</Text>

        {/* Login Type Toggle Buttons */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              loginType === "email" && styles.activeToggleButton,
            ]}
            onPress={() => handleLoginTypeChange("email")}
          >
            <View style={styles.toggleButtonIcon}>
              <Sms width={16} height={16} />
            </View>
            <Text
              style={[
                styles.toggleButtonText,
                loginType === "email" && styles.activeToggleButtonText,
              ]}
            >
              {t("emailLabel")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              loginType === "phone" && styles.activeToggleButton,
            ]}
            onPress={() => handleLoginTypeChange("phone")}
          >
            <View style={styles.toggleButtonIcon}>
              <Text
                style={{
                  color: loginType === "phone" ? "#FFBF00" : "#FFFFFF",
                  fontSize: 18,
                }}
              >
                <MobileIcon width={16} height={16} />
              </Text>
            </View>
            <Text
              style={[
                styles.toggleButtonText,
                loginType === "phone" && styles.activeToggleButtonText,
              ]}
            >
              {t("phoneLabel")}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[gutters.marginTop_24]}>
          {loginType === "email" && (
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInputField
                  Icon={Sms}
                  placeholder={t("emailPlaceholder")}
                  placeholderTextColor="#777"
                  value={value}
                  onChangeText={onChange}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  error={errors.email ? errors.email.message : ""}
                />
              )}
            />
          )}

          {loginType === "phone" && (
            <Controller
              name="phone"
              control={control}
              rules={{
                required: t("phoneRequired"),
                validate: validatePhoneNumber,
              }}
              render={({ field: { onChange, value } }) => (
                <PhoneNumberInput
                  value={value}
                  onChangePhoneNumber={onChange}
                  selectedCountry={selectedCountry}
                  onChangeSelectedCountry={handleSelectedCountry}
                  error={errors.phone?.message}
                  placeholder={t("phonePlaceholder")}
                />
              )}
            />
          )}
          <View style={{ paddingBottom: 20 }}>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInputField
                  Icon={Lock}
                  placeholder={t("passwordPlaceholder")}
                  placeholderTextColor="#777"
                  value={value}
                  onChangeText={onChange}
                  secureTextEntry
                  autoCapitalize="none"
                  error={errors.password ? errors.password.message : ""}
                />
              )}
            />
          </View>
          <View style={styles.inputContainer}>
            <View
              style={[
                styles.termsContainer,
                gutters.marginTop_26,
                gutters.marginBottom_32,
              ]}
            >
              <TouchableOpacity
                style={styles.checkbox}
                onPress={handleRememberMe}
              >
                {rememberMe && <View style={styles.checkedBox} />}
              </TouchableOpacity>
              <Text style={styles.termsText}>{t("rememberMe")}</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("ResetPassword")}
              >
                <Text style={styles.forgotText}>{t("forgotPassword")}</Text>
              </TouchableOpacity>
            </View>
            <View style={[gutters.marginTop_32]}>
              <Button
                title={t("signInLink")}
                onPress={handleSubmit(handleSignIn)}
                loading={isLoginLoading || isLoadingSocialAuth}
              />
            </View>
            <View style={styles.signInContainer}>
              <Text style={styles.signInText}>{t("dontHaveAccount")} </Text>
              <TouchableOpacity onPress={navigateToSignUp}>
                <Text style={styles.signUpLink}>{t("signup")}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.socialContainer}>
              <Text style={styles.socialText}>{t("continueWith")}</Text>
              <SocialComponent />
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </AppSafeAreaView>
  );
};

const styles = StyleSheet.create({
  subtitle: {
    color: "#8A8A8A",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
    fontWeight: "500",
    letterSpacing: -0.3,
  },
  toggleContainer: {
    flexDirection: "row",
    marginTop: 20,
    gap: 12,
  },
  toggleButton: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#666666",
  },
  activeToggleButton: {
    backgroundColor: "rgba(255, 191, 0, 0.1)",
    borderColor: "#FFBF00",
    borderWidth: 1,
  },
  toggleButtonIcon: {
    marginRight: 8,
  },
  toggleButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
  },
  activeToggleButtonText: {
    color: "#FFBF00",
    fontWeight: "600",
  },
  inputContainer: {
    width: "100%",
  },
  termsContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginVertical: 15,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: "#FFBF00",
    borderRadius: 6,
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  checkedBox: {
    width: 16,
    height: 16,
    backgroundColor: "#FFBF00",
    borderRadius: 5,
  },
  termsText: {
    color: "#FFFFFF",
    fontSize: 15,
    flex: 1,
    opacity: 0.7,
    lineHeight: 22,
    fontFamily: getFontFamily("regular"),
  },
  forgotText: {
    color: "#FFFFFF",
    fontSize: 15,
    flex: 1,
    opacity: 0.9,
    lineHeight: 22,
    fontFamily: getFontFamily("regular"),
  },
  signInContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  signInText: {
    color: "#FFFFFF",
    fontSize: 16,
    opacity: 0.9,
    fontWeight: "400",
  },
  signUpLink: {
    color: "#FFBF00",
    fontSize: 16,
    fontWeight: "bold",
  },
  socialContainer: {
    alignItems: "center",
    marginTop: 10,
  },
  socialText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginBottom: 20,
    fontWeight: "600",
    opacity: 0.9,
  },
});

export default Login;
