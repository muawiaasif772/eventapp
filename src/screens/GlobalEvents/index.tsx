import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEventsQuery } from "@/api/events/useEventsQuery";
import DataStatusIndicator from "@/components/DataStatusIndicator";
import EventHeader from "@/components/EventHeader";
import FeaturedEventCard from "@/components/FeaturedEventCard";
import { useTheme } from "@/theme";
import { combineResultsArrays } from "@/utiles/functions";
import { useTranslation } from "react-i18next";

const { width } = Dimensions.get("window");

const GlobalEvents = () => {
  const { layout, gutters } = useTheme();
  const flatListRef = useRef<FlatList>(null);
  const { t } = useTranslation();
  const {
    getExploreEvents,
    isLoadingExploreEvents,
    exploreEventsData,
    getUpcomingEvents,

    upcomingEventsData,
    getNextUpcomingEvents,
    hasUpcomingEvents,
    loadingMoreUpcomingEvents,
  } = useEventsQuery({});
  useEffect(() => {
    getExploreEvents();
  }, []);

  // const upcomingEvents = combineResultsArrays(upcomingEventsData?.pages || []);

  const onEndReached = () => {
    // if (hasUpcomingEvents && !loadingMoreUpcomingEvents) {
    //   getNextUpcomingEvents();
    // }
  };

  return (
    <SafeAreaView style={styles.container}>
      <EventHeader title={t("events")} isMenue={false} />
      <View style={[gutters.paddingTop_12, layout.flex_1]}>
        <DataStatusIndicator
          isLoading={isLoadingExploreEvents}
          data={exploreEventsData?.upcomingEvents || []}
          renderContent={() => (
            <FlatList
              data={exploreEventsData?.upcomingEvents || []}
              ref={flatListRef}
              horizontal={false}
              renderItem={({ item, index }) => (
                <View style={[layout.flex]}>
                  <FeaturedEventCard item={item} />
                </View>
              )}
              // onEndReached={onEndReached}
              keyExtractor={(item) => item.id}
              style={[layout.flexGrow]}
              contentContainerStyle={[layout.flexGrow, styles.flatlistStyle]}
              // ListFooterComponent={() =>
              //   loadingMoreUpcomingEvents && (
              //     <View>
              //       <ActivityIndicator size={"large"} />
              //     </View>
              //   )
              // }
            />
          )}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111",
  },
  flatlistStyle: {
    paddingBottom: "30%",
    gap: 15,
  },
});

export default GlobalEvents;
