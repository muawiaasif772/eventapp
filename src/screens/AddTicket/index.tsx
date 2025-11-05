import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Pressable,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCartQuery } from "@/api/cart/useCartQuery";
import { useEventsQuery } from "@/api/events/useEventsQuery";
import Button from "@/components/Button";
import EventHeader from "@/components/EventHeader";
import { useTheme } from "@/theme";
import { navigate } from "@/utiles/navigationService";
import { htmlToPlainText } from "@/utiles/functions";
import { showMessage } from "react-native-flash-message";
import { useTranslation } from "react-i18next";

type TicketType = {
  id: string;
  name: string;
  description: string;
  price: number;
  count: number;
};

const { height, width } = Dimensions.get("window");

const AddTicket = (props: any) => {
  const { t } = useTranslation();
  const {
    route: { params },
  } = props;

  const [selectTicket, setSelectTicket] = useState<string>("");
  const { getSingleEvent, isLoadingSingleEvent, singleEventData } =
    useEventsQuery({
      id: params?.id,
    });

  const [tickets, setTickets] = useState<TicketType[]>(
    singleEventData?.tickets?.map((ticket) => ({
      ...ticket,
      limit_purchase_qty: ticket.limit_purchase_qty || {
        min: 1,
        max: ticket.available_qty || ticket.qty || 10,
      },
    })) || []
  );

  useEffect(() => {
    getSingleEvent();
  }, []);

  const onSuccess = (data: any) => {
    navigate("TabNavigation", {
      screen: "Cart",
    });
  };
  const { addToCart, isLoading } = useCartQuery({
    onSuccess,
  });

  const { layout, gutters } = useTheme();

  const increment = (ticketId: string, title: string) => {
    setSelectTicket(ticketId);

    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket._id === ticketId) {
          const min = ticket?.limit_purchase_qty?.min || 1;
          const max =
            ticket?.limit_purchase_qty?.max ??
            ticket?.available_qty ??
            ticket?.qty ??
            10; // fallback to 10 if nothing defined

          if (min >= max) {
            showMessage({
              type: "info",
              message: t("ticket.maximumQuantity"),
              description: `${title} ticket maximum quantity is ${max}.`,
              floating: true,
            });
            return ticket;
          }

          return {
            ...ticket,
            limit_purchase_qty: {
              ...ticket.limit_purchase_qty,
              min: min + 1,
            },
          };
        }
        return ticket;
      })
    );
  };

  const decrement = (ticketId: string, title: string) => {
    setSelectTicket(ticketId);

    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket._id === ticketId) {
          const min = ticket?.limit_purchase_qty?.min || 1;
          const isPlatinum = title?.toLowerCase() === "platinum";
          const minLimit = isPlatinum ? 2 : 1;

          if (min <= minLimit) {
            showMessage({
              type: "info",
              message: t("ticket.minimumQuantity"),
              description: `${title} ticket minimum quantity is ${minLimit}.`,
              floating: true,
            });
            return ticket;
          }

          return {
            ...ticket,
            limit_purchase_qty: {
              ...ticket.limit_purchase_qty,
              min: min - 1,
            },
          };
        }
        return ticket;
      })
    );
  };

  const checkoutData = () => {
    const finddata = tickets?.find((ticket) => ticket?._id === selectTicket);

    if (finddata) {
      const payload = {
        ticket_id: finddata?._id,
        quantity: finddata?.limit_purchase_qty?.min || 1,
        currency_code: finddata?.currency_code || "bdt",
      };

      addToCart(payload);
    }
  };

  const isDecrementDisabled = (item: any): boolean => {
    const isPlatinum = item?.title?.toLowerCase() === "platinum";
    const currentCount = selectedTicketCounts[item?._id] || 0;
    return isPlatinum && currentCount <= 3;
  };

  return (
    <SafeAreaView style={styles.container}>
      <EventHeader title={t("ticket.title")} isSearch />
      <Text style={styles.subHeader}>{t("ticket.ticketType")}</Text>

      <FlatList
        data={tickets || []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          gutters.paddingBottom_10,
          gutters.paddingHorizontal_16,
        ]}
        renderItem={({ item }) => {
          return (
            <Pressable
              onPress={() => setSelectTicket(item?._id)}
              style={[
                styles.card,
                selectTicket === item?._id && styles.cardHighlighted,
              ]}
            >
              <View>
                <Text style={styles.ticketName}>{item?.title}</Text>
                <View style={[layout.row, layout.flex_1]}>
                  <View style={styles.ticketDesc}>
                    <Text style={styles.descStyle}>
                      {htmlToPlainText(item?.description)}
                    </Text>
                  </View>
                  <View style={[layout.justifyCenter, layout.itemsEnd]}>
                    <Text
                      style={[
                        styles.price,
                        selectTicket === item?._id && styles.highlightedPrice,
                      ]}
                    >
                      {(item?.currency_code === "bdt" ? "৳" : "$") +
                        item?.price}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.counter}>
                <TouchableOpacity
                  style={[
                    styles.counterButton,
                    selectTicket === item?._id && styles.highlightedBtn,
                  ]}
                  onPress={() => {
                    decrement(
                      item?._id,
                      item?.title,
                      item?.limit_purchase_qty?.min
                    );
                  }}
                >
                  <Text style={styles.counterBtnText}>-</Text>
                </TouchableOpacity>

                <Text style={styles.countText}>
                  {item?.limit_purchase_qty?.min?.toString().padStart(2, "0")}
                </Text>

                <TouchableOpacity
                  style={[
                    styles.counterButton,
                    selectTicket === item?._id && styles.highlightedBtn,
                  ]}
                  onPress={() => increment(item?._id)}
                >
                  <Text style={styles.counterBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          );
        }}
      />
      <View
        style={[
          gutters.paddingHorizontal_16,
          gutters.marginTop_10,
          gutters.marginBottom_16,
        ]}
      >
        <Button
          title={t("ticket.AddCartbtn")}
          loading={isLoading}
          onPress={checkoutData}
          isDisabled={!selectTicket}
        />
      </View>
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0e0e0e",
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 16,
    textAlign: "center",
  },
  subHeader: {
    fontSize: 18,
    color: "#FFFFFF",
    marginVertical: 16,
    fontWeight: "bold",
    marginHorizontal: 16,
  },
  descStyle: {
    color: "#B7B7B7",
    fontSize: 14,
    flex: 1,
  },
  card: {
    backgroundColor: "#1a1a1a",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#676869",
  },
  cardHighlighted: {
    borderColor: "#FFBF00",
    shadowColor: "#FFBF00",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  ticketName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  ticketDesc: {
    marginTop: 4,
    flexShrink: 1,
    flexGrow: 1,
    paddingRight: 8,
  },
  price: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#C8C8C8",
    // position: "absolute",
    // right: 0,
    // marginTop: 17,
    flex: 1,
  },
  highlightedPrice: {
    color: "#FFBF00",
  },
  counter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    alignSelf: "flex-start",
    backgroundColor: "#2a2a2a",
    borderRadius: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "#676869",
    paddingVertical: 5,
  },
  counterButton: {
    backgroundColor: "#444",
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 8,
  },
  highlightedBtn: {
    backgroundColor: "#FFBF00",
  },
  counterBtnText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
  },
  countText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    paddingHorizontal: 16,
  },
  cartButton: {
    backgroundColor: "#facc15",
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
  },
  cartButtonText: {
    color: "#000",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 18,
  },
});

export default AddTicket;
