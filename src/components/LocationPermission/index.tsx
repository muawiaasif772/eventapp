import { Images } from "@/theme/Images";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  StyleProp,
  ViewStyle,
  Image,
} from "react-native";

interface LocationModalProps {
  visible: boolean;
  onTurnOn?: () => void;
  onClose?: () => void;
}
const LocationPermission: React.FC<LocationModalProps> = ({
  visible,
  onTurnOn,
  onClose,
}) => {
  const { LocationIcon } = Images;
  const { t } = useTranslation()

  return (
    <Modal
      visible={visible}
      statusBarTranslucent={true}
      transparent
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <LocationIcon />

          <Text style={styles.title}>{t("location.title")}</Text>
          <Text style={styles.subtitle}>
            {t("location.description")}
          </Text>

          <TouchableOpacity style={styles.button} onPress={onTurnOn}>
            <Text style={styles.buttonText}>{t("location.on")}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.noThanks}>{t("location.noThanks")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)", // semi-transparent dark background
    justifyContent: "center", // or 'flex-end' if you want it lower
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#1F1F1F", // softer overlay
    borderRadius: 24,
    paddingVertical: 49,
    paddingHorizontal: 20,
    alignItems: "center",
    marginHorizontal: 30,
    borderColor: "#FFBF00",
    borderWidth: 1,
  },

  title: {
    fontSize: 20,
    color: "#FFF",
    fontWeight: "600",
    marginTop: 20,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    color: "#B7B7B7",
    textAlign: "center",
    letterSpacing: -0.3,
    marginTop: 12,
    marginBottom: 40,
    paddingHorizontal: 16,
  },
  button: {
    backgroundColor: "#FFBF00",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    marginBottom: 26,
  },
  buttonText: {
    color: "#000",
    fontWeight: "700",
    width: 180,
    fontSize: 18,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  noThanks: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "500",
    letterSpacing: -0.3,
  },
});

export default LocationPermission;
