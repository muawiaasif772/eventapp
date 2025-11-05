import { createStackNavigator } from "@react-navigation/stack";
import { useTheme } from "@/theme";

import type { ApplicationStackParamList } from "@/types/navigation";
import { connect } from "react-redux";
import { Login } from "@/screens";
import SplashScreen from "@/screens/SplashScreen";
import Onboarding from "@/screens/Onboarding";
import SignUp from "@/screens/SignUp";
import OTPVerification from "@/screens/OTPVerification";
import ResetPassword from "@/screens/ResetPassword";
import NewCredentials from "@/screens/NewCredentials";
import GlobalEvents from "@/screens/GlobalEvents";
import TestFormScreen from "@/screens/TestFormScreen";

const Auth = createStackNavigator<ApplicationStackParamList>();

function AuthStackScreen(props: any) {
  const { variant } = useTheme();
  const { isLoggedOut } = props;

  return (
    <Auth.Navigator
      key={variant}
      screenOptions={{ headerShown: false }}
      initialRouteName={isLoggedOut ? "Login" : "SplashScreen"}
    >
      <Auth.Screen name="SplashScreen" component={SplashScreen} />
      <Auth.Screen name="Onboarding" component={Onboarding} />
      <Auth.Screen name="Login" component={Login} />
      <Auth.Screen name="SignUp" component={SignUp} />
      <Auth.Screen name="OTPVerification" component={OTPVerification} />
      <Auth.Screen name="ResetPassword" component={ResetPassword} />
      <Auth.Screen name="NewCredentials" component={NewCredentials} />
      <Auth.Screen name="GlobalEvents" component={GlobalEvents} />
      <Auth.Screen name="TestFormScreen" component={TestFormScreen} />

    </Auth.Navigator>
  );
}

const mapStateToProps = (state: any) => ({
  levelQuestions: state.login.levelQuestions,
  isLoggedOut: state.login.isLoggedOut,
});

export default connect(mapStateToProps, null)(AuthStackScreen);
