import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  Dimensions,
} from "react-native";
import { navigate } from "@/utiles/navigationService";
import moment from "moment";

import Config from "react-native-config";
import FastImage from "react-native-fast-image";
import AppFastImage from "@/screens/AppFastImage";
import { useSelector } from "react-redux";
import { useProtectedEvent } from "@/theme/hooks/useProtectedEvent";
import ProtectedEventModal from "../ProtectedEventModal";
import { useTranslation } from "react-i18next";

const { width } = Dimensions.get("window");

const EventCard = (props: any) => {
  const { t } = useTranslation()
  const { item, isHorizontal = false } = props;
  const accessToken = useSelector((state: any) => state.login.accessToken);

  const {
    isModalVisible,
    handleModalClose,
    control,
    errors,
    handleSubmit,
    handlePasswordSubmit,
    handleProtectedPress,
  } = useProtectedEvent(item);

  const handleCardPress = () => {
    if (accessToken) {
      handleProtectedPress();
    } else {
      navigate("Login");
    }
  };

  return (
    <>
      <Pressable
        style={styles.container}
        onPress={handleCardPress}>
        <AppFastImage
          source={{
            uri: Config.ASSET_LINK + item?.event_image_url,
          }}
          style={styles.image}
          resizeMode={FastImage.resizeMode.cover}
        />

        <View style={styles.detailsContainer}>
          <Text numberOfLines={1} style={styles.title}>
            {item?.title}
          </Text>
          <View style={styles.infoContainer}>
            <Text style={[styles.locationText]} numberOfLines={1}>
              {item?.address}
            </Text>
          </View>
        </View>
        <View style={[styles.line, !isHorizontal && styles.lineHorizontal]} />

        <View
          style={[
            styles.priceContainer,
            !isHorizontal && styles.priceContainerHorizontal,
          ]}
        >
          {isHorizontal ? (
            <View style={styles.expiredWraper}>
              <Text style={styles.expiredText}>{t("isExpire")}</Text>
            </View>
          ) : (
            <>
              <Text
                style={styles.fromText}
              >{`${moment(item?.event_end_date_time).format("MMMM")}`}</Text>
              <Text
                style={styles.price}
              >{`${moment(item?.event_start_date_time).format("DD")} - ${moment(item?.event_end_date_time).format("DD")}`}</Text>
            </>
          )}

        </View>

      </Pressable>
      {
        item?.is_password_protected && <View style={styles.protectedContainer}>
          <Text style={styles.protectedText}>{t("isProtected")}</Text>
        </View>
      }
      <ProtectedEventModal
        visible={isModalVisible}
        onClose={handleModalClose}
        control={control}
        errors={errors}
        handleSubmit={handleSubmit}
        onSubmit={handlePasswordSubmit}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#1C1C1E",
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
  },
  image: {
    width: 69,
    height: 70,
    borderRadius: 10,
  },
  detailsContainer: {
    flex: 1,
    marginLeft: 10,
    width: width * 0.5,
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFFFF",
    letterSpacing: -0.3,
    width: "80%",
  },
  infoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  date: {
    fontSize: 12,
    color: "#B7B7B7",
    letterSpacing: -0.3,
  },
  dot: {
    height: 6,
    width: 6,
    backgroundColor: "#FFBF00",
    borderRadius: 50,
    marginHorizontal: 8,
  },
  locationText: {
    fontSize: 12,
    color: "#B7B7B7",
    letterSpacing: -0.3,
    // width: width * 0.12,
  },

  locationTextHorizontal: {
    width: width * 0.2,
  },
  priceContainer: {
    alignItems: "center",
    marginLeft: 20,
  },
  priceContainerHorizontal: {
    marginRight: 10,
  },
  expiredWraper: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FFBF00",
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  line: {
    backgroundColor: "#D9D9D9",
    opacity: 0.5,
    height: 45,
    width: 1,
  },
  lineHorizontal: {
    marginHorizontal: 10,
  },

  fromText: {
    fontSize: 16,
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },
  expiredText: {
    fontSize: 12,
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },
  price: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFBF00",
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
    fontSize: 10,
    padding: 5,
  },
});

export default EventCard;
