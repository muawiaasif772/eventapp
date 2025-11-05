import React from "react";
import {
  Dimensions,
  StatusBar,
  StyleSheet,
  View,
  Platform,
  SafeAreaView,
} from "react-native";

import { Images } from "@/theme/Images";
import FastImage from "react-native-fast-image";

interface AppSafeAreaViewProps {
  children: React.ReactNode;
  Icon?: boolean;
}
const { width, height } = Dimensions.get("window");

const AppSafeAreaView: React.FC<AppSafeAreaViewProps> = ({
  children,
  Icon = true,
}) => {
  const { LeftShad } = Images;
  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" />
      {Icon && (
        <View style={styles.iconWrapper}>
          <FastImage source={LeftShad} style={styles.shadoIcon} />
        </View>
      )}
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#131313",
  },
  iconWrapper: {
    position: "absolute",
  },
  content: {
    flex: 1,
  },
  shadoIcon: {
    height: height * 0.4,
    width: width,
  },
});

export default AppSafeAreaView;
