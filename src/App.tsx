import { useEffect, useState } from "react";
import {
  Linking,
  LogBox,
  Platform,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import FlashMessage from "react-native-flash-message";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  requestTrackingPermission,
  getTrackingStatus,
} from "react-native-tracking-transparency";
import "moment/locale/bn";

import { MMKV } from "react-native-mmkv";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { getLocales } from "react-native-localize";

import { MenuProvider } from "react-native-popup-menu";

import { store, persistor } from "@/store/configureStore";
import { ThemeProvider } from "@/theme";

import ApplicationNavigator from "./navigators/Application";
import "./translations";
import { getFontFamily } from "./utiles/functions";

import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";
import {
  getUserCurrentLocation,
  LocationPosition,
} from "./utiles/userLocation";
import { BottomSheetVisibilityProvider } from "./components/BottomSheetVisibilityProvider";
import { SafeAreaView } from "react-native-safe-area-context";
import moment from "moment";

Text.defaultProps = Text.defaultProps || {};
Text.defaultProps.allowFontScaling = false;

TextInput.defaultProps = TextInput.defaultProps || {};
TextInput.defaultProps.allowFontScaling = false;

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false, // Disable strict mode
});

LogBox.ignoreLogs(["Warning: ..."]);
LogBox.ignoreAllLogs();

const queryClient = new QueryClient();
export const storage = new MMKV();

const App = () => {
  // const [permissionModalVisible, setPermissionModalVisible] = useState(false);

  useEffect(() => {
    const getLang = storage.getString("lang");

    if (getLang) {
      moment.locale(getLang === "bn" ? "bn" : "en");
    }
  }, []);

  useEffect(() => {
    const askTrackingPermission = async () => {
      const status = await getTrackingStatus();
      if (status === "not-determined") {
        const newStatus = await requestTrackingPermission();
        if (newStatus === "authorized" || newStatus === "unavailable") {
        }
      } else if (status === "authorized") {
      }
    };
    if (Platform.OS === "ios") {
      askTrackingPermission();
    }
  }, []);

  // useEffect(() => {
  //   setPermissionBlockedModalHandler(() => {
  //     setPermissionModalVisible(true); // Your custom modal
  //   });

  //   return () => {
  //     clearPermissionBlockedModalHandler();
  //   };
  // }, []);

  const handleGetLocation = (): void => {
    try {
      const data = getUserCurrentLocation(
        // Success callback
        (position: LocationPosition) => {
          const { latitude, longitude, accuracy } = position.coords;

          // setLocation({ latitude, longitude, accuracy });
          // setLoading(false);
        },
        // Error callback
        (errorMsg: string) => {
          // setError(errorMsg);
          // setLoading(false);
        }
      );
    } catch (err) {}
  };

  useEffect(() => {
    handleGetLocation();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider storage={storage}>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <BottomSheetVisibilityProvider>
              <MenuProvider>
                <GestureHandlerRootView style={styles.SafeAreaViewStyle}>
                  <SafeAreaView
                    style={styles.SafeAreaViewStyle}
                    edges={["bottom"]}
                  >
                    <ApplicationNavigator />
                  </SafeAreaView>
                </GestureHandlerRootView>
              </MenuProvider>
            </BottomSheetVisibilityProvider>

            <FlashMessage
              position="top"
              style={[styles.toastStyle]}
              textStyle={styles.flashMessagesStyle}
              titleStyle={styles.flashMessagesTitleStyle}
            />
          </PersistGate>
        </Provider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

const styles = StyleSheet.create({
  toastStyle: {
    marginTop: 30,
  },
  SafeAreaViewStyle: {
    flex: 1,
  },
  flashMessagesStyle: {
    fontFamily: getFontFamily("semiBold"),
    color: "#EDEDED",
    lineHeight: 21,
    textAlign: "left",
  },
  flashMessagesTitleStyle: {
    fontFamily: getFontFamily("regular"),
    color: "#EDEDED",
    lineHeight: 21,
    textAlign: "left",
  },
});
export default App;
