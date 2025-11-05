import React from "react";
import { View, Text, Pressable } from "react-native";
import Svg, { Polygon, Line } from "react-native-svg";
import FastImage from "react-native-fast-image";
import MarkerView from "./MarkerView"; // adjust path as needed
import styles from "./styles"; // your styles file
import AppFastImage from "@/screens/AppFastImage";
import { useTranslation } from "react-i18next";

type Event = {
  id: string;
  title: string;
  event_image_url: string;
  location?: {
    latitude?: number;
    longitude?: number;
  };
};

type Props = {
  events: Event[];
  highlightedEventId?: { id: string };
  handleEventPress: (event: Event) => void;
};
const { t } = useTranslation()
const EventMarkers: React.FC<Props> = ({
  events,
  highlightedEventId,
  handleEventPress,
}) => {
  return (
    <>
      {events?.map((event) => {
        const hasValidLocation =
          event?.location?.latitude != null &&
          event?.location?.longitude != null;

        if (!hasValidLocation) return null;

        return (
          <MarkerView
            key={event.id}
            id={event.id}
            coordinate={[event.location.latitude, event.location.longitude]}
          >
            <View
              style={{
                height: 70,
                alignItems: "center",
                zIndex: -100,
              }}
            >
              <Pressable onPress={() => handleEventPress(event)}>
                <View
                  style={[
                    styles.calloutContainer,
                    highlightedEventId?.id === event?.id &&
                    styles.calloutContainerActiveBorder,
                  ]}
                >
                  <View style={styles.content}>
                    <AppFastImage
                      source={{
                        uri: Conf.ASSET_LINK + event?.event_image_url,
                      }}
                      style={styles.image}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    <View style={{ marginLeft: 8 }}>
                      <Text style={styles.markerTitle}>{event?.title}</Text>
                      <Text style={styles.markerprice}>{t("mapEvent.markers.ticket")}: $10</Text>
                    </View>
                  </View>
                  <View style={styles.tail}>
                    <Svg height="23" width="23" viewBox="0 0 100 100">
                      <Polygon
                        points="50,80 10,20 90,20"
                        fill={
                          highlightedEventId?.id === event?.id
                            ? "#8B6A00"
                            : "#1F1F1F"
                        }
                        stroke="none"
                      />
                      <Line
                        x1="10"
                        y1="20"
                        x2="50"
                        y2="80"
                        stroke={
                          highlightedEventId?.id === event?.id
                            ? "#FFC400"
                            : "#5C5C5C"
                        }
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                      <Line
                        x1="90"
                        y1="20"
                        x2="50"
                        y2="80"
                        stroke={
                          highlightedEventId?.id === event?.id
                            ? "#FFC400"
                            : "#5C5C5C"
                        }
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                    </Svg>
                  </View>
                </View>
              </Pressable>
            </View>
          </MarkerView>
        );
      })}
    </>
  );
};

export default EventMarkers;
