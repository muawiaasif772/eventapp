import {
  goBack,
  navigate,
  navigateAndReset,
  replace,
} from "@/utiles/navigationService";
import { useRoute } from "@react-navigation/native";
import { useRef } from "react";
import { View, Text, StyleSheet } from "react-native";
import { showMessage } from "react-native-flash-message";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { useTranslation } from "react-i18next";
import { useEventFormQuery } from "@/api/eventForms/useEventFormQuery";
import { setFormData } from "@/redux/auth/reducer";
import { useDispatch, useSelector } from "react-redux";
import { useBottomSheetVisibility } from "@/components/BottomSheetVisibilityProvider";

const CustomWebView = ({ paymentUrl, handleNavigationChange }) => {
  return (
    <View style={styles.webViewContainer}>
      <WebView
        source={{ uri: paymentUrl }}
        onNavigationStateChange={handleNavigationChange}
      />
    </View>
  );
};

export const PaymentView = () => {
  const route = useRoute();
  const { paymentUrl } = route.params;
  const { cartsOrder } = useBottomSheetVisibility();

  const dispatch = useDispatch();
  const formData = useSelector((state) => state.login.formData);

  const { t } = useTranslation();
  const isHandled = useRef(false);
  const onSuccess = () => {
    dispatch(setFormData({}));
  };

  const {
    postEventFormSubmit,
    isLoadingEventForm,
    postEventFormFileSubmit,
    isLoadingEventFileForm,
  } = useEventFormQuery({
    onSuccess,
  });

  const handleSubmit = async () => {
    if (!formData || !formData?.responses) {
      return;
    }

    // Separate file and normal responses
    const fileResponses = formData.responses.filter(
      (item) => typeof item.value === "object" && item.value?.uri
    );
    const normalResponses = formData.responses.filter(
      (item) => !(typeof item.value === "object" && item.value?.uri)
    );

    // Prepare base payload (for normal data)
    const payload = {
      event_id: formData.event_id,
      form_id: formData.form_id,
      ticket_id: formData.ticket_id || "",
      order_id: formData.order_id || "",
      responses: normalResponses,
    };

    try {
      const apiCalls = [];

      // 1️⃣ Handle file uploads (if any)
      if (fileResponses.length > 0) {
        const fileForm = new FormData();

        fileResponses.forEach((fileItem) => {
          const file = fileItem.value;
          fileForm.append("form_file_url", {
            uri: file.uri,
            name: file.name,
            type: file.type,
          });
        });

        fileForm.append("event_id", formData.event_id);
        fileForm.append("form_id", formData.form_id);
        if (formData.ticket_id)
          fileForm.append("ticket_id", formData.ticket_id);

        apiCalls.push(postEventFormFileSubmit(fileForm));
      }

      // 2️⃣ Handle normal form submission
      if (normalResponses.length > 0) {
        apiCalls.push(postEventFormSubmit(payload));
      }

      // 3️⃣ Execute both if needed
      if (apiCalls.length > 0) {
        const [fileRes, formRes] = await Promise.all(apiCalls);

        showMessage({
          message: "Form submitted successfully!",
          type: "success",
        });
      } else {
        showMessage({ message: "Nothing to submit!", type: "info" });
      }
    } catch (err) {
      console.error("❌ Form submission error:", err);
      showMessage({
        message: "Submission failed, please try again.",
        type: "danger",
      });
    }
  };

  const handleNavigationChange = (navState) => {
    const url = navState?.url;
    if (!url || isHandled.current) return;

    if (url.includes("success")) {
      isHandled.current = true;
      showMessage({
        type: "success",
        message: t("payment.success.title"),
        description: t("payment.success.description"),
        floating: true,
      });
      if (formData) {
        handleSubmit();
      }

      navigateAndReset(
        [
          {
            name: "MainStackScreen",
            params: {
              screen: "PaymentSuccess",
              params: { id: cartsOrder?.cart?.event_id },
            },
          },
        ],
        0
      );
    } else if (url.includes("fail")) {
      isHandled.current = true;
      showMessage({
        type: "danger",
        message: t("payment.failed.title"),
        description: t("payment.failed.description"),
        floating: true,
      });
      navigate("PaymentFailed");
    } else if (url.includes("cancel")) {
      isHandled.current = true;
      showMessage({
        type: "warning",
        message: t("payment.cancelled.title"),
        description: t("payment.cancelled.description"),
        floating: true,
      });
      navigate("PaymentCancelled");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerText}>{t("payment.headerTitle")}</Text>
        </View>
        <CustomWebView
          paymentUrl={paymentUrl}
          handleNavigationChange={handleNavigationChange}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    padding: 20,
    backgroundColor: "#111",
    borderBottomWidth: 1,
    borderBottomColor: "#d6d6d6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    elevation: 2,
  },
  headerText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  webViewContainer: {
    flex: 1,
    marginTop: 10,
  },
});
