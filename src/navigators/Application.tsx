import { createStackNavigator } from "@react-navigation/stack";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { navigationRef } from "@/utiles/navigationService";
import { connect } from "react-redux";

import { useTheme } from "@/theme";
import MainStackScreen from "./MainStackScreen";
import AuthStackScreen from "./AuthStackScreen";
import { Linking } from "react-native";

const Stack = createStackNavigator();

function ApplicationNavigator(props: any) {
  const { accessToken, userDetail } = props;
  const { variant } = useTheme();
  const MyTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: "#131313",
      primary: "#131313",
    },
  };

  const config = {
    screens: {
      MainStackScreen: {
        screens: {
          EventDetails: {
            path: "metatag/:id",
            parse: {
              id: (id: string) => `${id}`,
            },
          },
        },
      },
    },
  };

  const linking = {
    prefixes: [
      "https://uat.api.eventa.live",
      "uat.api.eventa.live",
      "https://api.eventabd.com",
      "api.eventabd.com",
      "eventa",
      "eventa://",
    ],
    async getInitialURL() {
     const url = await Linking.getInitialURL();
      return url;
    },
    subscribe(listener) {
      const linkingSubscription = Linking.addEventListener("url", ({ url }) => {
        listener(url);
      });

      return () => {
        linkingSubscription.remove();
      };
    },
    config,
  };

  return (
    <NavigationContainer theme={MyTheme} ref={navigationRef} linking={linking}>
      <Stack.Navigator key={variant} screenOptions={{ headerShown: false }}>
        {accessToken ? (
          <Stack.Screen name="MainStackScreen" component={MainStackScreen} />
        ) : (
          <Stack.Screen name="AuthStackScreen" component={AuthStackScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const mapStateToProps = (state: any) => ({
  accessToken: state.login.accessToken,
  userDetail: state.login.userDetail,
});

export default connect(mapStateToProps, null)(ApplicationNavigator);
