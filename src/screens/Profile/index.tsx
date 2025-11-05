import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProfileMenuItem } from "@/components/ProfileMenuItem";
import { Images } from "@/theme/Images";
import EventHeader from "@/components/EventHeader";
import { navigate } from "@/utiles/navigationService";
import { useDispatch, useSelector } from "react-redux";
import { reset, setUserLogout, updateProfile } from "@/redux/auth/reducer";
import { storage } from "@/utiles/constants";
import { useUserQuery } from "@/api/user/useUserQuery";
import AppFastImage from "../AppFastImage";
import Config from "react-native-config";
import { isHttpUri } from "@/utiles/functions";
import { useTranslation } from "react-i18next";
import { CameraScanner } from "../CameraScanner";
import { useCameraPermission } from "react-native-vision-camera";
// import { getTranslation } from "@/localization";

const ProfileScreen = () => {
  const {
    Bell,
    Scan,
    Refund,
    ChatIcon,
    Language,
    Logout,
    Profile,
    Privacy,
    UserAvatar,
  } = Images;

  const userDetails = useSelector((state) => state.login.userDetail);
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { hasPermission, requestPermission } = useCameraPermission();

  const onDeleteSuccess = () => {
    logOut();
  };

  const { getUser, userData, deleteUser } = useUserQuery({
    id: userDetails?._id,
    onDeleteSuccess,
  });

  useEffect(() => {
    if (userDetails) {
      getUser();
    }
  }, []);

  useEffect(() => {
    if (userData) {
      dispatch(updateProfile(userData));
    }
  }, [userData]);

  const logOut = () => {
    dispatch(reset());
    storage.delete("accessToken");
    dispatch(setUserLogout(true));
    navigate("Login");
  };

  const commingSoon = () => {
    Alert.alert(t("profile.comingSoon"));
  };

  const deleteAccount = () => {
    Alert.alert(
      t("profile.deleteAccountTitle"),
      t("profile.deleteAccountMessage"),
      [
        {
          text: t("cancel"),
          style: "cancel",
        },
        {
          text: t("profile.delete"),
          style: "destructive",
          onPress: () => {
            deleteUser();
          },
        },
      ],
      { cancelable: true }
    );
  };

  const openSettings = () => {
    Linking.openSettings();
  };

  const checkPermissions = async () => {
    const granted = await requestPermission();
    if (granted) {
      navigate("CameraScanner");
    } else {
      if (!granted) {
        Alert.alert(
          "Camera Permission Required",
          "Please grant camera permission to scan QR codes.",
          [{ text: "Open Settings", onPress: openSettings }]
        );
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View>
        <EventHeader title={t("profile.title")} />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.avatarContainer}>
            <AppFastImage
              source={
                userDetails?.profile_image
                  ? {
                      uri: isHttpUri(userDetails?.profile_image)
                        ? userDetails?.profile_image
                        : `${Config.ASSET_LINK}${userDetails?.profile_image}`,
                    }
                  : UserAvatar
              }
              style={styles.avatar}
            />
            <Text style={styles.username}>
              {`${userDetails?.first_name} ${userDetails?.last_name}`}
            </Text>
          </View>

          {/* <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>10</Text>
              <Text style={styles.statLabel}>{t("events")}</Text>
            </View>
            <View style={{ justifyContent: "center" }}>
              <View style={styles.centerDivider} />
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>18,265</Text>
              <Text style={styles.statLabel}>{t("profile.followers")}</Text>
            </View>
            <View style={{ justifyContent: "center" }}>
              <View style={styles.centerDivider} />
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>13,542</Text>
              <Text style={styles.statLabel}>{t("profile.following")}</Text>
            </View>
          </View> */}
          <View style={styles.divider} />

          {/* Menu Items */}
          <View style={{ marginTop: 10 }}>
            <ProfileMenuItem
              label={t("profile.editProfile")}
              Icon={Profile}
              onPress={() => navigate("EditProfile")}
            />
            {/* <ProfileMenuItem
              label={t("profile.messageCenter")}
              Icon={ChatIcon}
              onPress={() => navigate("MessageCenter")}
            /> */}
            <ProfileMenuItem
              label={t("profile.notification")}
              Icon={Bell}
              onPress={() => navigate("Notifications")}
            />
            <ProfileMenuItem
              label={t("profile.privacyPolicy")}
              Icon={Privacy}
              onPress={() =>
                navigate("PrivacyPolicy", {
                  title: t("profile.privacyPolicy"),
                  paymentUrl: "https://eventa.live/privacy-policy",
                })
              }
            />
            <ProfileMenuItem
              label={t("profile.refundPolicy")}
              Icon={Refund}
              onPress={() =>
                navigate("PrivacyPolicy", {
                  paymentUrl: "https://eventa.live/refund-policy",
                  title: t("profile.refundPolicy"),
                })
              }
            />

            {/* <ProfileMenuItem
              label={t("profile.scanTicket")}
              Icon={Scan}
              onPress={checkPermissions}
            /> */}

            <ProfileMenuItem
              label={t("profile.language")}
              Icon={Language}
              onPress={() => navigate("LanguageScreen")}
            />
            <ProfileMenuItem
              label={t("profile.signOut")}
              Icon={Logout}
              onPress={logOut}
            />

            <ProfileMenuItem
              label={t("profile.deleteAccount")}
              isDelete
              Icon={Profile}
              onPress={deleteAccount}
            />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#131313",
  },
  content: {
    paddingBottom: 100,
  },
  header: {
    fontSize: 20,
    color: "#fff",
    textAlign: "center",
    marginTop: 15,
    fontWeight: "600",
  },
  centerDivider: {
    width: 2,
    backgroundColor: "#FFFFFF",
    opacity: 0.2,
    height: 24,
  },
  avatarContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  avatar: {
    width: 102,
    height: 102,
    borderRadius: 50,
  },
  username: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "600",
    marginTop: 13,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 25,
    paddingHorizontal: 20,
  },
  divider: {
    backgroundColor: "#B3B3B3",
    opacity: 0.2,
    height: 2,
    marginHorizontal: 18,
    marginVertical: 10,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.3,
  },
  statLabel: {
    color: "#8E8E8E",
    fontSize: 18,
    fontWeight: "500",
    marginTop: 4,
  },
});
