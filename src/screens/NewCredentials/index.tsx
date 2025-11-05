import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Button from "@/components/Button";
import Header from "@/components/Header";
import AppSafeAreaView from "@/components/SafeAreaView";
import TextInputField from "@/components/TextInputField";
import { useTheme } from "@/theme";
import { Images } from "@/theme/Images";
import { navigateAndReset, replace } from "@/utiles/navigationService";
const { height, width } = Dimensions.get("window");
import { showMessage } from "react-native-flash-message";

import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useAuthQuery } from "@/api/auth/useAuthQuery";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

const NewCredentials = ({}) => {
  const { gutters, layout } = useTheme();
  const { t } = useTranslation();

  const { Lock, Correct } = Images;
  const signupData = useSelector((state) => state?.login?.userUpdate);

  const [success, setSuccess] = useState<boolean>(false);

  const schema = yup.object().shape({
    new_password: yup
      .string()
      .min(8, t("passwordMinError"))
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        t("passwordPatternError")
      )
      .required(t("passwordRequired")),
    confirm_new_password: yup
      .string()
      .oneOf([yup.ref("new_password")], t("confirmPasswordMatchError"))
      .required(t("confirmPasswordRequired")),
  });
  type FormData = yup.InferType<typeof schema>;

  const handleSuccess = () => {
    showMessage({
      type: "success",
      message: "Success",
      description: "New password reset successful!",
      floating: true,
    });
    replace("Login");
  };
  const { resetNewPassword, isResetLoading } = useAuthQuery({
    onPasswordResetSuccess: handleSuccess,
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      new_password: "",
      confirm_new_password: "",
    },
  });

  const handleSend = (data: any) => {
    const token = signupData?.auth_access_token;

    resetNewPassword({ data, token });
    // if (success) {
    //   navigateAndReset([{ name: "Login" }], 0);
    // } else {
    //   setSuccess(true);
    // }
  };

  return (
    <AppSafeAreaView>
      <View style={[gutters.marginTop_10]}>
        <Header
          showBackButton={!success}
          title={success ? "Password Updated" : "New Credentials"}
        />
      </View>

      <KeyboardAwareScrollView
        style={[layout.flex_1]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[layout.flexGrow]}
      >
        <View style={[styles.content, gutters.paddingHorizontal_20]}>
          {!success && (
            <Text style={styles.description}>{t("CridentialPassword")}</Text>
          )}
          {success ? (
            <View
              style={[layout.itemsCenter, layout.flex_1, layout.justifyCenter]}
            >
              <View
                style={[
                  layout.itemsCenter,
                  layout.justifyCenter,
                  styles.updated,
                ]}
              >
                <Correct />
              </View>
              <Text style={styles.updatedDes}>{t("updatePassword")}</Text>
            </View>
          ) : (
            <View style={styles.inputSection}>
              <Controller
                control={control}
                name="new_password"
                render={({ field: { onChange, value, onBlur } }) => (
                  <TextInputField
                    Icon={Lock}
                    placeholder={t("passwordPlaceholder")}
                    placeholderTextColor="#777"
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry
                    autoCapitalize="none"
                    error={
                      errors.new_password ? errors.new_password.message : ""
                    }
                  />
                )}
              />
              <Controller
                control={control}
                name="confirm_new_password"
                render={({ field: { onChange, value, onBlur } }) => (
                  <TextInputField
                    Icon={Lock}
                    placeholder={t("confirmPasswordPlaceholder")}
                    placeholderTextColor="#777"
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry
                    autoCapitalize="none"
                    error={
                      errors.confirm_new_password
                        ? errors.confirm_new_password.message
                        : ""
                    }
                  />
                )}
              />
            </View>
          )}

          <View style={[!success && styles.buttonSection, layout.flex_1]}>
            <Button
              title={success ? "Sign In" : "Update"}
              onPress={handleSubmit(handleSend)}
              loading={isResetLoading}
            />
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
  },
  description: {
    color: "#8A8A8A",
    fontSize: 16,
    textAlign: "center",
    fontWeight: "500",
    letterSpacing: -0.3,
    paddingHorizontal: 50,
  },
  updatedDes: {
    color: "#8A8A8A",
    fontSize: 18,
    textAlign: "center",
    fontWeight: "500",
    letterSpacing: -0.3,
    marginTop: 30,
  },
  updated: {
    height: height * 0.17,
    width: width * 0.34,
    backgroundColor: "#00CF94",
    borderRadius: 100,
  },
  inputSection: {
    marginTop: "30%",
  },
  buttonSection: {
    marginTop: "30%",
  },
  emptySpace: {
    height: 10,
  },
});

export default NewCredentials;
