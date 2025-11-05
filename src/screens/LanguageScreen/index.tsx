import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  FlatList,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Images } from "@/theme/Images";
import { goBack } from "@/utiles/navigationService";
import { getFontFamily } from "@/utiles/functions";
import { useTranslation } from "react-i18next";
import i18n from "i18next";
import { storage } from "@/utiles/constants";
import EventHeader from "@/components/EventHeader";
import moment from "moment";

interface Language {
  name: string;
  code: string; // e.g., 'en', 'es', 'pt'
}

const languages: Language[] = [
  { name: "English", code: "en" }, // Generic English
  { name: "Bengali", code: "bn" },
];

const LanguageSelectScreen = () => {
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>("en");
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { CorrectWhite } = Images;
  useEffect(() => {
    const fetchLanguage = () => {
      const storedLang = storage.getString?.("lang"); // use getString if you're using MMKV
      const lang = storedLang || "en";
      setSelectedLanguage(lang);
    };

    fetchLanguage();
  }, []);

  const chhangeLanguage = async (lang: string) => {
    setSelectedLanguage(lang);
    i18n
      .changeLanguage(lang) // <-- Use the actual language code here
      .then(() => {
        storage.set("lang", lang);
        moment.locale(lang);
      })
      .catch((err) => {});
  };

  const renderItem = ({ item }: { item: Language }) => {
    const isSelected = selectedLanguage === item.code;

    return (
      <TouchableOpacity
        style={[styles.itemContainer]}
        onPress={() => chhangeLanguage(item.code)}
      >
        <Text style={[styles.itemText, isSelected && styles.selectedItemText]}>
          {item.name}
        </Text>
        {isSelected && (
          <CorrectWhite width={15} height={15} tintColor={"#FFFFFF"} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <EventHeader title={t("languageSelect")} />
      </View>
      <FlatList
        data={languages}
        renderItem={renderItem}
        keyExtractor={(item) => item.code.toString()}
        style={styles.list}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0c0c0d",
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  list: {
    flex: 1,
    paddingHorizontal: 25,
    marginTop: 10,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#5F5F5F",
  },
  selectedItemContainer: {
    backgroundColor: "#FFBF00",
  },
  itemText: {
    color: "#B3B3B3",
    fontSize: 18,
    fontFamily: getFontFamily("regular"),
  },
  selectedItemText: {
    color: "#FFFFFF",
    fontFamily: getFontFamily("semiBold"),
  },
});

export default LanguageSelectScreen;
