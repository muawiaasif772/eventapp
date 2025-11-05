import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  PermissionsAndroid,
  Platform,
  Alert,
  Image,
  Pressable,
  Dimensions,
  Keyboard,
} from "react-native";
import debounce from "lodash/debounce";
import Carousel from "react-native-reanimated-carousel";
import {
  MapView,
  Camera,
  PointAnnotation,
  MarkerView,
  Callout,
} from "@maplibre/maplibre-react-native";
import Geolocation from "react-native-geolocation-service";
import { useRoute } from "@react-navigation/native";

import { Images } from "@/theme/Images";
import { combineResultsArrays, getFontFamily } from "@/utiles/functions";
import FastImage from "react-native-fast-image";
import mapStyle from "../../utiles/mapStyle.json";
import AppFastImage from "../AppFastImage";
import moment from "moment";
import Svg, { Line, Polygon } from "react-native-svg";
import { goBack, navigate } from "@/utiles/navigationService";
import { useEventsQuery } from "@/api/events/useEventsQuery";
import Config from "react-native-config";
import { useTheme } from "@/theme";
import SearchrBottomSheet, {
  FilterBottomSheetRef,
} from "@/components/SearchrBottomSheet";
import LocationPermission from "@/components/LocationPermission";
import { turnOnLocation } from "@/utiles/userLocation";
import { useProtectedEvent } from "@/theme/hooks/useProtectedEvent";
import ProtectedEventModal from "@/components/ProtectedEventModal";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";

type EventType = {
  id: string;
  title: string;
  ticketPrice: string;
  coordinate: { latitude: number; longitude: number };
  banner: string;
  color: string;
  date: string;
  joined: number;
  location: string;
  coords: number[];
  userLocation: Boolean;
};

const { width } = Dimensions.get("window");

const MapEvent = () => {
  const { t } = useTranslation();
  const route = useRoute();
  const event = route.params;

  const { gutters } = useTheme();
  const cameraRef = useRef(null);
  const carouselRef = useRef(null);
  const [currentRegion, setCurrentRegion] = useState(null);
  const [currentVisible, setCurrentVisible] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [highlightedEventId, setHighlightedEventId] = useState(null);
  const filterRef = useRef<FilterBottomSheetRef>(null);
  const ITEM_WIDTH = 230;

  const {
    ExploreInactiveIcon,
    Pin,
    BackIcon,
    Location,
    Calender,
    Profile,
    UserLocation,
    DumyImage,
    Filterbtn,
  } = Images;

  const onSuccess = (data: any) => {
    return true;
  };

  const {
    getEventsByLocation,
    eventsByLocationData,
    getEventCities,
    eventCitiesData,
    getSearchEventsByLocation,
    getSearchEventsByLocationData,
  } = useEventsQuery({
    searchEvent: searchText,
  });

  // Combine events data with proper error handling
  const eventsLocationData = useMemo(() => {
    try {
      const combinedData = combineResultsArrays(
        eventsByLocationData?.pages || []
      );
      return Array.isArray(combinedData) ? combinedData : [];
    } catch (error) {
      console.error("Error combining events data:", error);
      return [];
    }
  }, [eventsByLocationData]);

  const scrollToIndex = useCallback((index: number) => {
    if (typeof index === "number" && index >= 0 && carouselRef.current) {
      try {
        carouselRef.current?.scrollTo({
          index,
          animated: true,
        });
      } catch (error) {
        console.error("Error scrolling to index:", error);
      }
    }
  }, []);

  useEffect(() => {
    getEventsByLocation();
    getEventCities();
  }, []);

  const openFilterSheet = useCallback(() => {
    filterRef.current?.open();
  }, []);

  // Memoized debounced search
  const debouncedSearch = useMemo(() => {
    return debounce((text: string) => {
      if (text.length === 0 || text.length > 2) {
        getSearchEventsByLocation(text);
      }
    }, 800);
  }, [getSearchEventsByLocation]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const handleChangeText = useCallback(
    (text: string) => {
      setSearchText(text);
      debouncedSearch(text);
    },
    [debouncedSearch]
  );

  // Memoized handleEventPress to prevent unnecessary re-renders
  const handleEventPress = useCallback(
    (eventItem) => {
      try {
        setHighlightedEventId(eventItem);

        const index = eventsLocationData?.findIndex(
          (item) => item?.id === eventItem?.id
        );

        if (index >= 0) {
          scrollToIndex(index);
        }

        if (eventItem?.location?.longitude && eventItem?.location?.latitude) {
          cameraRef?.current?.setCamera({
            centerCoordinate: [
              parseFloat(eventItem.location.longitude),
              parseFloat(eventItem.location.latitude),
            ],
            zoomLevel: 14,
            animationDuration: 1000,
          });
        }
      } catch (error) {
        console.error("Error handling event press:", error);
      }
    },
    [eventsLocationData, scrollToIndex]
  );

  useEffect(() => {
    if (event?.event?.location && eventsLocationData?.length) {
      if (!highlightedEventId) {
        setTimeout(() => {
          setHighlightedEventId(event?.event);
          const index = eventsLocationData?.findIndex(
            (item) => item?.id === event?.event?.id
          );

          if (index >= 0) {
            scrollToIndex(index);
          }

          if (event?.event?.location?.longitude) {
            cameraRef?.current?.setCamera({
              centerCoordinate: [
                parseFloat(event.event.location.longitude),
                parseFloat(event.event.location.latitude),
              ],
              zoomLevel: 14,
              animationDuration: 1000,
            });
          }
        }, 200);
      }
    } else {
      if (
        eventsLocationData?.length &&
        eventsLocationData?.[0]?.location?.longitude
      ) {
        if (!highlightedEventId) {
          setTimeout(() => {
            setHighlightedEventId(eventsLocationData?.[0]);
            if (eventsLocationData?.[0]?.location?.longitude) {
              cameraRef?.current?.setCamera({
                centerCoordinate: [
                  parseFloat(eventsLocationData[0].location.longitude),
                  parseFloat(eventsLocationData[0].location.latitude),
                ],
                zoomLevel: 14,
                animationDuration: 1000,
              });
            }
          }, 200);
        }
      }
    }
  }, [eventsLocationData, event, highlightedEventId, scrollToIndex]);

  const handleFiltersApply = useCallback((filters: any) => {
    if (filters?.locationDetails) {
      cameraRef?.current?.setCamera({
        centerCoordinate: [
          parseFloat(filters.locationDetails.longitude),
          parseFloat(filters.locationDetails.latitude),
        ],
        zoomLevel: 14,
        animationDuration: 1000,
      });
    }
  }, []);

  const getCurrentLocation = async () => {
    const hasPermission = await requestLocationPermission();

    if (!hasPermission) return;

    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setHighlightedEventId({ coords: [longitude, latitude] });
        setCurrentRegion({ coords: [longitude, latitude] });
      },
      (error) => {
        setCurrentVisible(true);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
        forceRequestLocation: true,
      }
    );
  };

  const requestLocationPermission = async () => {
    if (Platform.OS === "ios") {
      const status = await Geolocation.requestAuthorization("whenInUse");
      return status === "granted";
    }

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: t("mapEvent.locationPermission.title"),
          message: t("mapEvent.locationPermission.message"),
          buttonNeutral: t("mapEvent.locationPermission.buttonNeutral"),
          buttonNegative: t("cancel"),
          buttonPositive: t("buttonPositive"),
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  // Optimized EventMarker component
  const EventMarker = React.memo(({ event, highlighted, onPress }) => {
    // Safety checks
    if (
      !event?.location?.latitude ||
      !event?.location?.longitude ||
      !event?.id
    ) {
      return null;
    }

    const lat = parseFloat(event.location.latitude);
    const lng = parseFloat(event.location.longitude);

    // Validate coordinates
    if (
      isNaN(lat) ||
      isNaN(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return null;
    }

    const markerColor = highlighted ? "#8B6A00" : "#1F1F1F";
    const lineColor = highlighted ? "#FFC400" : "#5C5C5C";

    return (
      <MarkerView id={event.id} coordinate={[lng, lat]}>
        <View style={{ height: 70, alignItems: "center", zIndex: -100 }}>
          <Pressable onPress={() => onPress(event)}>
            <View
              style={[
                styles.calloutContainer,
                highlighted && styles.calloutContainerActiveBorder,
              ]}
            >
              <View style={styles.content}>
                <AppFastImage
                  source={{ uri: Config.ASSET_LINK + event?.event_image_url }}
                  style={styles.image}
                  resizeMode={FastImage.resizeMode.contain}
                />
                <View style={{ marginLeft: 8 }}>
                  <Text style={styles.markerTitle}>{event?.title}</Text>
                  <View style={styles.infoRow}>
                    <Calender height={15} width={15} />
                    <Text style={styles.detail}>
                      {`${moment(event?.event_start_date_time).format("DD")} - ${moment(event?.event_end_date_time).format("DD")} ${moment(event?.event_end_date_time).format("MMMM")}`}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={styles.tail}>
                <Svg height="23" width="23" viewBox="0 0 100 100">
                  <Polygon points="50,80 10,20 90,20" fill={markerColor} />
                  <Line
                    x1="10"
                    y1="20"
                    x2="50"
                    y2="80"
                    stroke={lineColor}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <Line
                    x1="90"
                    y1="20"
                    x2="50"
                    y2="80"
                    stroke={lineColor}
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
  });

  // Highly optimized marker rendering
  const renderEventMarkers = useMemo(() => {
    if (
      !eventsLocationData ||
      !Array.isArray(eventsLocationData) ||
      eventsLocationData.length === 0
    ) {
      return null;
    }

    try {
      const validEvents = eventsLocationData.filter((event) => {
        if (
          !event?.location?.latitude ||
          !event?.location?.longitude ||
          !event?.id
        ) {
          return false;
        }

        const lat = parseFloat(event.location.latitude);
        const lng = parseFloat(event.location.longitude);

        return (
          !isNaN(lat) &&
          !isNaN(lng) &&
          lat >= -90 &&
          lat <= 90 &&
          lng >= -180 &&
          lng <= 180
        );
      });

      if (validEvents.length === 0) {
        return null;
      }

      return validEvents.map((event) => (
        <EventMarker
          key={`marker-${event.id}`}
          event={event}
          highlighted={highlightedEventId?.id === event?.id}
          onPress={handleEventPress}
        />
      ));
    } catch (error) {
      return null;
    }
  }, [eventsLocationData, highlightedEventId?.id, handleEventPress]);

  const renderItem = useCallback(
    ({ item }) => {
      const {
        isModalVisible,
        handleModalClose,
        handleProtectedPress,
        control,
        errors,
        handleSubmit,
        handlePasswordSubmit,
      } = useProtectedEvent(item);

      return (
        <View
          style={[
            styles.card,
            highlightedEventId?.id === item?.id && styles.activeCard,
          ]}
        >
          <Pressable onPress={() => handleEventPress(item)}>
            <AppFastImage
              source={{ uri: Config.ASSET_LINK + item?.event_image_url }}
              style={styles.banner}
              resizeMode={FastImage.resizeMode.cover}
            />
            <Text numberOfLines={1} style={styles.title}>
              {item?.title}
            </Text>
            <View style={styles.rowStyle}>
              <View style={styles.infoRow}>
                <Calender />
                <Text style={styles.detail}>
                  {`${moment(item?.event_start_date_time).format("DD")} - ${moment(item?.event_end_date_time).format("DD")} ${moment(item?.event_end_date_time).format("MMMM")}`}
                </Text>
              </View>
              <View style={styles.locationInfoRow}>
                <Location />
                <Text numberOfLines={1} style={styles.locationDetail}>
                  {item?.address}
                </Text>
              </View>
            </View>
            <View style={styles.footer}>
              <View style={styles.joinedContainer}>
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
                <View style={[styles.participantCircle, { marginLeft: -10 }]}>
                  <Text style={styles.joinedText}>8+</Text>
                </View>
                <Text style={styles.peopleJoinedText}>
                  {t("mapEvent.peopleJoined")}
                </Text>
              </View>
              <TouchableOpacity
                onPress={handleProtectedPress}
                style={styles.joinButton}
              >
                <Text style={styles.joinButtonText}>
                  {t("mapEvent.joinNow")}
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
          {item?.is_password_protected && (
            <View style={styles.protectedContainer}>
              <Text style={styles.protectedText}>{t("passwordProtected")}</Text>
            </View>
          )}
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
    },
    [highlightedEventId?.id, handleEventPress, t]
  );

  const onSnapToItem = useCallback(
    (index) => {
      if (
        !eventsLocationData ||
        index < 0 ||
        index >= eventsLocationData.length
      ) {
        return;
      }

      const selectedEvent = eventsLocationData[index];
      if (selectedEvent && selectedEvent.id !== highlightedEventId?.id) {
        setHighlightedEventId(selectedEvent);

        if (
          selectedEvent?.location?.longitude &&
          selectedEvent?.location?.latitude
        ) {
          cameraRef?.current?.setCamera({
            centerCoordinate: [
              parseFloat(selectedEvent.location.longitude),
              parseFloat(selectedEvent.location.latitude),
            ],
            zoomLevel: 14,
            animationDuration: 1000,
          });
        }
      }
    },
    [eventsLocationData, highlightedEventId?.id]
  );

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
      <View style={styles.container}>
        <View style={styles.mapContainer}>
          <MapView style={{ flex: 1 }} zoomEnabled mapStyle={mapStyle}>
            <Camera
              ref={cameraRef}
              zoomLevel={15}
              centerCoordinate={
                highlightedEventId?.coords
                  ? highlightedEventId?.coords
                  : highlightedEventId?.location?.longitude
                    ? [
                        parseFloat(highlightedEventId.location.longitude) || 0,
                        parseFloat(highlightedEventId.location.latitude) || 0,
                      ]
                    : [-122.415, 37.774]
              }
            />
            {currentRegion && (
              <MarkerView
                coordinate={currentRegion?.coords}
                children={
                  <View style={styles.userMarker}>
                    <UserLocation width={30} height={30} />
                  </View>
                }
              />
            )}

            {renderEventMarkers}
          </MapView>
        </View>

        <View style={styles.flatListContainer}>
          <Carousel
            ref={carouselRef}
            loop={false}
            width={ITEM_WIDTH}
            height={300}
            data={eventsLocationData || []}
            scrollAnimationDuration={400}
            autoPlay={false}
            onSnapToItem={onSnapToItem}
            renderItem={renderItem}
            mode="parallax"
            modeConfig={{
              parallaxScrollingScale: 0.9,
              parallaxScrollingOffset: 25,
              parallaxAdjacentItemScale: 0.8,
            }}
            windowSize={250}
            style={{
              width: width,
              alignItems: "center",
              justifyContent: "center",
            }}
          />
        </View>
      </View>

      <SearchrBottomSheet
        ref={filterRef}
        onApply={handleFiltersApply}
        eventCitiesData={eventCitiesData}
      />

      <LocationPermission
        visible={currentVisible}
        onTurnOn={() => {
          setCurrentVisible(false);
          turnOnLocation();
        }}
        onClose={() => {
          setCurrentVisible(false);
        }}
      />
      <View style={styles.searchBar}>
        <View style={styles.searchBarWrapper}>
          <View style={styles.searchInputContainer}>
            <TouchableOpacity onPress={() => goBack()}>
              <BackIcon width={19} height={19} />
            </TouchableOpacity>
            <View style={styles.lineStyle} />
            <TextInput
              placeholder={t("findEvents")}
              style={styles.input}
              placeholderTextColor="#aaa"
              value={searchText}
              onChangeText={handleChangeText}
            />
            <ExploreInactiveIcon width={19} height={19} />
          </View>

          <TouchableOpacity
            onPress={openFilterSheet}
            style={[gutters.marginLeft_10]}
          >
            <Filterbtn />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={getCurrentLocation}
            style={styles.gpsButton}
          >
            <Pin />
          </TouchableOpacity>
        </View>
        {searchText?.length > 0 &&
          getSearchEventsByLocationData?.data?.length > 0 && (
            <View style={{ backgroundColor: "red" }}>
              <FlatList
                data={getSearchEventsByLocationData?.data}
                keyExtractor={(item, index) => index.toString()}
                style={styles.dropdown}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.item}
                    onPress={() => {
                      Keyboard.dismiss();
                      setSearchText("");
                      handleEventPress(item);
                    }}
                    // onPress={() => handleSelect(item)}
                  >
                    <AppFastImage
                      source={{
                        uri: Config.ASSET_LINK + item?.event_image_url,
                      }}
                      style={styles.image}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    <Text style={styles.itemText}>{item?.title}</Text>
                  </TouchableOpacity>
                )}
                keyboardShouldPersistTaps="handled"
              />
            </View>
          )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    backgroundColor: "#1e1e1e",
  },
  searchBar: {
    position: "absolute",
    top: 40,
    marginHorizontal: 20,
    marginTop: 20,
    // flexDirection: "row",
    // alignItems: "center",
  },
  searchBarWrapper: {
    flexDirection: "row",
    alignItems: "center",
    width: width - 40,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2c2c2e",
    borderRadius: 8,
    paddingHorizontal: 10,
    borderColor: "#67686980",
    borderWidth: 1,
  },
  input: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
    height: 48,
  },
  gpsButton: {
    marginLeft: 10,
    paddingHorizontal: 10,
    backgroundColor: "#FFBF00",
    borderRadius: 10,
    height: 45,
    alignItems: "center",
    justifyContent: "center",
  },
  gpsIcon: {
    width: 20,
    height: 20,
    tintColor: "#121212",
  },
  flatListContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  card: {
    backgroundColor: "#1c1c1e",
    borderRadius: 16,
    padding: 16,
    width: 230,
  },
  activeCard: {
    borderWidth: 1,
    borderColor: "#FFBF00",
  },
  banner: {
    width: "100%",
    height: 146,
    borderRadius: 8,
    marginBottom: 10,
    overflow: "hidden",
  },
  activeBanner: {
    height: 160,
  },
  title: {
    fontSize: 16,
    color: "#FFFFFF",
    fontWeight: "bold",
    letterSpacing: -0.3,
    lineHeight: 20,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  locationInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
    marginLeft: 5,
  },
  icon: {
    width: 16,
    height: 16,
    tintColor: "#aaa",
    marginRight: 8,
  },
  detail: {
    color: "#B7B7B7",
    fontSize: 12,
    paddingLeft: 5,
    fontWeight: "500",
  },
  locationDetail: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: -0.3,
    color: "#B7B7B7",
    marginLeft: 5,
    width: "47%",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
    marginLeft: 10,
  },
  joinedContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  participantCircle: {
    width: 22.12,
    height: 22.12,
    borderRadius: 100,
    backgroundColor: "#ffbf00",
    justifyContent: "center",
    alignItems: "center",
  },
  joinedText: {
    letterSpacing: 0.3,
    fontWeight: "700",
    fontSize: 11,
    color: "#000000",
  },
  peopleJoinedText: {
    color: "#B7B7B7",
    fontSize: 10,
    fontFamily: "500",
    paddingLeft: 5,
  },
  joinButton: {
    backgroundColor: "#FFBF00",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  joinButtonText: {
    color: "#000000",
    fontWeight: "bold",
    fontFamily: getFontFamily("bold"),
    fontSize: 12,
  },
  lineStyle: {
    backgroundColor: "#D9D9D9",
    width: 2,
    height: 19,
    marginLeft: 10,
    marginRight: 8,
  },
  userMarker: {
    height: 30,
    width: 40,
  },
  rowStyle: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  calloutContainer: {
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    padding: 8,
    borderColor: "#5C5C5C",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 4,
    alignItems: "center",
    position: "relative",
  },
  calloutContainerActiveBorder: {
    borderColor: "#FFBF00",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 10,
  },
  image: {
    width: 35,
    height: 35,
    borderRadius: 8,
  },
  markerTitle: {
    color: "white",
    fontWeight: "600",
    fontSize: 10,
  },
  markerprice: {
    color: "gold",
    fontWeight: "600",
    fontSize: 10,
    marginTop: 2,
  },
  tail: {
    position: "absolute",
    bottom: -18.5,
  },
  dropdown: {
    position: "absolute",
    top: 3,
    width: width - 100,
    backgroundColor: "#fff",
    borderRadius: 8,
    maxHeight: 200,
    borderColor: "#ddd",
    borderWidth: 1,
    zIndex: 3,
  },
  item: {
    padding: 12,
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  itemText: {
    fontSize: 16,
    lineHeight: 22,
    marginLeft: 10,
    textTransform: "capitalize",
    color: "131313",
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

export default MapEvent;
