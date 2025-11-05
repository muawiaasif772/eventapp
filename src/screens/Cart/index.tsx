import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  Pressable,
  Dimensions,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCartQuery } from "@/api/cart/useCartQuery";
import Button from "@/components/Button";
import DataStatusIndicator from "@/components/DataStatusIndicator";
import EventHeader from "@/components/EventHeader";
import { Images } from "@/theme/Images";
import { navigate } from "@/utiles/navigationService";
import moment from "moment";

import Config from "react-native-config";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import { setResEvent } from "@/redux/auth/reducer";

const { width, height } = Dimensions.get("window");

const Cart = () => {
  const [selectCard, setSelectCard] = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);
  const { DeleteIcon } = Images;
  const { t } = useTranslation();
  const onSuccess = () => {
    getCarts();
  };
  const dispatch = useDispatch();
  const onSuccessRes = (data) => {
    dispatch(setResEvent(data?.reservation));
    checkout();
  };
  const {
    getCarts,
    isLoadingCarts,
    allCartsData,
    addCartReservation,
    isReservationLoading,
    clearCartReservation,
    isClearReservationLoading,
    deleteCartTickets,
    isLoadingDelete,
  } = useCartQuery({
    onSuccess,
    onSuccessRes,
  });

  useEffect(() => {
    getCarts();
  }, []);

  const submitCheckout = () => {
    if (allCartsData?.cart?.reservation_expiry) {
      checkout();
    } else {
      const data = {
        event_id: allCartsData?.eventInfo?._id,
      };

      addCartReservation(data);
    }
  };
  const checkout = () => {
    navigate("TicketSummary");
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getCarts();
    setRefreshing(false);
  }, []);

  const deleteTickets = (id, quantity) => {
    const data = {
      id,
      quantity,
    };
    deleteCartTickets(data);
  };
  const renderItem = ({ item }: any) => (
    <View style={styles.rowBetween}>
      <Pressable
        onPress={() => {
          setSelectCard(item?.id);
        }}
        style={[
          styles.card,
          selectCard === item?.id && {
            borderColor: "#FFBF00",
            borderWidth: 1,
          },
        ]}
      >
        <FastImage
          source={{
            uri: Config.ASSET_LINK + allCartsData?.eventInfo?.event_image_url,
          }}
          style={styles.image}
        />
        <View style={styles.detailsContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {allCartsData?.eventInfo?.title}
          </Text>
          <Text style={styles.dateLocation} numberOfLines={1}>
            {`${moment(allCartsData?.eventInfo?.event_start_date_time).format("DD")} - ${moment(allCartsData?.eventInfo?.event_end_date_time).format("DD")} ${moment(allCartsData?.eventInfo?.event_end_date_time).format("MMMM")}`}
            <Text style={styles.dot}>{` ● `}</Text>
            {allCartsData?.eventInfo?.address}
          </Text>
          <Text style={styles.ticketText}>
            {t("cartTotal")}
            <Text style={styles.ticketCount}>
              {item?.quantity} {t("ticket.title")}
            </Text>
          </Text>
        </View>
        <View style={[styles.line]} />
        <View style={styles.priceContainer}>
          <Text style={styles.price}>
            {item.price?.$numberDecimal}
            {item?.currency_code === "bdt" ? "৳" : "$"}
          </Text>
        </View>
      </Pressable>
      <Pressable onPress={() => deleteTickets(item?.ticket_id, item?.quantity)}>
        <DeleteIcon style={styles.deleteButton} />
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <EventHeader title={t("cartHeader")} />
      <DataStatusIndicator
        isLoading={isLoadingCarts}
        data={allCartsData?.cart ? allCartsData?.cart?.tickets : []}
        renderContent={() => (
          <FlatList
            data={allCartsData?.cart && allCartsData?.cart?.tickets}
            keyExtractor={(item) => item?.id}
            renderItem={renderItem}
            contentContainerStyle={{
              paddingBottom: 20,
              paddingHorizontal: 16,
              marginTop: 10,
            }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        )}
      />
      {allCartsData?.cart && allCartsData?.cart?.tickets?.length > 0 && (
        <View style={{ paddingHorizontal: 16, marginBottom: height * 0.03 }}>
          <Button
            title={t("checkOutbtn")}
            onPress={submitCheckout}
            loading={isReservationLoading}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0e0e0e",
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    paddingVertical: 6,
    paddingRight: 19,
    paddingLeft: 8,
    alignItems: "center",
    marginBottom: 12,
    width: "87%",
  },
  image: {
    width: 69,
    height: 84,
    borderRadius: 6,
    resizeMode: "cover",
  },
  detailsContainer: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  dateLocation: {
    color: "#B7B7B7",
    fontSize: 12,
    marginTop: 2,
  },
  dot: {
    color: "#FFBF00",
    height: 6,
    width: 6,
  },
  ticketText: {
    color: "#B7B7B7",
    marginTop: 4,
    fontSize: 12,
  },
  ticketCount: {
    color: "#FFBF00",
  },
  priceContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  price: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
  },
  line: {
    backgroundColor: "#D9D9D9",
    opacity: 0.5,
    height: 45,
    width: 1,
    marginLeft: 20,
    marginRight: 5,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deleteButton: {
    // padding: ,
    marginTop: -15,
    marginLeft: 8,
    // width:"50%"
  },
});

export default Cart;
