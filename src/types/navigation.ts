import type { StackScreenProps } from "@react-navigation/stack";
export type ApplicationStackParamList = {
  Login: undefined;
  SplashScreen: undefined;
  TabNavigation: undefined;
  ProfileStackScreen: undefined;
  Profile: undefined;
  EditProfile: undefined;
  Onboarding: undefined;
  SignUp: undefined;
  OTPVerification: { phoneNumber: string; otpLength: string };
  ResetPassword: undefined;
  NewCredentials: undefined;
  Home: undefined;
  EventDetails: undefined;
  Ticket: undefined;
  TicketSummary: undefined;
  ViewTicket: undefined;
  Notifications: undefined;
  MapEvent: undefined;
  GlobalEvents: undefined;
  MessageCenter: undefined;
  LanguageScreen: undefined;
  Cart: undefined;
  Instruction: undefined;
  PaymentMethodScreen: undefined;
  AddTicket: undefined;
  PaymentView: { paymentUrl: string };
  PrivacyPolicy: { privacyUrl: string };
  CameraScanner: undefined;
  ScanResult: undefined;
  TicketGranted: undefined,
  PaymentSuccess: undefined,
  PaymentCancelled: undefined,
  PaymentFailed: undefined,
  TestFormScreen: undefined
};
export type ApplicationScreenProps =
  StackScreenProps<ApplicationStackParamList>;
