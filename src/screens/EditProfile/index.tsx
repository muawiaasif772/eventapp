import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
  Alert,
  Linking,
  TouchableWithoutFeedback,
} from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { Images } from "@/theme/Images";
import Button from "@/components/Button";
import { Camera } from "react-native-vision-camera";
import EventHeader from "@/components/EventHeader";
import TextInputField from "@/components/TextInputField";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTheme } from "@/theme";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import moment from "moment";
import ImagePicker from "react-native-image-crop-picker";
import { useDispatch, useSelector } from "react-redux";
import { useUserQuery } from "@/api/user/useUserQuery";
import Config from "react-native-config";
import { updateProfile } from "@/redux/auth/reducer";
import AppFastImage from "../AppFastImage";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { PERMISSIONS, request, RESULTS } from "react-native-permissions";
import { isHttpUri } from "@/utiles/functions";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next"; // Add this import

interface FormData {
  first_name: string;
  last_name: string;
  location: string;
}

const EditProfile = () => {
  const { t } = useTranslation(); // Add this hook
  const { layout, gutters } = useTheme();
  const { Edit, Calendar, UserAvatar } = Images;
  const [dob, setDob] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const userDetails = useSelector((state) => state.login.userDetail);
  const dispatch = useDispatch();
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["15%"], []);

  // Create localized schema
  const schema = useMemo(
    () =>
      yup.object().shape({
        first_name: yup
          .string()
          .required(t("editProfileSacreen.firstNameRequired")),
        last_name: yup
          .string()
          .required(t("editProfileSacreen.lastNameRequired")),
        location: yup.string(),
      }),
    [t]
  );

  const openSheet = () => {
    sheetRef.current?.expand();
  };

  const handleClose = () => {
    sheetRef.current?.close();
  };

  const onSuccess = (data: any) => {
    dispatch(updateProfile(data?.data));
  };
  const { updateUser, isLoadingUserUpdate } = useUserQuery({
    onSuccess,
  });

  const onChangeDate = (_: DateTimePickerEvent, selectedDate?: Date) => {
    if (selectedDate) {
      setDob(selectedDate);
      setShowDatePicker(false);
    }
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      first_name: "",
      last_name: "",
      location: "",
    },
  });

  useEffect(() => {
    if (userDetails) {
      reset({
        first_name: userDetails?.first_name,
        last_name: userDetails?.last_name,
        location: userDetails?.address,
      });
      userDetails?.profile_image &&
        setSelectedImage(userDetails?.profile_image);
    }
  }, [userDetails]);

  const submit = (val) => {
    const formData = new FormData();
    if (selectedImage?.path) {
      formData.append("profile_image", {
        uri: selectedImage.path,
        type: selectedImage.mime,
        name: selectedImage?.filename,
      });
    }

    formData.append("first_name", val.first_name);
    formData.append("last_name", val.last_name);
    formData.append("address", val.location);
    updateUser(formData);
  };

  const requestCameraPermission = async () => {
    const permission = await Camera.requestCameraPermission();
    return permission === "granted";
  };

  const pickFromCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert(
        t("editProfileSacreen.cameraAccessRequired"),
        t("editProfileSacreen.cameraPermissionMessage"),
        [
          {
            text: t("cancel"),
            style: "cancel",
          },
          {
            text: t("editProfileSacreen.openSettings"),
            onPress: () => Linking.openSettings(),
          },
        ]
      );
      return;
    }
    try {
      const image = await ImagePicker.openCamera({
        width: 1080,
        height: 1080,
        cropping: true,
      });
      setSelectedImage(image);
    } catch (err) {
    } finally {
      handleClose();
    }
  };

  const pickImage = async () => {
    try {
      const image = await ImagePicker.openPicker({
        width: 1080,
        height: 1080,
        cropping: true,
      });
      setSelectedImage(image);
    } catch (error) {}
  };

  const fullName = watch("first_name") + " " + watch("last_name");

  return (
    <SafeAreaView style={layout.flex_1} edges={["top", "bottom"]}>
      <View style={styles.container}>
        <EventHeader title={t("editProfileSacreen.title")} isMenue={false} />
        <KeyboardAwareScrollView
          style={[layout.flex_1]}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            layout.flexGrow,
            gutters.paddingHorizontal_20,
          ]}
        >
          <View style={styles.avatarContainer}>
            <View
              style={[styles.avatar, !selectedImage && styles.avatarBorder]}
            >
              <FastImage
                source={
                  selectedImage
                    ? selectedImage?.path
                      ? {
                          uri: selectedImage?.path,
                        }
                      : {
                          uri: selectedImage?.path
                            ? selectedImage?.path
                            : isHttpUri(selectedImage)
                              ? selectedImage
                              : `${Config.ASSET_LINK}${selectedImage}`,
                          priority: "high",
                          cache: "immutable",
                        }
                    : UserAvatar
                }
                style={styles.avatar}
                resizeMode="contain"
              />
            </View>

            <TouchableOpacity onPress={openSheet} style={styles.editIcon}>
              <Edit />
            </TouchableOpacity>
          </View>

          <Text style={styles.name}>{fullName}</Text>
          <TouchableWithoutFeedback
            onPress={() => {
              setShowDatePicker(false);
            }}
          >
            <View style={{ marginTop: 45 }}>
              <Text style={styles.label}>
                {t("editProfileSacreen.firstName")}
              </Text>
              <Controller
                control={control}
                name="first_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInputField
                    placeholder={t("editProfileSacreen.firstNamePlaceholder")}
                    placeholderTextColor="#777"
                    value={value}
                    onChangeText={onChange}
                    keyboardType="default"
                    autoCapitalize="sentences"
                    error={errors.first_name ? errors.first_name.message : ""}
                  />
                )}
              />
              <Text style={styles.label}>
                {t("editProfileSacreen.lastName")}
              </Text>
              <Controller
                control={control}
                name="last_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInputField
                    placeholder={t("editProfileSacreen.lastNamePlaceholder")}
                    placeholderTextColor="#777"
                    value={value}
                    onChangeText={onChange}
                    keyboardType="default"
                    autoCapitalize="sentences"
                    error={errors.last_name ? errors.last_name.message : ""}
                  />
                )}
              />
              {
                userDetails?.email ?<>
                
                <Text style={styles.label}>{t("emailLabel")}</Text>

              <View>
                <View style={[styles.inputIcon,styles.labelOpcity]}>
                  <Text style={styles.labelFonts}>
                    {userDetails?.email}
                  </Text>
                </View>
              </View></>:null
              }
              
              <Text style={[styles.label, userDetails?.email &&gutters.marginTop_10] }>
                {t("editProfileSacreen.dateOfBirth")}
              </Text>

              <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                <View style={styles.inputIcon}>
                  <Text style={[styles.inputInner]}>
                    {moment(dob).format("Do MMM YYYY")}
                  </Text>
                  <Calendar />
                </View>
              </TouchableOpacity>
              {showDatePicker && (
                <View style={styles.datePickerContainer}>
                  <DateTimePicker
                    value={dob}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={onChangeDate}
                    is24Hour={true}
                    minimumDate={new Date("1995-01-01")}
                    maximumDate={new Date()}
                    themeVariant="dark"
                    accentColor="#FFC300"
                  />
                </View>
              )}

              <View style={styles.dateStyle}>
                <Text style={styles.label}>
                  {t("editProfileSacreen.location")}
                </Text>
                <Controller
                  control={control}
                  name="location"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInputField
                      placeholder={t("editProfileSacreen.locationPlaceholder")}
                      placeholderTextColor="#777"
                      value={value}
                      onChangeText={onChange}
                      keyboardType="default"
                      autoCapitalize="none"
                      error={errors.location ? errors.location.message : ""}
                    />
                  )}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>

          <View style={styles.btnStyle}>
            <Button
              title={t("editProfileSacreen.saveChanges")}
              onPress={handleSubmit(submit)}
              loading={isLoadingUserUpdate}
            />
          </View>
        </KeyboardAwareScrollView>

        <BottomSheet
          ref={sheetRef}
          index={-1}
          snapPoints={snapPoints}
          enableContentPanningGesture={true}
          enableHandlePanningGesture={true}
          enablePanDownToClose={true}
          backgroundStyle={{ backgroundColor: "#1c1c1e" }}
          handleIndicatorStyle={styles.indicatorStyle}
        >
          <BottomSheetScrollView
            keyboardShouldPersistTaps="handled"
            scrollEnabled={true}
            contentContainerStyle={[styles.sheetBackground]}
          >
            <View style={styles.sheetContent}>
              <TouchableOpacity
                style={styles.optionButton}
                onPress={() => {
                  handleClose();
                  pickFromCamera();
                }}
              >
                <Text style={styles.optionText}>
                  {t("editProfileSacreen.camera")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.optionButton}
                onPress={() => {
                  handleClose();
                  pickImage();
                }}
              >
                <Text style={styles.optionText}>
                  {t("editProfileSacreen.gallery")}
                </Text>
              </TouchableOpacity>
            </View>
          </BottomSheetScrollView>
        </BottomSheet>
      </View>
    </SafeAreaView>
  );
};

export default EditProfile;

const styles = StyleSheet.create({
  container: {
    height: "100%",
    backgroundColor: "#131313",
    // paddingBottom: 20,
  },
  avatarContainer: {
    alignSelf: "center",
    marginTop: 20,
    marginBottom: 13,
  },
  avatar: {
    width: 102,
    height: 102,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarBorder: {
    borderWidth: 2,
    borderColor: "white",
    borderRadius: 100,
  },
  datePickerContainer: {
    backgroundColor: "#2C2C2E",
    borderRadius: 10,
    // padding: 10,
    // marginBottom: 20,
  },
  editIcon: {
    position: "absolute",
    right: 0,
    width: 28,
    height: 28,
    backgroundColor: "#FFBF00",
    borderRadius: 50,
    padding: 6,
    alignItems: "center",
  },
  name: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "600",
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },
  dateStyle: {
    marginTop: 10,
  },
  labelOpcity:{
    opacity:0.3,
  },
  labelFonts:{
color: "white",
    fontSize: 16,
    fontWeight: "400",
    letterSpacing: -0.3,
  },
  label: {
    color: "#FFFFFF",
    marginBottom: 10,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: -0.3,
  },

  inputIcon: {
    borderWidth: 1,
    borderColor: "#676869",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1F1F1F",
  },
  inputInner: {
    color: "white",
    fontSize: 14,
    fontWeight: "400",
    letterSpacing: -0.3,
  },
  btnStyle: {
    marginTop: "10%",
  },
  sheetBackground: { flex: 1 },
  contentContainer: {
    flex: 1,
  },
  indicatorStyle: {
    backgroundColor: "#676869",
    width: 60,
    marginTop: 5,
    marginBottom: 5,
  },
  sheetContent: { padding: 20, flex: 1 },
  optionButton: {
    backgroundColor: "#EEE",
    padding: 15,
    borderRadius: 10,
    marginVertical: 10,
  },
  optionText: { fontSize: 16, textAlign: "center" },
});
