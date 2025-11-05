import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "@/components/Button";
import EventHeader from "@/components/EventHeader";
import { Images } from "@/theme/Images";
import { useBottomSheetVisibility } from "@/components/BottomSheetVisibilityProvider";
import { useCartQuery } from "@/api/cart/useCartQuery";
import {
  navigate,
  navigateAndReset,
  replace,
} from "@/utiles/navigationService";
import { useTranslation } from "react-i18next";
import DataStatusIndicator from "@/components/DataStatusIndicator";
import { useTheme } from "@/theme";
import { useEventFormQuery } from "@/api/eventForms/useEventFormQuery";
import { useDispatch, useSelector } from "react-redux";
import { setFormData } from "@/redux/auth/reducer";

const PaymentMethodScreen = ({ onAddNewCard, onCheckout }: any) => {
  const { cartsOrder } = useBottomSheetVisibility();
  const resEvent = useSelector((state) => state.login.resEvent);
  const { layout } = useTheme();
  const [selectedCard, setSelectedCard] = useState<object>({});

  const { t } = useTranslation();

  const onSuccesOrdersRes = (data: any) => {
    if (data?.GatewayPageURL) {
      navigate("PaymentView", {
        paymentUrl: data?.GatewayPageURL,
        eventId: data?.event_id,
      });
    }
  };

  const onErrorOrdersRes = (data: any) => {
    navigateAndReset(
      [{ name: "TabNavigation", params: { screen: "Cart" } }],
      0
    );
  };
  const {
    cartTicketsOrder,
    isOrderLoading,
    getPaymentMethods,
    isLoadingPaymentMethods,
    paymentMethodsData,
  } = useCartQuery({
    onSuccesOrdersRes,
    onErrorOrdersRes,
  });

  useEffect(() => {
    getPaymentMethods();
  }, []);

  function transformData(data) {
    return {
      _id: data._id,
      id: data.id,
      user_id: data.user_id,
      event_id: data.event_id,
      total_amount: data.total_amount,
      reservation_expiry: data.reservation_expiry,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
      reservation_id: data?.reservation_id,
      tickets: data.tickets?.map((ticket) => ({
        ticket_id: ticket.ticket_id,
        quantity: ticket.quantity,
        price: parseFloat(ticket.price?.$numberDecimal || 0),
        currency_code: ticket.currency_code,
      })),
    };
  }

  const submitCheckout = () => {
    const data = {
      payment_method_id: selectedCard?._id,
      address: cartsOrder?.eventInfo?.address,
      address_id: "",
      promo_code: resEvent?.promo_code,
      cart: transformData(cartsOrder?.cart),
    };
    cartTicketsOrder(data);
  };

  const renderItem = ({ item, index }) => {
    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.paymentOption,
          selectedCard?.key === item?.key && styles.paymentOptionSelect,
        ]}
        onPress={() => setSelectedCard(item)}
      >
        <View style={styles.paymentOptionLeft}>
          {/* {icon} */}
          <Text style={styles.paymentText}>{item?.title}</Text>
        </View>
        <View
          style={[
            styles.radioOuter,
            selectedCard?.key === item?.key && styles.radioOuterSelect,
          ]}
        >
          {selectedCard?.key === item?.key && (
            <View style={styles.radioInner} />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <EventHeader title={t("payment.title")} isMenue={true} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={layout.flex_1}
      >
        <View style={styles.paymentMethodContainer}>
          <View style={styles.headerRow}>
            <Text style={styles.paymentMethodTitle}>
              {t("payment.payment_method")}
            </Text>
            {/* <TouchableOpacity onPress={onAddNewCard}>
              <Text style={styles.addNewCardText}>
                {t('payment.add_new_card')}
              </Text>
            </TouchableOpacity> */}
          </View>
          <View style={[layout.flex_1]}>
            <DataStatusIndicator
              isLoading={isLoadingPaymentMethods}
              data={paymentMethodsData || []}
              renderContent={() => (
                <FlatList
                  data={paymentMethodsData || []}
                  renderItem={renderItem}
                />
              )}
            />
          </View>
        </View>
      </ScrollView>
      <View style={styles.checkoutButton}>
        <Button
          title={t("checkOutbtn")}
          onPress={submitCheckout}
          isDisabled={!selectedCard?.key}
          loading={isOrderLoading}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#111",
  },
  paymentMethodContainer: {
    paddingHorizontal: 20,
    marginTop: 30,
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  paymentMethodTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  addNewCardText: {
    color: "#FFBF00",
    fontSize: 14,
    fontWeight: "bold",
  },
  paymentOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderColor: "#676869",
    marginVertical: 5,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  paymentOptionSelect: {
    borderColor: "#FFBF00",
  },
  paymentOptionLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  paymentText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 12,
  },
  radioOuter: {
    width: 25,
    height: 25,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#676869",
    justifyContent: "center",
    alignItems: "center",
  },
  radioOuterSelect: {
    borderColor: "#FFBF00",
  },
  radioInner: {
    width: 13,
    height: 13,
    borderRadius: 6,
    backgroundColor: "#FFBF00",
  },
  checkoutButton: {
    paddingVertical: 16,
    marginHorizontal: 20,
    marginBottom: 12,
  },
});

export default PaymentMethodScreen;
