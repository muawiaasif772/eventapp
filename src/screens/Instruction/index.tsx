import Button from "@/components/Button";
import EventHeader from "@/components/EventHeader";
import { Images } from "@/theme/Images";
import { navigate } from "@/utiles/navigationService";
// Add your localization utility
import { useNavigation } from "@react-navigation/native";
import React, { useLayoutEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import FastImage from "react-native-fast-image";
import { SafeAreaView } from "react-native-safe-area-context";

const Instruction: React.FC = () => {
  const { Safe } = Images;
  const [accept, setAccept] = useState<boolean>(false);
  const { t } = useTranslation();
  const handleAccept = () => {
    setAccept(!accept);
  };

  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      tabBarStyle: { display: "none" },
    });
  }, [navigation]);

  return (
    <SafeAreaView style={styles.containerMain}>
      <EventHeader title={t('instruction.title')} />
      <ScrollView>
        <View style={styles.container}>
          <Text style={styles.heading}>{t('instruction.heading')}</Text>
          <View style={{ marginHorizontal: 20 }}>
            <FastImage style={styles.img} resizeMode="stretch" source={Safe} />
          </View>

          <Text style={styles.title}>{t('instruction.declarationTitle')}</Text>

          <Text style={styles.paragraph}>
            {t('instruction.description')}
          </Text>

          <View style={styles.bulletContainer}>
            <Text style={styles.bullet}>
              • {t('instruction.bullets.travel')}
            </Text>
            <Text style={styles.bullet}>
              • {t('instruction.bullets.vaccinated1')}
            </Text>
            <Text style={styles.bullet}>
              • {t('instruction.bullets.vaccinated2')}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={handleAccept}
          >
            <View style={styles.checkbox}>
              {accept && <View style={styles.checkedBox} />}
            </View>
            <Text style={styles.checkboxTitle}>
              {t('instruction.checkboxText')}
            </Text>
          </TouchableOpacity>
          <View style={styles.continueStyle}>
            <Button
              title={t('instruction.continueButton')}
              isDisabled={!accept}
              onPress={() => navigate("PaymentMethodScreen")}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: "#121212",
  },
  continueStyle: {
    marginBottom: 30,
    marginHorizontal: 20,
  },
  container: {
    backgroundColor: "#131313",
    height: "100%",
  },
  heading: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
    paddingVertical: 24,
    paddingHorizontal: 24,
  },
  img: {
    width: "100%",
    height: 180,
    borderRadius: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    color: "#ffffff",
    fontWeight: "600",
    paddingBottom: 10,
    paddingHorizontal: 24,
  },
  paragraph: {
    color: "#B7B7B7",
    fontSize: 14,
    fontWeight: "500",
    paddingBottom: 16,
    paddingHorizontal: 24,
    lineHeight: 24,
  },
  bulletContainer: {
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  bullet: {
    color: "#B7B7B7",
    fontSize: 14,
    fontWeight: "500",
    letterSpacing: -0.3,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 30,
    paddingBottom: 35,
    paddingHorizontal: 24,
  },
  checkbox: {
    borderWidth: 1.5,
    borderColor: "#FFBF00",
    borderRadius: 6,
    width: 20,
    height: 20,
  },
  checkedBox: {
    width: 16,
    height: 16,
    backgroundColor: "#FFBF00",
    borderRadius: 5,
  },
  checkboxTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  btn: {
    backgroundColor: "#ffbf00",
    alignItems: "center",
    borderRadius: 12,
    alignSelf: "center",
    paddingVertical: 16,
    width: 340,
  },
});

export default Instruction