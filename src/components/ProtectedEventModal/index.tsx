import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from "react-native";
import { Controller } from "react-hook-form";
import TextInputField from "../TextInputField";
import { Images } from "@/theme/Images";
import { useTranslation } from "react-i18next";

const { Lock } = Images;
const { width } = require("react-native").Dimensions.get("window");

interface Props {
  visible: boolean;
  onClose: () => void;
  control: any;
  errors: any;
  handleSubmit: (fn: any) => () => void;
  onSubmit: (data: any) => void;
}

const ProtectedEventModal: React.FC<Props> = ({
  visible,
  onClose,
  control,
  errors,
  handleSubmit,
  onSubmit,
}) => {
  const { t } = useTranslation()
  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose} statusBarTranslucent={true}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t("modal.titele")}</Text>
            <Text style={styles.modalSubtitle}>
              {t("modal.subtitle")}
            </Text>

            <View style={styles.passwordFormContainer}>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <TextInputField
                    Icon={Lock}
                    placeholder={t("phonePlaceholder")}
                    placeholderTextColor="#777"
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry
                    autoCapitalize="none"
                    error={errors.password?.message}
                  />
                )}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={onClose}>
                <Text style={styles.cancelButtonText}>{t("modal.cancel")}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.modalButton, styles.submitButton]} onPress={handleSubmit(onSubmit)}>
                <Text style={styles.submitButtonText}>{t("modal.submit")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: width * 0.9,
    backgroundColor: "#2A2A2A",
    borderRadius: 20,
    padding: 30,
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 20,
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  modalContent: {
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 15,
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: 16,
    color: "#CCCCCC",
    textAlign: "center",
    marginBottom: 30,
  },
  passwordFormContainer: {
    width: "100%",
    marginBottom: 10,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 15,
  },
  modalButton: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#666666",
  },
  submitButton: {
    backgroundColor: "#FFD700",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
  },
});

export default ProtectedEventModal;
