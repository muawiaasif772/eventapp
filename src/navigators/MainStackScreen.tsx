import { createStackNavigator } from "@react-navigation/stack";
import { useTheme } from "@/theme";
import type { ApplicationStackParamList } from "@/types/navigation";
import { connect } from "react-redux";
import TabNavigation from "./TabNavigation";
import EventDetails from "@/screens/EventDetails";
import Notifications from "@/screens/Notifications";
import MapEvent from "@/screens/MapEvent";
import PaymentMethodScreen from "@/screens/PaymentMethodScreen";
import MessageCenter from "@/screens/MessageCenter";
import AddTicket from "@/screens/AddTicket";
import { PaymentView } from "@/screens/PaymentView";
import { PrivacyPolicy } from "@/screens/PrivacyPolicy";
import { CameraScanner } from "@/screens/CameraScanner";
import ScanResult from "@/screens/ScanResult";
import TicketGranted from "@/screens/TicketGranted";
import PaymentSuccess from "@/screens/PaymentSuccess";
import PaymentFailed from "@/screens/PaymentFailed";
import PaymentCancelled from "@/screens/PaymentCancelled";

const Main = createStackNavigator<ApplicationStackParamList>();
function MainStackScreen(props: any) {
  const { variant } = useTheme();

  return (
    <Main.Navigator
      key={variant}
      screenOptions={{ headerShown: false }}
      initialRouteName={"TabNavigation"}
    >
      <Main.Screen name="TabNavigation" component={TabNavigation} />
      <Main.Screen name="EventDetails" component={EventDetails} />
      <Main.Screen name="Notifications" component={Notifications} />
      <Main.Screen name="MapEvent" component={MapEvent} />
      <Main.Screen name="PaymentMethodScreen" component={PaymentMethodScreen} />
      <Main.Screen name="MessageCenter" component={MessageCenter} />
      <Main.Screen name="AddTicket" component={AddTicket} />
      <Main.Screen name="PaymentView" component={PaymentView} />
      <Main.Screen name="PrivacyPolicy" component={PrivacyPolicy} />
      <Main.Screen name="CameraScanner" component={CameraScanner} />
      <Main.Screen name="ScanResult" component={ScanResult} />
      <Main.Screen name="TicketGranted" component={TicketGranted} />
      <Main.Screen name="PaymentSuccess" component={PaymentSuccess} />
      <Main.Screen name="PaymentFailed" component={PaymentFailed} />
      <Main.Screen name="PaymentCancelled" component={PaymentCancelled} />


    </Main.Navigator>
  );
}

const mapStateToProps = (state: any) => ({
  userInfo: state.login.userDetail,
});
export default connect(mapStateToProps, null)(MainStackScreen);
