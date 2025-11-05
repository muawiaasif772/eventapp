import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Button from "@/components/Button";
import EventHeader from "@/components/EventHeader";
import { Images } from "@/theme/Images";

import AppSafeAreaView from "@/components/SafeAreaView";
import { navigate, navigateAndReset } from "@/utiles/navigationService";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

const PaymentSuccess = (props) => {
  const { t } = useTranslation();
  const resEvent = useSelector((state) => state.login.resEvent);

  const {
    route: { params },
    navigation,
  } = props;

  const { TicketCheckmark } = Images;
  return (
    <AppSafeAreaView>
      <View style={styles.container}>
        <EventHeader title={t("paymentSuccess")} isResetScreen={true} />
        <View style={styles.content}>
          <View style={styles.checkContainer}>
            <View>
              <TicketCheckmark width={123} height={123} />
            </View>
            <Text style={styles.subtitle}>{t("paymentSuccessMessage")}</Text>
          </View>
          <Button
            title={t("viewTicket")}
            style={styles.button}
            onPress={() => {
              navigateAndReset(
                [
                  {
                    name: "MainStackScreen",
                    params: {
                      screen: "EventDetails",
                      params: { id: params?.id },
                    },
                  },
                ],
                0
              );
            }}
          />
        </View>
      </View>
    </AppSafeAreaView>
  );
};

export default PaymentSuccess;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    // justifyContent: 'center',
    // alignItems: 'center',
    paddingVertical: 40,
    // paddingHorizontal: 20,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 40,
    paddingHorizontal: 20,
  },
  checkContainer: {
    alignItems: "center",
  },

  subtitle: {
    fontSize: 16,
    color: "white",
    marginTop: 20,
  },
  button: {
    marginTop: 20,
    paddingHorizontal: 0,
  },
  buttonText: {
    color: "black",
    fontWeight: "bold",
    fontSize: 16,
  },
});
