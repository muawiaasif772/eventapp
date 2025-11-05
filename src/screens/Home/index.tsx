import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ScrollView,
  Dimensions,
  RefreshControl,
  Pressable,
} from "react-native";
import { Images } from "@/theme/Images";
import { useTheme } from "@/theme";
import AppSafeAreaView from "@/components/SafeAreaView";
import { useSelector } from "react-redux";
import FeaturedEventCard from "@/components/FeaturedEventCard";
import TextHeader from "@/components/TextHeader";
import EventCard from "@/components/EventCard";
import { useEventsQuery } from "@/api/events/useEventsQuery";
import { useTranslation } from "react-i18next";

import { combineResultsArrays, isHttpUri } from "@/utiles/functions";
import FilterBottomSheet, {
  FilterBottomSheetRef,
} from "@/components/FilterBottomSheet";
import DataStatusIndicator from "@/components/DataStatusIndicator";
import { navigate } from "@/utiles/navigationService";
import AppFastImage from "../AppFastImage";
import Config from "react-native-config";
import debounce from "lodash/debounce";

const { height, width } = Dimensions.get("window");

const Home = () => {
  const {
    Notification,
    CurrentLocation,
    Search,
    Filterbtn,
    FilterLocation,
    UserAvatar,
  } = Images;
  const { gutters, layout } = useTheme();
  const { t } = useTranslation();

  const flatListRef = useRef<FlatList>(null);
  const flatListRef2 = useRef<FlatList>(null);
  const flatListRef3 = useRef<FlatList>(null);

  const userData = useSelector((state: any) => state.login.userDetail);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState<any>();
  const [searchQuery, setSearchQuery] = useState("");

  const {
    getEvents,
    isLoadingEventApi,
    eventData,
    allFeaturedEventsData,
    getFeaturedEvents,
    getEventCities,
    isLoadingEventCitiesApi,
    eventCitiesData,
  } = useEventsQuery({
    city_id: filters?.location?._id || "",
    min_price: filters?.minPrice || "",
    max_price: filters?.maxPrice || "",
    time_frame_start: filters?.time_frame_start || "",
    time_frame_end: filters?.time_frame_end || "",
    // type: "",
    search: searchQuery,
  });

  useEffect(() => {
    getEvents();
    // getFeaturedEvents();
    // getUpcomingEvents();
    // getOngoingEvents();
    getEventCities();
  }, []);

  // const featuredEventsData = combineResultsArrays(
  //   allFeaturedEventsData?.pages || []
  // );

  // const ongoingEvents = combineResultsArrays(ongoingEventsData?.pages || []);

  // const upcomingEvents = combineResultsArrays(upcomingEventsData?.pages || []);

  const filterRef = useRef<FilterBottomSheetRef>(null);
  const handleFiltersApply = (filters: any) => {
    setFilters(filters);
    setTimeout(() => {
      getEvents();
      // getUpcomingEvents();
      // getOngoingEvents();
    }, 200);
  };

  const debouncedSearch = useCallback(
    debounce((text: string) => {
      getEvents();
      // getUpcomingEvents();
      // getOngoingEvents();
    }, 500),
    []
  );

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    debouncedSearch(text);
  };

  const openFilterSheet = () => {
    filterRef.current?.open();
  };

  const closeFilterSheet = () => {
    filterRef.current?.close();
  };

  const resetFilters = () => {
    filterRef.current?.resetFilters();
  };

  const onRefresh = useCallback(() => {
    setFilters("");
    setRefreshing(true);
    getEvents();
    // getUpcomingEvents();
    // getOngoingEvents();
    scrollToStart();
    setRefreshing(false);
  }, []);

  const scrollToStart = () => {
    if (flatListRef.current) {
      flatListRef?.current?.scrollToIndex({
        animated: true,
        index: 0,
        viewPosition: 0,
      });
      flatListRef2?.current?.scrollToIndex({
        animated: true,
        index: 0,
        viewPosition: 0,
      });
      flatListRef3?.current?.scrollToIndex({
        animated: true,
        index: 0,
        viewPosition: 0,
      });
    }
  };

  return (
    <AppSafeAreaView>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => navigate("Profile")}>
            <View style={[layout.row, layout.itemsCenter]}>
              <AppFastImage
                source={
                  userData?.profile_image
                    ? {
                        uri: isHttpUri(userData?.profile_image)
                          ? userData?.profile_image
                          : `${Config.ASSET_LINK}${userData?.profile_image}`,
                      }
                    : UserAvatar
                }
                style={styles.profilePic}
              />
              <View style={[gutters.marginLeft_8]}>
                <Pressable onPress={() => navigate("Profile")}>
                  <Text numberOfLines={1} style={styles.userName}>
                    {`${userData?.first_name} ${userData?.last_name}`}
                  </Text>
                </Pressable>
                <View style={[layout.itemsCenter, layout.row]}>
                  {userData.address && (
                    <>
                      <CurrentLocation />
                      <Text numberOfLines={1} style={styles.userLocation}>
                        {userData.address}
                      </Text>
                    </>
                  )}
                </View>
              </View>
            </View>
          </Pressable>

          <TouchableOpacity onPress={() => navigate("Notifications")}>
            <Notification />
          </TouchableOpacity>
        </View>

        <View
          style={[
            layout.row,
            layout.itemsCenter,
            layout.justifyBetween,
            styles.filterStyle,
          ]}
        >
          <View style={styles.searchBar}>
            <Search />
            <TextInput
              placeholder={t("findEvents")}
              placeholderTextColor="#777"
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={handleSearchChange}
            />
          </View>

          <View style={[layout.row, layout.itemsCenter]}>
            <TouchableOpacity onPress={() => navigate("MapEvent")}>
              <FilterLocation />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={openFilterSheet}
              style={[gutters.marginLeft_10]}
            >
              <Filterbtn />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={[layout.flex_1]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <TextHeader
            title={t("home.featuredEvents")}
            onPress={() => navigate("Explore")}
            subHeader={eventData?.isFeatured?.length > 0 && t("home.seeAll")}
          />
          <View style={[gutters.marginTop_20]}>
            <DataStatusIndicator
              isLoading={isLoadingEventApi}
              data={eventData?.isFeatured || []}
              renderContent={() => (
                <FlatList
                  data={eventData?.isFeatured || []}
                  ref={flatListRef}
                  horizontal
                  renderItem={({ item, index }) => (
                    <View
                      style={[
                        index === 0
                          ? gutters.paddingLeft_16
                          : gutters.paddingLeft_20,
                      ]}
                    >
                      <FeaturedEventCard
                        item={item}
                        isHorizontal
                        isLoadingProtectedEvent
                      />
                    </View>
                  )}
                  keyExtractor={(item) => item.id}
                  style={[layout.flexGrow]}
                  contentContainerStyle={[layout.flexGrow, { gap: 15 }]}
                />
              )}
            />
          </View>
          <TextHeader
            title={t("home.ongoingEvents")}
            onPress={() => navigate("Explore", { type: 0 })}
            subHeader={eventData?.ongoingEvents?.length > 0 && t("home.seeAll")}
          />

          <View style={[gutters.marginTop_20]}>
            <DataStatusIndicator
              isLoading={isLoadingEventApi}
              data={eventData?.ongoingEvents}
              renderContent={() => (
                <FlatList
                  ref={flatListRef2}
                  data={eventData?.ongoingEvents || []}
                  horizontal
                  renderItem={({ item, index }) => (
                    <View style={[gutters.paddingLeft_16]}>
                      <EventCard item={item} />
                    </View>
                  )}
                  keyExtractor={(item) => item.id}
                  style={[layout.flexGrow]}
                  contentContainerStyle={[layout.flexGrow]}
                />
              )}
            />
          </View>

          <TextHeader
            title={t("home.upcomingEvents")}
            onPress={() => navigate("Explore", { type: 1 })}
            subHeader={
              eventData?.upcomingEvents?.length > 0 && t("home.seeAll")
            }
          />
          <View style={[gutters.marginTop_20, gutters.marginBottom_18]}>
            <DataStatusIndicator
              isLoading={isLoadingEventApi}
              data={eventData?.upcomingEvents}
              renderContent={() => (
                <FlatList
                  ref={flatListRef3}
                  data={eventData?.upcomingEvents || []}
                  horizontal
                  renderItem={({ item, index }) => (
                    <View style={[gutters.paddingLeft_16]}>
                      <EventCard item={item} />
                    </View>
                  )}
                  keyExtractor={(item) => item.id}
                  style={[layout.flexGrow]}
                  contentContainerStyle={[layout.flexGrow]}
                />
              )}
            />
          </View>
        </ScrollView>
      </View>

      <FilterBottomSheet
        ref={filterRef}
        onApply={handleFiltersApply}
        eventCitiesData={eventCitiesData}
      />
    </AppSafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 20,
    paddingRight: 16,
    paddingVertical: 30,
  },
  profilePic: { width: 50, height: 50, borderRadius: 25 },
  userName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: -0.3,
  },
  userLocation: {
    color: "#8A8A8A",
    fontSize: 13,
    marginLeft: 5,
    fontWeight: "500",
  },
  filterStyle: {
    marginHorizontal: 20,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#212121",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginRight: 6,
    height: 45,
    borderColor: "#676869",
    borderWidth: 1,
  },
  searchInput: {
    flex: 2,
    color: "#FFFFFF",
    fontSize: 16,
    height: "100%",
  },
  eventCard: {
    backgroundColor: "#222",
    padding: 15,
    borderRadius: 10,
    marginRight: 10,
    marginLeft: 15,
  },
  eventImage: {
    width: 200,
    height: 120,
    borderRadius: 10,
  },
  eventTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 5,
  },
  eventDetails: {
    color: "gray",
    fontSize: 14,
    marginTop: 5,
  },
  joinButton: {
    backgroundColor: "yellow",
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  joinText: {
    fontWeight: "bold",
  },
});

export default Home;
