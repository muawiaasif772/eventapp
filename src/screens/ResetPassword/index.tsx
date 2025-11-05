import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { useDispatch } from "react-redux";
import { navigate } from "@/utiles/navigationService";
import { useAuthQuery } from "@/api/auth/useAuthQuery";
import { setUserUpdate } from "@/redux/auth/reducer";
import {
  ICountry,
  isValidPhoneNumber,
} from "react-native-international-phone-number";

import AppSafeAreaView from "@/components/SafeAreaView";
import Header from "@/components/Header";
import Button from "@/components/Button";
import TextInputField from "@/components/TextInputField";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import { Images } from "@/theme/Images";
import { useTheme } from "@/theme";
import { getFontFamily } from "@/utiles/functions";
import { useTranslation } from "react-i18next";

interface FormData {
  email: string;
  phone: string;
}

const ResetPassword = () => {
  const { t } = useTranslation();
  const { gutters, layout } = useTheme();
  const { Sms, MobileIcon } = Images;

  const dispatch = useDispatch();
  const [loginType, setLoginType] = useState<"email" | "phone">("email");
  const [selectedCountry, setSelectedCountry] = useState<null | ICountry>(null);

  // Create localized validation schemas
  const withEmailSchema = yup.object().shape({
    email: yup
      .string()
      .required(t("emailRequired"))
      .email(t("emailInvalidError")),
  });

  const withPhoneSchema = yup.object().shape({
    phone: yup.string().required(t("phoneRequired")),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(loginType === "email" ? withEmailSchema : withPhoneSchema),
    defaultValues: {
      email: "",
      phone: "",
    },
  });

  const { sendForgotPasswordOtp, isSendOtpLoading } = useAuthQuery({
    onOtpResetSuccess: () => {
      navigate("OTPVerification");
      reset();
    },
  });

  const handleSelectedCountry = (country: ICountry) => {
    setSelectedCountry(country);
  };

  // Custom validation function for phone number with localized message
  const validatePhoneNumber = (value: string) => {
    if (!value) return t('phoneRequired');
    if (!isValidPhoneNumber(value, selectedCountry?.cca2 || "US")) {
      return t('phoneInvalidError');
    }
    return true;
  };

  const handleSend = (data: FormData) => {
    const iso_code = selectedCountry?.cca2 || "BD";
    const payload = { ...data, };
    const localPayload = { ...data, reset: true };

    if (loginType === "phone") {
      const callingCode = selectedCountry?.callingCode?.replace(/\+/g, "");
      const phoneFormatted = data.phone.replace(/\s/g, "");
      payload.phone = callingCode + phoneFormatted;
      payload.is_phone_selected = true;
      payload.iso_code = iso_code;
      delete payload.email;

      localPayload.iso_code = iso_code;
      localPayload.phone = callingCode + phoneFormatted;
      localPayload.is_phone_selected = true;
      delete localPayload.email;
    } else {
      payload.is_phone_selected = false;
      delete payload.phone;
      delete localPayload.phone;
    }


    sendForgotPasswordOtp(payload);
    dispatch(setUserUpdate(localPayload));
  };

  const handleLoginTypeChange = (type: "email" | "phone") => {
    setLoginType(type);
    // Reset form when switching login type
    reset({
      email: "",
      phone: ""
    });
  };

  return (
    <AppSafeAreaView>
      <View style={gutters.marginTop_10}>
        <Header title={t("resetPassword")} />
      </View>

      <KeyboardAwareScrollView
        style={layout.flex_1}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[layout.flexGrow, gutters.paddingHorizontal_20]}
      >
        <Text style={styles.description}>
          {t("resetPasswordSubtitle")}
        </Text>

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
              <MobileIcon width={16} height={16} />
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

        <View style={styles.inputSection}>
          {loginType === "email" && (
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <TextInputField
                  Icon={Sms}
                  placeholder={t("emailPlaceholder")}
                  placeholderTextColor="#777"
                  value={value}
                  onChangeText={onChange}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  error={errors.email?.message}
                />
              )}
            />
          )}

          {loginType === "phone" && (
            <Controller
              name="phone"
              control={control}
              rules={{
                required: t('phoneRequired'),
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
        </View>

        <View style={styles.buttonSection}>
          <Button
            title={t("resetPasswordButton")}
            onPress={handleSubmit(handleSend)}
            loading={isSendOtpLoading}
          />
        </View>
      </KeyboardAwareScrollView>
    </AppSafeAreaView>
  );
};

const styles = StyleSheet.create({
  description: {
    color: "#8A8A8A",
    fontSize: 16,
    textAlign: "center",
    fontWeight: "500",
    letterSpacing: -0.3,
    marginTop: 20,
    paddingHorizontal: 10,
    marginBottom: 30,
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
  inputSection: {
    marginTop: 40,
  },
  buttonSection: {
    marginTop: 50,
  },
});

export default ResetPassword;