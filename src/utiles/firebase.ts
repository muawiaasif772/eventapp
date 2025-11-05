import { Platform, PermissionsAndroid } from "react-native";
import { getUniqueId, getAndroidId, getModel } from "react-native-device-info";
import messaging from "@react-native-firebase/messaging";
import { registerDeviceInfoAPI } from "@/api/notification";

const remotePushController = async (user: any) => {
  if (Platform.OS === "android") {
    const permission = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
  }
  const registrationToken = await messaging().getToken();
  const androidId = await getAndroidId();
  const iosId = await getUniqueId();
  await registerDeviceInfoAPI({
    user: user?.id,
    // authToken: accessToken,
    registration_id: registrationToken,
    type: Platform.OS,
    name: getModel(),
    active: true,
    device_id: Platform.OS === "android" ? androidId : iosId,
    cloud_message_type: "FCM",
  });
};
export default remotePushController;
