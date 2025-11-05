import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { getFontFamily } from "@/utiles/functions";
import FastImage from "react-native-fast-image";
import { Images } from "@/theme/Images";
import Config from "react-native-config";
import moment from "moment";
import Share from "react-native-share";
import { BASE_URL } from "@/config/apiConfig";
import Clipboard from "@react-native-clipboard/clipboard";
import layout from "@/theme/layout";

const ShareEventBottomSheetContent = ({ event }: { event: any }) => {
  const {
    DumyImage,
    Instagram,
    Comment,
    Twitter,
    Whatsapp,
    Copy,
    Location,
    Calender,
  } = Images;

  const shareUrl = `${BASE_URL + "/metatag/" + `${event?._id}`}`;
  const shareTitle = event?.title || "Designers Meetup";
  const shareMessage = `${shareTitle}\n`;
  const imgUrl = Config.ASSET_LINK + event?.event_image_url;
  const [selectIcon, setSelectIcon] = useState("");

  const handleCopyLink = () => {
    Clipboard.setString(shareUrl);
    Alert.alert("Copied!", "Event link has been copied to clipboard.");
  };

  const handleSystemShare = async () => {
    try {
      // await RNShare.share({
      //   message: shareMessage,
      //   title: shareTitle,
      // });
    } catch (error) {}
  };

  const handleShare = async (
    platform: "whatsapp" | "messenger" | "twitter" | "instagram" | "more"
  ) => {
    const shareOptions = {
      message: shareMessage,
      url: shareUrl,
    };

    try {
      switch (platform) {
        case "whatsapp":
          setSelectIcon("whatsapp");
          await Share.shareSingle({
            ...shareOptions,
            social: Share.Social.WHATSAPP,
          });
          break;

        case "messenger":
          setSelectIcon("messenger");

          await Share.shareSingle({
            ...shareOptions,
            social: Share.Social.MESSENGER,
          });
          break;

        case "twitter":
          setSelectIcon("twitter");

          await Share.shareSingle({
            ...shareOptions,
            social: Share.Social.TWITTER,
          });
          break;

        case "instagram":
          setSelectIcon("instagram");
          await Share.shareSingle({
            social: Share.Social.INSTAGRAM,
            url: imgUrl,
            type: "image/jpeg",
          });
          break;

        case "more":
          setSelectIcon("more");

          await Share.open(shareOptions);
          break;

        default:
          Alert.alert("Unknown platform");
      }
    } catch (error: any) {
      if (error.message === "User did not share") {
      } else {
        Alert.alert("Share Failed", "Something went wrong while sharing.");
      }
    }
  };
  
  return (
    <BottomSheetScrollView contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Share this event</Text>

      <View style={styles.eventInfoContainer}>
        <FastImage
          source={
            event?.event_image_url
              ? { uri: Config.ASSET_LINK + event?.event_image_url }
              : DumyImage
          }
          style={styles.eventImagePlaceholder}
        />
        <View style={styles.eventDetails}>
          <Text style={styles.eventName} numberOfLines={2}>
            {event?.title || "Designers Meetup"}
          </Text>
          <View style={[styles.flexRow, layout.itemsCenter]}>
            <Calender height={13} width={13} />
            <Text style={styles.eventDate}>
              {` ${moment(event?.event_start_date_time).format("DD")} - ${moment(event?.event_end_date_time).format("DD")} ${moment(event?.event_end_date_time).format("MMMM")} `}
            </Text>
            <Location height={13} width={13} />
            <Text
              numberOfLines={1}
              style={[styles.eventLocation, layout.flex_1]}
            >
              {" " + event?.address || ""}
            </Text>
          </View>
        </View>
        {/* <View style={styles.priceTag}>
          <Text style={styles.priceText}>${event?.price}</Text>
        </View> */}
      </View>

      <View style={styles.shareOptionsContainer}>
        <TouchableOpacity
          style={styles.shareOption}
          onPress={() => handleShare("messenger")}
        >
          <View
            style={[
              styles.iconContainer,
              styles.messengerIcon,
              selectIcon === "messenger" && styles.selectedIcon,
            ]}
          >
            <Comment height={24} width={24}/>
          </View>
          <Text style={styles.shareOptionText}>Chat</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.shareOption}
          onPress={() => handleShare("whatsapp")}
        >
          <View
            style={[
              styles.iconContainer,
              styles.whatsappIcon,
              selectIcon === "whatsapp" && styles.selectedIcon,
            ]}
          >
            <Whatsapp height={24} width={24}/>
          </View>
          <Text style={styles.shareOptionText}>WhatsApp</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.shareOption}
          onPress={() => handleShare("twitter")}
        >
          <View
            style={[
              styles.iconContainer,
              styles.twitterIcon,
              selectIcon === "twitter" && styles.selectedIcon,
            ]}
          >
            <Twitter height={24} width={24 }/>
          </View>
          <Text style={styles.shareOptionText}>Twitter</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.shareOption}
          onPress={() => handleShare("instagram")}
        >
          <View
            style={[
              styles.iconContainer,
              styles.instagramIcon,
              selectIcon === "instagram" && styles.selectedIcon,
            ]}
          >
            <Instagram  width={24} height={24}/>
          </View>
          <Text style={styles.shareOptionText}>Instagram</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.shareOption}
          onPress={() => handleShare("more")}
        >
          <View
            style={[
              styles.iconContainer,
              styles.moreIcon,
              selectIcon === "more" && styles.emailIcon,
            ]}
          >
            <Images.Share height={21} width={21} />
          </View>
          <Text style={styles.shareOptionText}>More</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.linkContainer}>
        <Text style={styles.orShareText}>Or share with link</Text>
        <View style={styles.linkInputContainer}>
          <Text style={styles.linkText}>{shareUrl}</Text>
          <TouchableOpacity
            style={styles.copyIconContainer}
            onPress={handleCopyLink}
          >
            <Copy />
          </TouchableOpacity>
        </View>
      </View>
    </BottomSheetScrollView>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    padding: 16,
    backgroundColor: "#1F1F1F",
  },
  title: {
    fontSize: 18,
    textAlign: "center",
    color: "#FFFFFF",
    fontFamily: getFontFamily("semiBold"),
    marginBottom: 16,
  },
  eventInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3D3D3D",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  eventImagePlaceholder: {
    width: 60,
    height: 60,
    backgroundColor: "#4A4A4D",
    borderRadius: 8,
    marginRight: 12,
  },
  eventDetails: {
    flex: 1,
  },
  eventName: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 4,
  },
  eventLocation: {
    color: "#BDBDBD",
    fontSize: 14,
    flexShrink: 1,
  },
  flexRow: {
    flexDirection: "row",
  },
  eventDate: {
    color: "#BDBDBD",
    fontSize: 14,
  },
  priceTag: {
    backgroundColor: "#FF9F0A",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  priceText: {
    color: "white",
    fontWeight: "bold",
  },
  shareOptionsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 24,
    flexWrap: "wrap",
  },
  shareOption: {
    alignItems: "center",
    marginHorizontal: 2,
    marginVertical: 4,
  },
  iconContainer: {
    borderRadius: 100,
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  emailIcon: {
    backgroundColor: "#FFBF0014",
  },
   // Individual platform colors
  whatsappIcon: {
    backgroundColor: "#25D366", // WhatsApp green
  },
  messengerIcon: {
    backgroundColor: "#006AFF", // Messenger blue
  },
  twitterIcon: {
    backgroundColor: "#1DA1F2", // Twitter blue
  },
  instagramIcon: {
    backgroundColor: "white",
    borderRadius: 50, // Instagram red
  },

  moreIcon: {
    backgroundColor: "#8E8E93", // iOS system gray
  },
  shareOptionText: {
    color: "white",
    fontSize: 12,
  },
  linkContainer: {
    marginBottom: 16,
  },
  orShareText: {
    color: "#BDBDBD",
    marginBottom: 8,
  },
  linkInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2C2C2E",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  linkText: {
    flex: 1,
    color: "white",
    fontSize: 14,
  },
  copyIconContainer: {
    padding: 8,
  },
});

export default ShareEventBottomSheetContent;