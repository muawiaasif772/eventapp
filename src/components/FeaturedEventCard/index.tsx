import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Pressable,
} from "react-native";
import moment from "moment";
import { useSelector } from "react-redux";
import FastImage from "react-native-fast-image";

import { Images } from "@/theme/Images";
import { useTheme } from "@/theme";
import { navigate } from "@/utiles/navigationService";
import AppFastImage from "@/screens/AppFastImage";
import { useProtectedEvent } from "@/theme/hooks/useProtectedEvent";
import Config from "react-native-config";
import ProtectedEventModal from "../ProtectedEventModal"; // import modal here
import { useTranslation } from "react-i18next";

const { height, width } = Dimensions.get("window");

const FeaturedEventCard = (props: any) => {
  const { item, isHorizontal = false } = props;
  const accessToken = useSelector((state: any) => state.login.accessToken);
  const { MaskGroup, DumyImage, Calender, Location, Lock } = Images;
  const { gutters } = useTheme();
  const { t } = useTranslation();
  const {
    isModalVisible,
    handleModalClose,
    control,
    errors,
    handleSubmit,
    handlePasswordSubmit,
    handleProtectedPress,
    isLoadingProtectedEvent,
  } = useProtectedEvent(item);

  const handleCardPress = () => {
    if (accessToken) {
      handleProtectedPress();
    } else {
      navigate("Login");
    }
  };

  return (
    <View style={{ flex: 1, alignItems: "center" }}>
      <Pressable onPress={handleCardPress}>
        <View
          style={[styles.container, isHorizontal && gutters.marginBottom_20]}
        >
          {/* Card UI starts */}

          <View style={styles.posterContainer}>
            <View style={styles.imageWrapper}>
              <AppFastImage
                source={
                  item?.event_image_url
                    ? { uri: Config.ASSET_LINK + item.event_image_url }
                    : DumyImage
                }
                resizeMode="stretch"
                style={styles.img}
              />
            </View>
          </View>

          <View style={styles.bottomContainer}>
            <FastImage source={MaskGroup} resizeMode="stretch">
              <View style={styles.mainContainer}>
                <View style={styles.meetupDetailsContainer}>
                  <View style={[{ flex: 2 }]}>
                    <View>
                      <Text style={styles.meetupTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                    </View>
                    <View style={styles.meetupDateLocation}>
                      {isHorizontal && (
                        <View style={styles.iconTextRow}>
                          <Calender />
                          <Text style={styles.meetupText}>
                            {`${moment(item.event_start_date_time).format("DD")} - ${moment(item.event_end_date_time).format("DD")} ${moment(item.event_end_date_time).format("MMMM")}`}
                          </Text>
                        </View>
                      )}

                      <View style={styles.iconTextRow}>
                        <Location />
                        <Text numberOfLines={1} style={[styles.addressText]}>
                          {item?.address}
                        </Text>
                      </View>
                    </View>
                  </View>
                  {!isHorizontal && (
                    <View style={styles.priceContainer}>
                      <Text
                        style={styles.from}
                      >{`${moment(item.event_end_date_time).format("MMMM")}`}</Text>
                      <Text
                        style={styles.price}
                      >{`${moment(item.event_start_date_time).format("DD")} - ${moment(item.event_end_date_time).format("DD")}`}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.participantsJoinContainer}>
                  <View style={styles.participantsIcons}>
                    <FastImage
                      source={DumyImage}
                      resizeMode="cover"
                      style={[styles.participantCircle, { marginLeft: -10 }]}
                    />
                    <FastImage
                      source={DumyImage}
                      resizeMode="cover"
                      style={[styles.participantCircle, { marginLeft: -10 }]}
                    />

                    <View
                      style={[styles.participantCircle, { marginLeft: -10 }]}
                    >
                      <Text style={styles.count}>8+</Text>
                    </View>
                    <Text style={styles.participantsText}>
                      {t("mapEvent.peopleJoined")}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={handleCardPress}
                    style={styles.joinButton}
                  >
                    <Text style={styles.joinButtonText}>
                      {t("mapEvent.joinNow")}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </FastImage>
          </View>
          {item?.is_password_protected && (
            <View style={styles.protectedContainer}>
              <Text style={styles.protectedText}>{t("isProtected")}</Text>
            </View>
          )}
        </View>
      </Pressable>
      <ProtectedEventModal
        visible={isModalVisible}
        onClose={handleModalClose}
        control={control}
        errors={errors}
        handleSubmit={handleSubmit}
        onSubmit={handlePasswordSubmit}
      />
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    height: 444,
    width: width * 0.906,
    borderRadius: 24,
    backgroundColor: "#212121",
    overflow: "hidden",
  },
  bottomContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  count: {
    letterSpacing: 0.3,
    fontWeight: "700",
    fontSize: 11,
    color: "#000000",
  },
  mainContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 12,
  },
  posterContainer: {
    paddingHorizontal: 15,
    marginTop: 15,
  },
  imageWrapper: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: 278,
    borderRadius: 14,
  },
  img: {
    width: "100%",
    height: "100%",
    borderRadius: 20,
  },

  meetupTitle: {
    fontSize: 22,
    fontWeight: "bold",
    letterSpacing: -0.3,
    color: "#ffffff",
  },
  meetupDetailsContainer: {
    marginTop: 10,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  meetupDateLocation: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
    marginBottom: 12,
  },
  iconTextRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  addressText: {
    fontSize: 13,
    fontWeight: "500",
    letterSpacing: -0.3,
    color: "#b7b7b7",
    marginLeft: 5,
    marginRight: 20,
  },
  meetupText: {
    fontSize: 13,
    fontWeight: "500",
    letterSpacing: -0.3,
    color: "#b7b7b7",
    marginLeft: 5,
  },
  priceContainer: {
    borderColor: "#FFBF00",
    alignItems: "center",
    height: 60,
  },
  from: {
    fontWeight: "bold",
    fontSize: 16,
    letterSpacing: -0.3,
    color: "#FFFFFF",
    textAlign: "center",
  },
  price: {
    fontWeight: "bold",
    fontSize: 28,
    letterSpacing: -0.3,
    color: "#FFBF00",
    flexWrap: "wrap",
  },
  participantsJoinContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginLeft: 10,
  },
  participantsIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  participantCircle: {
    width: 26.26,
    height: 26.26,
    borderRadius: 20,
    backgroundColor: "#ffbf00",
    justifyContent: "center",
    alignItems: "center",
  },
  participantsText: {
    marginLeft: 10,
    fontWeight: "500",
    fontSize: 12,
    color: "#b7b7b7",
  },
  joinButton: {
    backgroundColor: "#FFD700",
    borderRadius: 8,
    width: 87,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  joinButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000000",
    letterSpacing: -0.3,
  },
  protectedContainer: {
    position: "absolute",
    alignSelf: "center",
  },
  protectedText: {
    backgroundColor: "#FFD700",
    borderRadius: 5,
    color: "#000",
    textAlign: "center",
    fontSize: 12,
    padding: 5,
  },
});
export default FeaturedEventCard;
