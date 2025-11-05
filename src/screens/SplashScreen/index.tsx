import React, { useEffect } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Loader from "@/components/Loader";
import { Images } from "@/theme/Images";
import FastImage from "react-native-fast-image";
import { useTheme } from "@/theme/";
import AppSafeAreaView from "@/components/SafeAreaView";
const { width, height } = Dimensions.get("window");

export default function SplashScreen() {
  const navigation = useNavigation();
  const { layout, gutters, fonts } = useTheme();
  const { Logo } = Images;

  useEffect(() => {
    setTimeout(() => {
      navigation.replace("Onboarding");
    }, 3000);
  }, []);

  let dots = [12, 10, 9, 8, 7, 6, 5, 4];

  return (
    <AppSafeAreaView>
      <View style={styles.container}>
        <View style={[layout.flex_1, layout.justifyCenter]}>
          <FastImage source={Logo} style={styles.logo} resizeMode="contain" />
        </View>
        <View
          style={[gutters.marginBottom_52, layout.absolute, layout.bottom0]}
        >
          <Loader
            width={60}
            height={60}
            dotSizes={dots}
            dotColor="#FFC107"
            cycleDuration={1500}
          />
        </View>
      </View>
    </AppSafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#131313",
  },
  logo: {
    height: height * 0.1,
    width: width * 0.49,
  },
});
