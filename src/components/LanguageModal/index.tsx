import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
} from "react-native";
import { useTranslation } from "react-i18next";
import { storage } from "@/utiles/constants";
import moment from "moment";

const { width, height } = Dimensions.get("window");

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

interface LanguageSelectionModalProps {
  visible: boolean;
  onClose: () => void;
}

const languages: Language[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🇺🇸" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", flag: "🇧🇩" },
];

const LanguagnModal: React.FC<LanguageSelectionModalProps> = ({
  visible,
  onClose,
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(
    null
  );
  const { t, i18n } = useTranslation();

  const handleLanguagePress = (language: Language) => {
    setSelectedLanguage(language);
  };

  const handleConfirm = () => {
    if (selectedLanguage) {
      i18n
        .changeLanguage(selectedLanguage.code)
        .then(() => {
          storage.set("lang", selectedLanguage.code);
          moment.locale(selectedLanguage.code);
          onClose();
        })
        .catch((err) => {
          onClose();
        });
    }
  };

  // Dynamic text based on selected language
  const getModalText = () => {
    if (selectedLanguage?.code === "bn") {
      return {
        title: "ভাষা নির্বাচন করুন",
        subtitle: "আপনার পছন্দের ভাষা বেছে নিন",
        buttonText: "চালিয়ে যান",
      };
    }
    return {
      title: "Select Language",
      subtitle: "Choose your preferred language",
      buttonText: "Continue",
    };
  };

  const modalText = getModalText();

  const renderLanguageItem = (item: Language) => (
    <TouchableOpacity
      key={item.code}
      style={[
        styles.languageItem,
        selectedLanguage?.code === item.code && styles.selectedLanguageItem,
      ]}
      onPress={() => handleLanguagePress(item)}
      activeOpacity={0.7}
    >
      <Text style={styles.flag}>{item.flag}</Text>
      <View style={styles.languageInfo}>
        <Text
          style={[
            styles.languageName,
            selectedLanguage?.code === item.code && styles.selectedText,
          ]}
        >
          {item.name}
        </Text>
        <Text
          style={[
            styles.nativeName,
            selectedLanguage?.code === item.code && styles.selectedNativeText,
          ]}
        >
          {item.nativeName}
        </Text>
      </View>
      {selectedLanguage?.code === item.code && (
        <View style={styles.checkmark}>
          <Text style={styles.checkmarkText}>✓</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      statusBarTranslucent={true}
    >
      <StatusBar backgroundColor="rgba(0,0,0,0.8)" barStyle="light-content" />
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>{modalText.title}</Text>
          </View>

          <View style={styles.languageList}>
            {languages.map(renderLanguageItem)}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.confirmButton,
                !selectedLanguage && styles.disabledButton,
              ]}
              onPress={handleConfirm}
              disabled={!selectedLanguage}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.confirmButtonText,
                  !selectedLanguage && styles.disabledButtonText,
                ]}
              >
                {modalText.buttonText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalContainer: {
    backgroundColor: "#1A1A1A",
    borderRadius: 20,
    width: width * 0.85,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: "#333",
    shadowColor: "#000",
  },
  header: {
    alignItems: "center",
    // marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 16,
    color: "#8A8A8A",
    textAlign: "center",
  },
  languageList: {
    marginBottom: 25,
  },
  languageItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginVertical: 6,
    borderRadius: 12,
    backgroundColor: "#2A2A2A",
    borderWidth: 2,
    borderColor: "#333",
  },
  selectedLanguageItem: {
    backgroundColor: "#FFBF00",
    borderColor: "#FFBF00",
  },
  flag: {
    fontSize: 28,
    marginRight: 15,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  nativeName: {
    fontSize: 16,
    color: "#8A8A8A",
    fontWeight: "500",
  },
  selectedText: {
    color: "#000000",
  },
  selectedNativeText: {
    color: "#333333",
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
  },
  checkmarkText: {
    color: "#FFBF00",
    fontSize: 16,
    fontWeight: "700",
  },
  buttonContainer: {
    paddingHorizontal: 10,
  },
  confirmButton: {
    backgroundColor: "#FFBF00",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#FFBF00",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  disabledButton: {
    backgroundColor: "#333",
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmButtonText: {
    color: "#000000",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  disabledButtonText: {
    color: "#666",
  },
});

export default LanguagnModal;
