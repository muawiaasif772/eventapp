import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  Platform,
} from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { getFocusedRouteNameFromRoute } from "@react-navigation/native";
import type { ApplicationStackParamList } from "@/types/navigation";
import Home from "@/screens/Home";
import { Images } from "@/theme/Images";
import Profile from "@/screens/Profile";
import { useBottomSheetVisibility } from "@/components/BottomSheetVisibilityProvider";
import Explore from "@/screens/Explore";
import Ticket from "@/screens/Ticket";
import Cart from "@/screens/Cart";
import TicketSummary from "@/screens/TicketSummary";
import ViewTicket from "@/screens/ViewTicket";
import EditProfile from "@/screens/EditProfile";
import { LanguageScreen } from "@/screens";
import MessageCenter from "@/screens/MessageCenter";
import Instruction from "@/screens/Instruction";

const { height } = Dimensions.get("window");

const Tab = createBottomTabNavigator();

const TicketStack = createStackNavigator<ApplicationStackParamList>();
const CartStack = createStackNavigator<ApplicationStackParamList>();
const ProfileStack = createStackNavigator<ApplicationStackParamList>();

const TICKET_STACK_SCREENS = [
  "Instruction",
  "TicketSummary",
  "ViewTicket",
  "EditProfile",
  "MessageCenter",
];

function ProfileStackScreen(props: any) {
  return (
    <ProfileStack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={"Profile"}
    >
      <ProfileStack.Screen name="Profile" component={Profile} />
      <ProfileStack.Screen name="LanguageScreen" component={LanguageScreen} />
      <ProfileStack.Screen name="EditProfile" component={EditProfile} />
    </ProfileStack.Navigator>
  );
}

function TicketStackScreen(props: any) {
  return (
    <TicketStack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={"Ticket"}
    >
      <TicketStack.Screen name="Ticket" component={Ticket} />
      <TicketStack.Screen name="ViewTicket" component={ViewTicket} />
    </TicketStack.Navigator>
  );
}

function CartStackScreen(props: any) {
  return (
    <CartStack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={"Cart"}
    >
      <CartStack.Screen name="Cart" component={Cart} />
      <CartStack.Screen name="TicketSummary" component={TicketSummary} />
      <CartStack.Screen name="Instruction" component={Instruction} />
    </CartStack.Navigator>
  );
}

const getTabIcon = (routeName: string, focused: boolean) => {
  switch (routeName) {
    case "Home":
      return focused ? (
        <Images.HomeActiveIcon height={28} />
      ) : (
        <Images.HomeInactiveIcon />
      );
    case "Explore":
      return focused ? (
        <Images.ExploreActiveIcon height={28} />
      ) : (
        <Images.ExploreInactiveIcon />
      );
    case "Ticket":
      return focused ? (
        <Images.TicketActiveIcon height={28} width={31} />
      ) : (
        <Images.TicketInactiveIcon />
      );
    case "Cart":
      return focused ? (
        <Images.CartActiveIcon height={28} />
      ) : (
        <Images.CartInactiveIcon />
      );
    case "Profile":
      return focused ? (
        <Images.ProfileActiveIcon height={28} />
      ) : (
        <Images.ProfileIcon />
      );
    default:
      return null;
  }
};

const TabNavigation = () => {
  const { isSheetOpen } = useBottomSheetVisibility();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: isSheetOpen ? { display: "none" } : styles.tabBar,
        // tabBarHideOnKeyboard: true,
        tabBarIcon: ({ focused }) => {
          // Detect if we are on TicketSummary
          const currentRouteName =
            getFocusedRouteNameFromRoute(route) ?? route.name;

          const isTicketStackScreen =
            TICKET_STACK_SCREENS.includes(currentRouteName);

          return (
            <View style={styles.iconContainer}>
              {getTabIcon(route.name, focused && !isTicketStackScreen)}
              {focused && !isTicketStackScreen && (
                <View style={styles.activeIndicator} />
              )}
            </View>
          );
        },
        tabBarButton: (props) => (
          <Pressable {...props} android_ripple={{ color: "transparent" }} />
        ),
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarShowLabel: true,
        tabBarActiveTintColor: "#FFC107",
        tabBarInactiveTintColor: "#9E9E9E",
        tabBarPressColor: "red",
        pressColor: "transparent",
        tabBarVisible: false,
        tabBarLabel: ({ focused, color }) => {
          const currentRouteName =
            getFocusedRouteNameFromRoute(route) ?? route.name;

          const isTicketStackScreen =
            TICKET_STACK_SCREENS.includes(currentRouteName);

          const labelColor =
            focused && !isTicketStackScreen ? "#FFC107" : "#9E9E9E";

          return (
            <Text style={[styles.tabBarLabel, { color: labelColor }]}>
              {route.name}
            </Text>
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Explore" component={Explore} />
      <Tab.Screen name="Ticket" component={TicketStackScreen} />
      <Tab.Screen name="Cart" component={CartStackScreen} />
      <Tab.Screen name="Profile" component={ProfileStackScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#131313",
    height: 84,
    borderTopWidth: 0,
    paddingHorizontal: 10,
    paddingBottom: 10,
    paddingTop: 10,
    shadowColor: "#FFBF00",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  iconContainer: {
    alignItems: "center",
  },
  activeIndicator: {
    backgroundColor: "#FFBF00",
    height: 6,
    width: 63,
    position: "absolute",
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    bottom: -41,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 5,
  },
});

export default TabNavigation;
