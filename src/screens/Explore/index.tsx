import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  RefreshControl,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEventsQuery } from "@/api/events/useEventsQuery";
import DataStatusIndicator from "@/components/DataStatusIndicator";
import EventCard from "@/components/EventCard";
import EventHeader from "@/components/EventHeader";
import FeaturedEventCard from "@/components/FeaturedEventCard";
import FilterBottomSheet, {
  FilterBottomSheetRef,
} from "@/components/FilterBottomSheet";
import { useTheme } from "@/theme";
import { combineResultsArrays } from "@/utiles/functions";
import { Images } from "@/theme/Images";
import { navigate } from "@/utiles/navigationService";
import debounce from "lodash/debounce";
import { useTranslation } from "react-i18next";

const { width, height } = Dimensions.get("window");

const Explore = (props) => {
  const { t } = useTranslation();

  // Use translation keys for tabs
  const tabs = [t("ongoing"), t("upcoming"), t("pastEvents")];

  const {
    route: { params },
  } = props;
  const [activeTab, setActiveTab] = useState(0);
  const { layout, gutters } = useTheme();
  const flatListRef = useRef<FlatList>(null);
  const [refreshing, setRefreshing] = useState(false);
  const filterRef = useRef<FilterBottomSheetRef>(null);
  const [filters, setFilters] = useState<any>();
  const [searchQuery, setSearchQuery] = useState("");
  const { Search, FilterLocation, Filterbtn } = Images;

  const {
    getExploreEvents,
    isLoadingExploreEvents,
    exploreEventsData,

    getEventCities,
    isLoadingEventCitiesApi,
    eventCitiesData,
  } = useEventsQuery({
    city_id: filters?.location?._id || "",
    min_price: filters?.minPrice || "",
    max_price: filters?.maxPrice || "",
    time_frame_start: filters?.time_frame_start || "",
    time_frame_end: filters?.time_frame_end || "",
    search: searchQuery || "",
  });

  useEffect(() => {
    getExploreEvents();
  }, []);

  useEffect(() => {
    if (params?.type === 0 || params?.type) {
      setActiveTab(params?.type);
    }
  }, [params]);

  useEffect(() => {
    getEventCities();
  }, []);

  const debouncedSearch = useCallback(
    debounce((text: string) => {
      getExploreEvents();
    }, 500),
    [activeTab]
  );

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    debouncedSearch(text);
  };

  const onEndReached = (type: "upcomming" | "past" | "ongoing") => {
    // const eventConfig = {
    //   upcomming: {
    //     hasMore: hasUpcomingEvents,
    //     isLoading: loadingMoreUpcomingEvents,
    //     fetchNext: getNextUpcomingEvents,
    //   },
    //   past: {
    //     hasMore: hasPastEvents,
    //     isLoading: loadingMorePastEvents,
    //     fetchNext: getNextPastEvents,
    //   },
    //   ongoing: {
    //     hasMore: hasOngoingEvents,
    //     isLoading: loadingMoreOngoingEvents,
    //     fetchNext: getNextOngoingEvents,
    //   },
    // };
    // const config = eventConfig[type];
    // if (config && config.hasMore && !config.isLoading) {
    //   config.fetchNext();
    // }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getExploreEvents();
    getEventCities();
    setRefreshing(false);
  }, []);

  const openFilterSheet = () => {
    filterRef.current?.open();
  };

  const handleFiltersApply = (filters: any) => {
    setFilters(filters);
    setTimeout(() => {
      getExploreEvents();
    }, 200);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <EventHeader title={t("events")} />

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

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {tabs.map((tab, index) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabButton,
                activeTab === index && styles.activeTab,
              ]}
              onPress={() => setActiveTab(index)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === index && styles.activeTabText,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 0 || activeTab === 1 ? (
          <View
            style={
              isLoadingExploreEvents
                ? styles.loaderstyle
                : (activeTab === 0
                      ? exploreEventsData?.ongoingEvents
                      : exploreEventsData?.upcomingEvents
                    )?.length === 0
                  ? styles.loaderstyle
                  : null
            }
          >
            <DataStatusIndicator
              isLoading={isLoadingExploreEvents}
              data={
                activeTab === 0
                  ? exploreEventsData?.ongoingEvents
                  : exploreEventsData?.upcomingEvents
              }
              renderContent={() => (
                <FlatList
                  data={
                    activeTab === 0
                      ? exploreEventsData?.ongoingEvents
                      : exploreEventsData?.upcomingEvents || []
                  }
                  ref={flatListRef}
                  // onEndReached={() =>
                  //   onEndReached(activeTab ===0 0 ? "ongoing" : "upcomming")
                  // }
                  refreshControl={
                    <RefreshControl
                      refreshing={refreshing}
                      onRefresh={onRefresh}
                    />
                  }
                  horizontal={false}
                  renderItem={({ item, index }) => (
                    <View style={[layout.flex_1]}>
                      <FeaturedEventCard item={item} />
                    </View>
                  )}
                  keyExtractor={(item) => item.id}
                  style={[layout.flexGrow]}
                  // ListFooterComponent={() =>
                  //   (loadingMoreOngoingEvents || loadingMoreUpcomingEvents) && (
                  //     <View>
                  //       <ActivityIndicator size={"large"} />
                  //     </View>
                  //   )
                  // }
                  contentContainerStyle={[
                    layout.flexGrow,
                    styles.contentStyle,
                    { gap: 15 },
                  ]}
                />
              )}
            />
          </View>
        ) : (
          <View
            style={
              isLoadingExploreEvents
                ? styles.loaderstyle
                : exploreEventsData?.pastEvents.length === 0
                  ? styles.loaderstyle
                  : null
            }
          >
            <DataStatusIndicator
              isLoading={isLoadingExploreEvents}
              data={exploreEventsData?.pastEvents || []}
              renderContent={() => (
                <FlatList
                  ref={flatListRef}
                  data={exploreEventsData?.pastEvents || []}
                  horizontal={false}
                  // onEndReached={() => onEndReached("past")}
                  refreshControl={
                    <RefreshControl
                      refreshing={refreshing}
                      onRefresh={onRefresh}
                    />
                  }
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
                  // ListFooterComponent={() =>
                  //   loadingMorePastEvents && (
                  //     <View>
                  //       <ActivityIndicator size={"large"} />
                  //     </View>
                  //   )
                  // }
                  keyExtractor={(item) => item.id}
                  style={[layout.flexGrow]}
                  contentContainerStyle={[
                    layout.flexGrow,
                    { paddingBottom: height * 0.32 },
                  ]}
                />
              )}
            />
          </View>
        )}
      </View>
      <FilterBottomSheet
        ref={filterRef}
        onApply={handleFiltersApply}
        eventCitiesData={eventCitiesData}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111",
  },
  headerContainer: {
    paddingBottom: "30%",
  },
  contentStyle: {
    paddingBottom: "90%",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  headerIcons: {
    flexDirection: "row",
  },
  icon: {
    marginLeft: 15,
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#222",
    borderRadius: 12,
    marginHorizontal: 20,
    padding: 5,
    justifyContent: "space-between",
    marginBottom: 10,
    marginTop: 10,
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: "center",
  },
  loaderstyle: {
    height: height * 0.6,
  },

  activeTab: {
    backgroundColor: "#FFBF00",
  },
  tabText: {
    color: "#B7B7B7",
    fontSize: 14,
    fontWeight: "bold",
  },
  activeTabText: {
    color: "#000000",
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  iconBox: {
    backgroundColor: "transparent",
    marginBottom: 25,
  },
  title: {
    fontSize: 20,
    color: "#fff",
    fontWeight: "700",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    color: "#aaa",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 30,
  },
  exploreButton: {
    backgroundColor: "#FFC300",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
  },
  exploreButtonText: {
    color: "#000",
    fontWeight: "700",
    fontSize: 16,
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#111",
    paddingVertical: 10,
    borderTopColor: "#222",
    borderTopWidth: 1,
  },
  navItem: {
    alignItems: "center",
  },
  navItemActive: {
    alignItems: "center",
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
  filterStyle: {
    marginHorizontal: 20,
    marginBottom: 20,
    marginTop: 15,
  },
  navText: {
    fontSize: 12,
    color: "#aaa",
    marginTop: 4,
  },
});

export default Explore;
