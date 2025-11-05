import React, { useEffect, useLayoutEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Images } from "@/theme/Images";
import EventHeader from "@/components/EventHeader";
import Button from "@/components/Button";
import { useNavigation } from "@react-navigation/native";
import { useCartQuery } from "@/api/cart/useCartQuery";
import FastImage from "react-native-fast-image";
import Config from "react-native-config";
import { navigate } from "@/utiles/navigationService";
import { useBottomSheetVisibility } from "@/components/BottomSheetVisibilityProvider";
import { useTranslation } from "react-i18next";
import { useEventFormQuery } from "@/api/eventForms/useEventFormQuery";
import FormEventModal from "@/components/FormEventModal";
import { useDispatch, useSelector } from "react-redux";
import { setResEvent } from "@/redux/auth/reducer";

const TicketSummary = () => {
  const [promoCode, setPromoCode] = useState("");
  const [isModalVisible, setModalVisible] = useState(false);
  const { t } = useTranslation();
  const resEvent = useSelector((state) => state.login.resEvent);
  const { setCartsOrder } = useBottomSheetVisibility();
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const { ticketFormData, getEventFormTicket } = useEventFormQuery({
    id: resEvent?.tickets?.[0]?.ticket_id,
  });

  const { getCarts, allCartsData } = useCartQuery({});

  useLayoutEffect(() => {
    navigation.setOptions({
      tabBarStyle: { display: "none" },
    });
  }, [navigation]);

  useEffect(() => {
    getCarts();
    getEventFormTicket();
  }, []);

  useEffect(() => {
    if (allCartsData?.eventInfo) {
      setCartsOrder(allCartsData);
    }
  }, [allCartsData]);

  function getTotalQuantity(tickets: any[]): number {
    return tickets?.reduce((total, ticket) => {
      return total + (ticket?.quantity ?? 0);
    }, 0);
  }

  const handleModalClose = (data) => {
    if (data) {
      setModalVisible(false);
    } else {
      setModalVisible(false);
      navigate("Instruction");
    }
  };

  function getFormattedPriceQuantityString(tickets: any[]): string {
    return tickets
      ?.map((ticket) => {
        const quantity = ticket?.quantity ?? 1;

        let price: number | null = null;
        if (typeof ticket.price === "number") price = ticket.price;
        else if (typeof ticket.price === "string")
          price = parseFloat(ticket.price);
        else if (ticket.price?.$numberDecimal)
          price = parseFloat(ticket.price.$numberDecimal);

        if (price === null || isNaN(price)) return null;

        return `${allCartsData?.cart?.tickets?.[0]?.currency_code === "bdt" ? "৳" : "$"}${price}*${quantity}`;
      })
      .filter(Boolean)
      .join("+");
  }

  return (
    <SafeAreaView style={styles.container}>
      <EventHeader title={t("ticket.title")} />
      <ScrollView>
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>
            {t("ticket.sections.ticketType")}
          </Text>
          <View style={styles.rowBetween}>
            <View style={styles.ticketTypeCard}>
              <View style={styles.ticketImageContainer}>
                <FastImage
                  source={{
                    uri:
                      Config.ASSET_LINK +
                      allCartsData?.eventInfo?.event_image_url,
                  }}
                  style={styles.ticketImage}
                  resizeMode="cover"
                />
              </View>

              <View style={styles.ticketTypeInfo}>
                <Text style={styles.ticketTypeTitle}>
                  {t("ticket.ticketInfo.economy")}
                </Text>
                <Text numberOfLines={2} style={styles.ticketTypeDescription}>
                  {t("ticket.ticketInfo.economyDescription")}
                </Text>
                <Text>
                  <Text style={styles.totalLabelText}>
                    {t("ticket.ticketInfo.total")}
                  </Text>
                  <Text
                    style={styles.ticketTotal}
                  >{`${getTotalQuantity(allCartsData?.cart?.tickets)} ${t("ticket.ticketInfo.tickets")}`}</Text>
                </Text>
              </View>

              <View style={styles.ticketPriceContainer}>
                <Text
                  style={styles.ticketPrice}
                >{`${allCartsData?.cart?.total_amount}${allCartsData?.cart?.tickets?.[0]?.currency_code === "bdt" ? "৳" : "$"}`}</Text>
              </View>
            </View>
          </View>

          {/* Ticket Summary Section */}
          <Text style={styles.sectionTitle}>
            {t("ticket.sections.ticketSummary")}
          </Text>
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryTitle}>
                {t("ticket.ticketInfo.economy")}
              </Text>
              <Text style={styles.summaryTitle}>
                {`${allCartsData?.cart?.tickets?.[0]?.currency_code === "bdt" ? "৳" : "$"}${allCartsData?.cart?.total_amount}`}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                {`${getTotalQuantity(allCartsData?.cart?.tickets)} ${t("ticket.ticketInfo.tickets")} - ${t("ticket.ticketInfo.economy")}`}
              </Text>
              <Text
                style={styles.summaryValue}
              >{`${getFormattedPriceQuantityString(allCartsData?.cart?.tickets)}`}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                {t("ticket.summary.discount")}
              </Text>
              <Text style={styles.summaryValue}>
                -{" "}
                {allCartsData?.cart?.tickets?.[0]?.currency_code === "bdt"
                  ? "৳"
                  : "$"}
                0
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                {t("ticket.summary.promoCode")}
              </Text>
              <Text style={styles.summaryValue}>
                -{" "}
                {allCartsData?.cart?.tickets?.[0]?.currency_code === "bdt"
                  ? "৳"
                  : "$"}
                0
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>
                {t("ticket.summary.totalPayable")}
              </Text>
              <Text
                style={styles.totalValue}
              >{`${allCartsData?.cart?.tickets?.[0]?.currency_code === "bdt" ? "৳" : "$"}${allCartsData?.cart?.total_amount}`}</Text>
            </View>
          </View>

          {/* Promo Code Input */}
          <TextInput
            style={styles.promoCodeButton}
            placeholder={t("ticket.promoCode.placeholder")}
            placeholderTextColor="#FFFFFFB2"
            value={promoCode}
            onChangeText={setPromoCode}
          />
          <View style={{ marginBottom: 30 }}>
            <Button
              title={t("ticket.button.continue")}
              onPress={() => {
                dispatch(
                  setResEvent({
                    ...resEvent,
                    promo_code: promoCode,
                  })
                );

                if (ticketFormData?.form_structure?.length > 0) {
                  setModalVisible(true);
                } else {
                  navigate("Instruction");
                }
              }}
            />
          </View>
        </View>
      </ScrollView>
      <FormEventModal
        visible={isModalVisible}
        onClose={handleModalClose}
        rsvpFormData={ticketFormData}
        isTickeyForm={true}
        // control={control}
        // errors={errors}
        // handleSubmit={handleSubmit}
        // onSubmit={handlePasswordSubmit}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },

  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    marginVertical: 16,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ticketTypeCard: {
    flexDirection: "row",
    backgroundColor: "#222222",
    borderRadius: 12,
    // padding: 16,
    marginBottom: 16,
    // width: "87%",
  },
  ticketImageContainer: {
    width: 94,
    height: 112,
    borderRadius: 8,
    overflow: "hidden",
    // borderWidth: 2,
    // borderColor: "#FF5722",
  },
  ticketImage: {
    width: "100%",
    height: "100%",
  },
  ticketTypeInfo: {
    flex: 1,
    paddingHorizontal: 11,
    justifyContent: "center",
  },
  ticketTypeTitle: {
    fontSize: 18,
    fontWeight: 600,
    color: "white",
    marginBottom: 6,
  },
  ticketTypeDescription: {
    fontSize: 14,
    color: "#B7B7B7",
    marginBottom: 8,
    // width:"100%"
  },
  totalLabelText: {
    color: "#fff",
    fontSize: 14,
  },
  ticketTotal: {
    // marginRight:,
    fontSize: 14,
    color: "#FFBF00",
  },
  ticketPriceContainer: {
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  ticketPrice: {
    fontSize: 20,
    fontWeight: 700,
    color: "#FFBF00",
    marginBottom: 16,
    marginRight: 15,
    fontFamily: "Inter",
  },
  deleteButton: {
    // padding: ,
    marginTop: -15,
    marginLeft: 8,
    // width:"50%"
  },
  summaryContainer: {
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    marginBottom: 14,
  },
  summaryTitle: {
    fontWeight: 600,
    fontSize: 16,
    color: "white",
  },
  summaryLabel: {
    fontSize: 16,
    color: "#FFFFFF80",
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: "500",
    color: "#FFFFFF80",
  },
  divider: {
    height: 1,
    backgroundColor: "#C4C4C4",
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: 600,
    color: "white",
  },
  totalValue: {
    fontSize: 15,
    fontWeight: 600,
    color: "white",
  },
  promoCodeButton: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#FFBF00",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 24,
    color: "#FFFFFFB2",
    fontSize: 16,
  },
  promoCodeText: {
    color: "#FFFFFFB2",
    fontSize: 16,
  },
});

export default TicketSummary;
