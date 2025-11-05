import React, { useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import { useTranslation } from "react-i18next";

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
import { useDispatch } from "react-redux";
import { setUserUpdate } from "@/redux/auth/reducer";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import {
  ICountry,
  isValidPhoneNumber,
} from "react-native-international-phone-number";

interface SignUpProps {
  navigation: any;
}

const SignUp: React.FC<SignUpProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const { gutters, layout } = useTheme();
  const { Call, Lock, Sms, ProfileIcon } = Images;
  const [selectedCountry, setSelectedCountry] = useState<null | ICountry>(null);

  // Create localized validation schema
  const schema = yup.object().shape({
    first_name: yup
      .string()
      .min(2, t('firstNameMinError'))
      .max(50, t('firstNameMaxError'))
      .required(t('firstNameRequired')),

    last_name: yup
      .string()
      .min(2, t('lastNameMinError'))
      .max(50, t('lastNameMaxError'))
      .required(t('lastNameRequired')),

    email: yup
      .string()
      .email(t('emailInvalidError'))
      .required(t('emailRequired')),

    phone: yup.string().required(t('phoneRequired')),

    password: yup
      .string()
      .min(8, t('passwordMinError'))
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        t('passwordPatternError')
      )
      .required(t('passwordRequired')),

    confirm_password: yup
      .string()
      .oneOf([yup.ref("password")], t('confirmPasswordMatchError'))
      .required(t('confirmPasswordRequired')),

    agree_terms_and_pp: yup
      .boolean()
      .oneOf([true], t('termsRequired'))
      .required(),
  });

  type FormData = yup.InferType<typeof schema>;

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      password: "",
      confirm_password: "",
      agree_terms_and_pp: false,
    },
  });

  const navigateToSignIn = () => {
    navigation.navigate("Login");
    reset();
  };

  const handleSuccess = () => {
    navigation.navigate("OTPVerification");
    reset();
  };

  const { signUpUser, isSignUpLoading } = useAuthQuery({
    onSuccess: handleSuccess,
  });
  const dispatch = useDispatch();

  const agree_terms_and_pp = watch("agree_terms_and_pp");

  const handleSignUp = (data: FormData) => {
    const oldData = { ...data };
    const callingCode = selectedCountry?.callingCode.replace(/\+/g, "");
    const phoneFormate = data.phone.replace(/\s/g, "");

    oldData.phone = callingCode + phoneFormate;
    oldData.iso_code = selectedCountry?.cca2 || "BD";

    const payload = {
      email: oldData.email,
      phone: oldData.phone,
      iso_code: selectedCountry?.cca2 || "BD",
    };
    signUpUser(payload);
    dispatch(setUserUpdate(oldData));
  };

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

  return (
    <AppSafeAreaView>
      <View style={[gutters.marginTop_10]}>
        <Header title={t("signup")} />
      </View>
      <KeyboardAwareScrollView
        style={[layout.flex_1]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          layout.flexGrow,
          gutters.paddingHorizontal_20,
          gutters.paddingBottom_20,
        ]}
      >
        <Text style={styles.subtitle}>{t("signupSubtitle")}</Text>
        
        <Controller
          control={control}
          name="first_name"
          render={({ field: { onChange, value, onBlur } }) => (
            <TextInputField
              Icon={ProfileIcon}
              placeholder={t("firstNamePlaceholder")}
              placeholderTextColor="#777"
              value={value}
              onChangeText={onChange}
              keyboardType="default"
              autoCapitalize="words"
              error={errors.first_name ? errors.first_name.message : ""}
            />
          )}
        />
        
        <Controller
          control={control}
          name="last_name"
          render={({ field: { onChange, value, onBlur } }) => (
            <TextInputField
              Icon={ProfileIcon}
              placeholder={t("lastNamePlaceholder")}
              placeholderTextColor="#777"
              value={value}
              onChangeText={onChange}
              keyboardType="default"
              autoCapitalize="words"
              error={errors.last_name ? errors.last_name.message : ""}
            />
          )}
        />
        
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value, onBlur } }) => (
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

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value, onBlur } }) => (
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
        
        <Controller
          control={control}
          name="confirm_password"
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
                errors.confirm_password ? errors.confirm_password.message : ""
              }
            />
          )}
        />

        <View style={styles.inputContainer}>
          <Controller
            control={control}
            name="agree_terms_and_pp"
            render={({ field: { onChange } }) => (
              <View style={[gutters.marginBottom_32]}>
                <View style={[styles.termsContainer, gutters.marginTop_26]}>
                  <TouchableOpacity
                    style={styles.checkbox}
                    onPress={() => onChange(!agree_terms_and_pp)}
                  >
                    {agree_terms_and_pp && <View style={styles.checkedBox} />}
                  </TouchableOpacity>
                  <Text style={styles.termsText}>
                    {t("termsPrefix")}{" "}
                    <Text style={styles.highlight}>{t("appName")}</Text>
                    <Text style={styles.termPrivacyHighlight}>
                      {t("termsOfService")}
                    </Text>{" "}
                    {t("termsAnd")}
                    <Text style={styles.termPrivacyHighlight}>
                      {t("privacyPolicy")}
                    </Text>
                  </Text>
                </View>
                {errors.agree_terms_and_pp && (
                  <Text style={[styles.errorText, gutters.marginBottom_10]}>
                    {errors.agree_terms_and_pp.message}
                  </Text>
                )}
              </View>
            )}
          />

          <Button
            title={t("signupButton")}
            onPress={handleSubmit(handleSignUp)}
            loading={isSignUpLoading}
          />

          <View style={styles.signInContainer}>
            <Text style={styles.signInText}>{t("alreadyHaveAccount")} </Text>
            <TouchableOpacity onPress={navigateToSignIn}>
              <Text style={styles.signInLink}>{t("signInLink")}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.socialContainer}>
            <Text style={styles.socialText}>{t("continueWith")}</Text>
            <SocialComponent />
          </View>
        </View>
      </KeyboardAwareScrollView>
    </AppSafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#131313",
  },
  subtitle: {
    color: "#8A8A8A",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
    fontWeight: "500",
    letterSpacing: -0.3,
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
  highlight: {
    color: "#FFFFFF",
  },
  termPrivacyHighlight: {
    color: "#FFBF00",
  },
  signInContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  errorText: {
    color: "#FF6B6B",
    fontSize: 14,
    marginLeft: 10,
  },
  signInText: {
    color: "#FFFFFF",
    fontSize: 16,
    opacity: 0.9,
    fontWeight: "400",
  },
  signInLink: {
    color: "#FFBF00",
    fontSize: 16,
    fontWeight: "bold",
  },
  socialContainer: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 40,
  },
  socialText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginBottom: 20,
    fontWeight: "600",
    opacity: 0.9,
  },
});

export default SignUp;