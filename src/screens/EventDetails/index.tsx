import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useEventsQuery } from "@/api/events/useEventsQuery";
import Button from "@/components/Button";

import { useTheme } from "@/theme";
import { Images } from "@/theme/Images";
import {
  goBack,
  navigate,
  navigateAndSimpleReset,
} from "@/utiles/navigationService";
import moment from "moment";
import Carousel from "react-native-reanimated-carousel";

import {
  View,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Linking,
  Pressable,
} from "react-native";
import Config from "react-native-config";
import BottomSheet from "@gorhom/bottom-sheet";
import FastImage from "react-native-fast-image";
import { useBottomSheetVisibility } from "@/components/BottomSheetVisibilityProvider";
import ShareEventBottomSheetContent from "@/components/ShareEventBottomSheetContent";
const { height, width } = Dimensions.get("window");
import mapStyle from "../../utiles/mapStyle.json";
import {
  MapView,
  Camera,
  PointAnnotation,
} from "@maplibre/maplibre-react-native";
import { useCartQuery } from "@/api/cart/useCartQuery";
import { getMinMaxPrice, htmlToPlainText } from "@/utiles/functions";
import { useTranslation } from "react-i18next";
import FormEventModal from "@/components/FormEventModal";
import { useEventFormQuery } from "@/api/eventForms/useEventFormQuery";

const EventDetails = (props: any) => {
  const {
    route: { params },
    navigation,
  } = props;

  // Add translation hook
  const { t } = useTranslation();

  const {
    LeftArrow,
    Share,
    DumyImage,
    Location,
    Calender,
    Clock,
    Phone,
    Chat,
  } = Images;
  const cameraRef = useRef(null);
  const mapRef = useRef(null);
  const [region] = useState({
    latitude: 10.73902,
    longitude: 106.704938,
    latitudeDelta: 0.009,
    longitudeDelta: 0.004,
  });
  const buttons = [
    { emoji: "😢", text: "Not Going" },
    { emoji: "😐", text: "Maybe" },
    { emoji: "😀", text: "Going" },
  ];

  const bottomSheetModalRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["50%", "75%"], []);

  const { gutters, layout } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showReadMore, setShowReadMore] = useState(false);
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [isModalVisible, setModalVisible] = useState(false);

  const handleSheetChange = useCallback((index: number) => {
    if (index === -1) {
      // setIsBottomSheetVisible(false);
    }
  }, []);

  const {
    getSingleEvent,
    postEventRsvp,
    isLoadingSingleEvent,
    singleEventData,
  } = useEventsQuery({
    id: params?.id,
  });

  const { getEventFormRsvp, isLoadingRsvpeventForm, rsvpFormData } =
    useEventFormQuery({
      id: params?.id,
    });

  const onSuccess = (data: any) => {
    navigate("TabNavigation", {
      screen: "Cart",
    });
  };
  const ITEM_WIDTH = width;
  const hasGallery =
    Array.isArray(singleEventData?.gallery) &&
    singleEventData?.gallery.length > 0;
  const handleRsvp = (index: number) => {
    setSelected(index);

    // Map button indices to API expected response_type values
    // const rsvpMapping = {
    //   0: "not_going", // 😢 Not Going
    //   1: "maybe",     // 😐 Maybe
    //   2: "going"      // 😀 Going
    // };

    // const payload = {
    //   event_id: String(params?.id), // Ensure it's a string as shown in your website response
    //   response_type: rsvpMapping[index], // Use response_type instead of rsv_type/rsvp_type
    //   rsvp_comment: null // Include this field as shown in your response structure
    // };

    // postEventRsvp(payload);
  };

  const { addToCart, isLoading } = useCartQuery({
    onSuccess,
  });

  function isEventUpcoming(eventStartDate: string): boolean {
    const now = new Date();
    const startDate = new Date(eventStartDate);

    return startDate.getTime() > now.getTime();
  }

  useEffect(() => {
    getSingleEvent();
  }, []);

  useEffect(() => {
    if (singleEventData?.is_rsvp) {
      getEventFormRsvp();
    }
  }, [singleEventData?.is_rsvp]);

  const handleBuyTicket = () => {
    if (singleEventData?.is_rsvp) {
      setModalVisible(true);
    } else {
      navigate("AddTicket", { id: params?.id });
    }
  };

  const handlePresentModalPress = useCallback(() => {
    // setIsBottomSheetVisible(true);
    bottomSheetModalRef.current?.expand();
  }, []);
  const handleCloseModal = useCallback(() => {
    bottomSheetModalRef.current?.close();
    // setIsBottomSheetVisible(false);
  }, []);

  const onTextLayout = (e: any) => {
    if (e.nativeEvent.lines.length > 3 && !showReadMore) {
      setShowReadMore(true);
    }
  };
  const phoneNumber = "";

  const handleMapPress = () => {
    navigate("MapEvent", { event: singleEventData });
  };
  const handleModalClose = () => {
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      {isLoadingSingleEvent ? (
        <View style={[layout.flex_1, layout.justifyCenter, { height: height }]}>
          <ActivityIndicator size={"large"} />
        </View>
      ) : (
        <>
          {hasGallery ? (
            <Carousel
              width={ITEM_WIDTH}
              height={height * 0.42}
              loop
              autoPlay
              data={singleEventData?.gallery}
              style={styles.backgroundImage}
              scrollAnimationDuration={1000}
              renderItem={({ item }) => (
                <FastImage
                  source={{
                    uri: Config.ASSET_LINK + item?.image_url,
                  }}
                  style={styles.backgroundImage}
                  resizeMode="cover"
                />
              )}
            />
          ) : (
            <FastImage
              source={
                singleEventData?.event_image_url
                  ? {
                      uri: Config.ASSET_LINK + singleEventData?.event_image_url,
                    }
                  : DumyImage
              }
              style={styles.backgroundImage}
              resizeMode="cover"
            />
          )}

          {/* Header */}
          <View style={styles.headerContainer}>
            <TouchableOpacity
              onPress={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigateAndSimpleReset("MainStackScreen", 0);
                }
              }}
              style={styles.backButton}
            >
              <View>
                <LeftArrow height={20} width={20} />
              </View>
            </TouchableOpacity>
            {!singleEventData?.is_password_protected && (
              <TouchableOpacity
                style={styles.backButton}
                onPress={handlePresentModalPress}
              >
                <Share height={20} width={20} fil={"white"} />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView style={styles.scrollContainer}>
            {/* Spacer to allow scrolling over image */}
            <View style={styles.imageSpacer} />

            <View style={styles.contentContainer}>
              <View style={[layout.row, layout.flex_1, layout.justifyBetween]}>
                <View style={[layout.flex_1]}>
                  <Text style={styles.eventTitle} numberOfLines={2}>
                    {singleEventData?.title}
                  </Text>
                  <View style={styles.eventDetails}>
                    <View style={styles.loactionTextRow}>
                      <Location />
                      <Text style={styles.location}>
                        {singleEventData?.address}
                      </Text>
                    </View>
                    <View style={styles.iconTextRow}>
                      <Calender />
                      <Text style={styles.date}>
                        {`${moment(singleEventData?.event_start_date_time).format("DD")} - ${moment(singleEventData?.event_end_date_time).format("DD")} ${moment(singleEventData?.event_end_date_time).format("MMMM")}`}
                      </Text>
                    </View>
                  </View>
                </View>

                {singleEventData?.tickets.length > 0 &&
                  isEventUpcoming(singleEventData?.event_end_date_time) && (
                    <Pressable onPress={handleBuyTicket}>
                      <View style={styles.priceContainer}>
                        <View>
                          <Text style={styles.from}>
                            {t("eventDetails.from")}
                          </Text>

                          <Text
                            style={styles.price}
                          >{`${getMinMaxPrice(singleEventData?.tickets)?.min || 0}${singleEventData?.iso_code === "BD" ? "৳" : "$"}`}</Text>
                        </View>
                        <View style={styles.lineVertical} />
                        <View>
                          <Text style={styles.from}>
                            {t("eventDetails.to")}
                          </Text>

                          <Text
                            style={styles.price}
                          >{`  ${getMinMaxPrice(singleEventData?.tickets)?.max || 0}${singleEventData?.iso_code === "BD" ? "৳" : "$"}`}</Text>
                        </View>
                      </View>
                    </Pressable>
                  )}
              </View>

              <View style={styles.peopleJoined}>
                <FastImage
                  source={DumyImage}
                  resizeMode="cover"
                  style={[styles.avatars]}
                />
                <FastImage
                  source={DumyImage}
                  resizeMode="cover"
                  style={[styles.avatars, { marginLeft: -15 }]}
                />
                <View style={[styles.participantCircle, { marginLeft: -15 }]}>
                  <Text style={styles.count}>2k+</Text>
                </View>

                <Text style={styles.peopleCount}>
                  1.7k+ {t("eventDetails.peopleJoined")}
                </Text>
                <View style={styles.dotStyle} />
                <View style={[layout.row]}>
                  <Clock />
                  <Text style={styles.time}>5:30 PM</Text>
                </View>
              </View>
              <View style={styles.line} />
              <Text style={styles.sectionTitle}>Description</Text>
              {/* <RenderHtml
                contentWidth={width}
                source={{ html: singleEventData?.description }}
                tagsStyles={tagsStyles}
              /> */}
              <Text
                style={styles.description}
                numberOfLines={isExpanded ? undefined : 3}
                onTextLayout={onTextLayout}
              >
                {htmlToPlainText(singleEventData?.description)}
              </Text>

              {showReadMore && (
                <TouchableOpacity
                  onPress={() => {
                    setIsExpanded(!isExpanded);
                  }}
                >
                  <Text style={styles.readMore}>
                    {isExpanded
                      ? t("eventDetails.readLess")
                      : t("eventDetails.readMore")}
                  </Text>
                </TouchableOpacity>
              )}
              {singleEventData?.is_rsvp && (
                <View style={styles.wrapper}>
                  {buttons.map((btn, index) => {
                    const isSelected = selected === index;
                    const isHovered = hovered === index;

                    return (
                      <View key={index} style={{ alignItems: "center" }}>
                        {/* {isSelected && <Text style={styles.label}>{btn.label}</Text>} */}

                        <Pressable
                          onPress={() => handleRsvp(index)}
                          onPressIn={() => setHovered(index)}
                          onPressOut={() => setHovered(null)}
                          style={({ pressed }) => [
                            styles.button,
                            isSelected
                              ? styles.selected
                              : pressed || isHovered
                                ? styles.hover
                                : styles.default,
                          ]}
                        >
                          <Text style={styles.emoji}>{btn.emoji}</Text>
                        </Pressable>
                        <Text
                          style={[
                            styles.textstyle,
                            isSelected ? styles.selectedtext : "",
                          ]}
                        >
                          {btn.text}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}

              <Text style={styles.sectionTitle}>
                {t("eventDetails.location")}
              </Text>
              <View style={styles.map}>
                <View style={{ flex: 1 }}>
                  <MapView
                    ref={mapRef}
                    style={{ flex: 1 }}
                    zoomEnabled
                    mapStyle={mapStyle}
                  >
                    <Camera
                      ref={cameraRef}
                      zoomLevel={15}
                      centerCoordinate={
                        singleEventData?.location?.longitude
                          ? [
                              singleEventData?.location?.longitude,
                              singleEventData?.location?.latitude,
                            ]
                          : [106.704938, 10.73902]
                      }
                    />
                    {singleEventData?.location?.longitude && (
                      <PointAnnotation
                        id="event-location"
                        coordinate={[
                          singleEventData.location.longitude,
                          singleEventData.location.latitude,
                        ]}
                      />
                    )}
                  </MapView>
                  {/* borderColor: "#666666" */}
                  <TouchableOpacity
                    onPress={handleMapPress}
                    style={styles.mapViewbtn}
                  >
                    <Text style={styles.mapviewText}>
                      {t("eventDetails.viewMap")}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.organizerContainer}>
                <FastImage source={DumyImage} style={styles.organizerImage} />
                <View
                  style={[
                    layout.row,
                    layout.justifyBetween,
                    layout.flex_1,
                    layout.itemsCenter,
                  ]}
                >
                  <View style={styles.infoContainer}>
                    <Text style={styles.organizerName} numberOfLines={2}>
                      {singleEventData?.updated_by?.first_name}
                    </Text>
                    <Text style={styles.organizerRole}>
                      {t("eventDetails.eventOrganizer")}
                    </Text>
                  </View>
                  <View
                    style={[
                      layout.row,
                      layout.itemsCenter,
                      {
                        gap: 10,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() =>
                        Linking.openURL(`https://wa.me/${phoneNumber}`)
                      }
                    >
                      <Phone />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        Linking.openURL(`https://wa.me/${phoneNumber}`)
                      }
                    >
                      <Chat />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
              {singleEventData?.is_rsvp &&
              isEventUpcoming(singleEventData?.event_end_date_time) ? (
                <View style={[gutters.marginTop_20, gutters.paddingBottom_10]}>
                  <Button
                    title={"Reserve a spot"}
                    onPress={handleBuyTicket}
                    loading={isLoading}
                  />
                </View>
              ) : (
                singleEventData?.tickets?.length > 0 &&
                isEventUpcoming(singleEventData?.event_end_date_time) && (
                  <View
                    style={[gutters.marginTop_20, gutters.paddingBottom_10]}
                  >
                    <Button
                      title={t("eventDetails.buyTicket")}
                      onPress={handleBuyTicket}
                      loading={isLoading}
                    />
                  </View>
                )
              )}
            </View>
          </ScrollView>
        </>
      )}
      <BottomSheet
        ref={bottomSheetModalRef}
        index={-1}
        snapPoints={snapPoints}
        enableContentPanningGesture={true}
        enableHandlePanningGesture={true}
        enablePanDownToClose={true}
        backgroundStyle={{ backgroundColor: "#1F1F1F" }}
        onChange={handleSheetChange}
        handleIndicatorStyle={styles.indicatorStyle}
      >
        <ShareEventBottomSheetContent event={singleEventData} />
      </BottomSheet>

      <FormEventModal
        visible={isModalVisible}
        onClose={handleModalClose}
        rsvpFormData={rsvpFormData}
        // control={control}
        // errors={errors}
        // handleSubmit={handleSubmit}
        // onSubmit={handlePasswordSubmit}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  backgroundImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    width: "100%",
    height: height * 0.42,
    resizeMode: "cover",
  },
  scrollContainer: {
    flex: 1,
  },
  imageSpacer: {
    height: height * 0.42 - 20,
  },
  headerContainer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    position: "absolute",
    marginTop: 35,
    zIndex: 10,
  },
  backButton: {
    backgroundColor: "#b3b3b3",
    // backgroundColor: "rgba(255,255,25,0.7)",
    padding: 8,
    borderRadius: 8,
    justifyContent: "center",
  },
  shareButton: {
    padding: 8,
    borderRadius: 8,
  },
  banner: {
    width: "100%",
    height: height * 0.42,
    // height: 300,
    resizeMode: "cover",
  },
  contentContainer: {
    padding: 20,
    backgroundColor: "#111",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
  },
  eventTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "white",
    letterSpacing: -0.3,
    // textTransform: "capitalize",
  },
  eventDetails: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  loactionTextRow: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
    flexWrap: "nowrap",
    marginRight: 10,

    // width: "52%",
  },
  iconTextRow: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
    flexWrap: "nowrap",
    // width: "52%",
  },
  location: {
    color: "#B7B7B7",
    fontSize: 13,
    marginLeft: 2,
  },
  date: {
    color: "#B7B7B7",
    fontSize: 13,
    marginLeft: 5,
  },
  peopleJoined: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 8,
    flex: 1,
  },

  wrapper: {
    flex: 1,
    flexDirection: "row",
    // justifyContent: "space-evenly",
    alignItems: "center",
    justifyContent: "center",
    gap: 25,
    marginTop: 20,
  },
  button: {
    width: 45,
    height: 45,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#FFD54F",
    borderWidth: 1,
  },
  default: {
    backgroundColor: "#444",
  },
  hover: {
    backgroundColor: "#FFD54F",
  },
  selected: {
    backgroundColor: "#FFC107",
  },
  selectedtext: {
    color: "#FFC107",
  },
  emoji: {
    fontSize: 15,
    color: "#fff",
  },
  textstyle: {
    marginTop: 6,
    color: "#fff",
  },
  label: {
    marginBottom: 8,
    fontSize: 14,
    color: "#fff",
    textAlign: "center",
  },
  indicatorStyle: {
    backgroundColor: "#676869",
    width: 60,
    marginTop: 5,
    marginBottom: 5,
  },
  avatars: {
    width: 29.74,
    height: 29.74,
    borderRadius: 20,
  },
  participantCircle: {
    width: 29.74,
    height: 29.74,
    borderRadius: 20,
    backgroundColor: "#ffbf00",
    justifyContent: "center",
    alignItems: "center",
  },
  count: {
    letterSpacing: 0.3,
    fontWeight: "700",
    fontSize: 11,
    color: "#000000",
  },
  peopleCount: {
    color: "#B7B7B7",
    marginLeft: 8,
    fontSize: 14.5,
    letterSpacing: -0.31,
  },
  dotStyle: {
    height: 5,
    width: 5,
    backgroundColor: "#D9D9D9",
    borderRadius: 50,
    marginHorizontal: 15,
    marginTop: 10,
  },
  time: {
    color: "#B7B7B7",
    fontSize: 13,
    marginLeft: 5,
    flex: 1,
  },
  priceContainer: {
    borderColor: "#FFBF00",
    borderWidth: 1,
    borderRadius: 8,
    marginVertical: 5,
    paddingHorizontal: 10,
    justifyContent: "center",
    alignItems: "center",
    height: 60,
    flexDirection: "row",

    marginLeft: 8,
    // minWidth: 90,
  },
  from: {
    fontWeight: "bold",
    fontSize: 14,
    letterSpacing: -0.3,
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 3,
  },
  price: {
    fontWeight: "bold",
    fontSize: 14,
    letterSpacing: -0.3,
    color: "#FFBF00",
  },
  lineVertical: {
    height: 20,
    width: 1,
    backgroundColor: "#B7B7B7",
    alignItems: "center",
    marginBottom: 20,
    marginHorizontal: 5,
  },
  line: {
    height: 1,
    backgroundColor: "#D9D9D9",
    opacity: 0.2,
    marginTop: 20,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: -0.3,
    marginBottom: 10,
    marginTop: 20,
  },
  description: {
    color: "#B7B7B7",
    fontSize: 14,
    letterSpacing: -0.3,
  },
  readMore: {
    fontSize: 14,
    letterSpacing: -0.3,
    color: "#FFBF00",
  },

  map: {
    width: "100%",
    height: 103,
    borderRadius: 20,
    marginVertical: 8,
    overflow: "hidden",
  },
  mapViewbtn: {
    position: "absolute",
    borderColor: "#FFBF00",
    borderWidth: 1,
    borderRadius: 20,
    backgroundColor: "rgba(255, 191, 0, 0.1)",
    top: 5,
    right: 10,
    paddingVertical: 3,
    paddingHorizontal: 5,
  },
  mapviewText: {
    color: "white",
    fontSize: 10,
    lineHeight: 13,
  },
  mapViewStyle: {
    height: 103,

    // marginVertical: 8,
    // ...StyleSheet.absoluteFillObject,
  },
  organizerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
  },
  organizerImage: {
    width: 73,
    height: 73,
    borderRadius: 50,
    marginRight: 12,
  },
  organizerName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: -0.3,
  },
  organizerRole: {
    fontSize: 12,
    color: "#B7B7B7",
    letterSpacing: -0.3,
  },
  infoContainer: {
    flex: 1,
    paddingRight: 10,
  },
});

export default EventDetails;
