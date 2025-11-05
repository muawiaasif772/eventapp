import React, { useMemo, useRef } from "react";

import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Text,
  ScrollView,
  Platform,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEventsQuery } from "@/api/events/useEventsQuery";
import DataStatusIndicator from "@/components/DataStatusIndicator";
import EventCard from "@/components/EventCard";
import EventHeader from "@/components/EventHeader";
import { useTheme } from "@/theme";
import { combineResultsArrays } from "@/utiles/functions";

import Button from "@/components/Button";
import BottomSheet, {
  BottomSheetFlashList,
  BottomSheetFlatList,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { Images } from "@/theme/Images";
import { useBottomSheetVisibility } from "@/components/BottomSheetVisibilityProvider";
import AppFastImage from "../AppFastImage";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";

const Ticket = () => {
  const { layout, gutters } = useTheme();
  const { Search, Thumb } = Images;
  const flatListRef = useRef<FlatList>(null);
  const { setIsSheetOpen } = useBottomSheetVisibility();
  const { t } = useTranslation();
  const bottomSheetModalRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["40%", "70%"], []);

  const { pastEventsData, isLoadingPastEvents } = useEventsQuery({});

  const pastEvents = combineResultsArrays(pastEventsData?.pages || []);

  const friends = new Array(6).fill({
    id: Math.random().toString(),
    name: "Shadman",
    followers: "10k Followers",
    avatar: "https://yavuzceliker.github.io/sample-images/image-1.jpg", // replace with your avatar path
  });

  return (
    <SafeAreaView style={styles.container}>
      <EventHeader title={t("ticket.title")} />
      <ScrollView contentContainerStyle={[gutters.marginTop_10]}>
        <DataStatusIndicator
          isLoading={isLoadingPastEvents}
          data={pastEvents}
          renderContent={() => (
            <FlatList
              ref={flatListRef}
              data={pastEvents}
              horizontal={false}
              renderItem={({ item, index }) => (
                <View
                  style={[
                    gutters.paddingHorizontal_16,
                    gutters.marginBottom_10,
                  ]}
                >
                  <EventCard item={item} isHorizontal />
                </View>
              )}
              keyExtractor={(item) => item.id}
              style={[layout.flexGrow]}
              contentContainerStyle={[layout.flexGrow]}
            />
          )}
        />
      </ScrollView>
      <View style={[layout.itemsCenter, gutters.marginHorizontal_20]}>
        {/* <Button title={t("ticket.buttonText")} onPress={() => {}} /> */}
        <TouchableOpacity
          style={[gutters.marginVertical_24]}
          onPress={() => {
            // setIsSheetOpen(true);
            bottomSheetModalRef.current?.expand();
          }}
        >
          {/* <Text style={styles.ticketStyle}>{t("ticket.transferTicket")}</Text> */}
        </TouchableOpacity>
      </View>

      <BottomSheet
        ref={bottomSheetModalRef}
        index={-1}
        snapPoints={snapPoints}
        enableContentPanningGesture={true}
        enableHandlePanningGesture={true}
        enablePanDownToClose={true}
        backgroundStyle={{ backgroundColor: "#1c1c1e" }}
        handleIndicatorStyle={styles.indicatorStyle}
        onClose={() => {
          // setIsSheetOpen(false);
        }}
      >
        <BottomSheetScrollView
          keyboardShouldPersistTaps="handled"
          scrollEnabled={true}
          contentContainerStyle={[styles.bottomContainer]}
        >
          <Text style={styles.labelDate}>
            {t("ticket.transferticketToFriends")}
          </Text>
          <View style={styles.loactionWraper}>
            <Search width={19} height={19} style={styles.inputIcon} />
            <TextInput
              placeholder={t("ticket.placeholderCity")}
              placeholderTextColor="#888"
              style={styles.input}
              // value={location}
              // onChangeText={setLocation}
            />
          </View>
          <BottomSheetFlatList
            data={friends}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.friendContainer}>
                <FastImage
                  source={{ uri: item.avatar }}
                  style={styles.friendAvatar}
                />
                <View style={styles.friendInfo}>
                  <Text style={styles.friendName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.friendFollowers}>{item.followers}</Text>
                </View>
                <TouchableOpacity style={styles.sendButton}>
                  <Text style={styles.sendButtonText}>
                    {t("resetPasswordButton")}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </BottomSheetScrollView>
      </BottomSheet>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111",
  },
  ticketStyle: {
    color: "#B7B7B7",
    fontSize: 22,
  },
  indicatorStyle: {
    backgroundColor: "#676869",
    width: 60,
    marginTop: 5,
    marginBottom: 5,
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
  },
  contentContainer: {
    padding: 20,
  },
  inputIcon: {
    marginRight: 0,
    color: "#B6B6B6",
  },
  labelDate: {
    color: "#FFFFFF",
    marginBottom: 20,
    fontWeight: "bold",
    fontSize: 18,
    textAlign: "center",
    marginTop: 5,
  },
  label: {
    color: "#FFFFFF",
    marginBottom: 14,
    fontWeight: "bold",
    fontSize: 18,
    marginTop: 25,
  },
  loactionWraper: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    backgroundColor: "#2C2C2E",
    borderRadius: 10,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    color: "white",
    padding: 10,
    borderRadius: 10,
  },
  friendContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  friendAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  friendInfo: {
    flex: 1,
    marginLeft: 10,
  },
  friendName: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.3,
  },
  friendFollowers: {
    color: "#B7B7B7",
    fontSize: 14,
    marginTop: 2,
    fontWeight: "400",
  },
  sendButton: {
    borderWidth: 1,
    borderColor: "#FFBF00",
    borderRadius: 6,
    paddingHorizontal: 29,
    paddingVertical: 7,
  },
  sendButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: -0.3,
  },
});

export default Ticket;
