import EventHeader from "@/components/EventHeader";
import { goBack, replace } from "@/utiles/navigationService";
import { useRoute } from "@react-navigation/native";
import { useRef } from "react";
import { View, Text, StyleSheet, Touchable, TouchableOpacity } from "react-native";
import { showMessage } from "react-native-flash-message";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { Images } from "@/theme/Images";

const CustomWebView = ({ paymentUrl, }) => {
  return (
    <View style={styles.webViewContainer}>
      <WebView
        source={{ uri: paymentUrl }}
      // onNavigationStateChange={handleNavigationChange}
      />
    </View>
  );
};

export const PrivacyPolicy = () => {
  const route = useRoute();
  const { paymentUrl, title } = route.params;
  const isHandled = useRef(false);
  const { LeftArrow } = Images;



  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => goBack()}>
            <LeftArrow height={20.43} width={12} />
          </TouchableOpacity>
          <Text style={styles.headerText}>{title}</Text>
          <Text style={styles.headerText}></Text>

        </View>
        <CustomWebView
          paymentUrl={paymentUrl}
        // handleNavigationChange={handleNavigationChange}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: "#f5f5f5",

  },
  header: {
    padding: 20,
    backgroundColor: "#111",
    borderBottomWidth: 1,
    // borderBottomColor: "#d6d6d6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",

    justifyContent: "space-between",
    // verticalAlign: "middle",

  },
  headerText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    
  },
  webViewContainer: {
    flex: 1,
    // marginTop: 10,
  },
});
