import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  GestureResponderEvent,
  View,
} from "react-native";
import Loader from "../Loader";
import { useTheme } from "@/theme";
import layout from "@/theme/layout";

type CustomButtonProps = {
  title: string;
  onPress: (event: GestureResponderEvent) => void;
  style?: object;
  textStyle?: object;
  loading?: boolean;
  isDisabled?: boolean;
  isSmallBtn?: boolean;
};

const Button: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  style,
  textStyle,
  loading = false,
  isDisabled = false,
  isSmallBtn = false,
}) => {
  const dots = [8, 6, 5, 4, 3, 2, 1, 1];
  const { gutters } = useTheme();

  return (
    <View style={[styles.container, !isSmallBtn && layout.fullWidth]}>
      <TouchableOpacity
        style={[
          styles.button,
          style,
          (isDisabled || loading) && styles.btnOpacity,
        ]}
        onPress={onPress}
        disabled={loading || isDisabled}
        activeOpacity={0.4}
      >
        {loading ? (
          <Text
            style={[
              styles.buttonText,
              textStyle,
              isSmallBtn && styles.smalButton,
            ]}
          >
            {isSmallBtn ? title : ""}
          </Text>
        ) : (
          <Text
            style={[
              styles.buttonText,
              textStyle,
              isSmallBtn && styles.smalButton,
            ]}
          >
            {title}
          </Text>
        )}
      </TouchableOpacity>

      {loading && (
        <View style={[styles.loaderOverlay, gutters.paddingVertical_8]}>
          <Loader
            width={isSmallBtn ? 30 : 40}
            height={isSmallBtn ? 30 : 40}
            dotSizes={dots}
            dotColor="#FFBF00"
            cycleDuration={1500}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  button: {
    backgroundColor: "#FFBF00",
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
  },
  btnOpacity: {
    opacity: 0.5,
  },
  buttonText: {
    paddingVertical: 16,
    color: "#000000",
    fontSize: 22,
    fontWeight: "bold",
    lineHeight: 26,
    letterSpacing: -0.3,
  },
  smalButton: {
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  loaderOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none",
  },
});

export default Button;
