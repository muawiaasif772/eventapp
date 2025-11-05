import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ImageBackground,
  StatusBar,
  Platform,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";

const { width, height } = Dimensions.get("window");
const statusBarHeight =
  Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0;
const totalHeight = height + statusBarHeight;

import { Images } from "@/theme/Images";
import FastImage from "react-native-fast-image";
import Button from "@/components/Button";
import LinearGradient from "react-native-linear-gradient";
import { useTheme } from "@/theme";
import AppSafeAreaView from "@/components/SafeAreaView";
import layout from "@/theme/layout";
import { navigate } from "@/utiles/navigationService";
import { useTranslation } from "react-i18next";
import { storage } from "@/utiles/constants";
import LanguageModal from "@/components/LanguageModal";

const OnboardingScreen = ({ navigation }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const carouselRef = useRef(null);
  const { gutters } = useTheme();
  const { AppLogo, StartEventBg1, StartEventBg2, StartEventBg3 } = Images;
  const { t, i18n } = useTranslation();

  // Check if language has been selected before
  useEffect(() => {
    checkLanguageSelection();
  }, []);

  const checkLanguageSelection = () => {
    try {
      const savedLanguage = storage.getString("lang");
      if (!savedLanguage) {
        if (Platform.OS === "ios") {
          setTimeout(() => {
            setShowLanguageModal(true);
          }, 500);
        } else
          setShowLanguageModal(true);
      }
    } catch (error) {
      setShowLanguageModal(true);
    }
  };

  const onboardingData = [
    {
      id: "1",
      backgroundImage: StartEventBg1,
      title: t("screen1.title"),
      description: t("screen1.description"),
      buttonText: t("buttonText"),
      showSignIn: false,
    },
    {
      id: "2",
      backgroundImage: StartEventBg2,
      title: t("screen2.title"),
      description: t("screen2.description"),
      buttonText: t("buttonText"),
      showSignIn: false,
    },
    {
      id: "3",
      backgroundImage: StartEventBg3,
      title: t("screen3.title"),
      description: t("screen3.description"),
      buttonText: t("signup"),
      showSignIn: true,
    },
  ];

  const handleNext = () => {
    if (activeIndex < onboardingData.length - 1) {
      carouselRef.current?.scrollTo({ index: activeIndex + 1, animated: true });
    } else {
      navigation.navigate("SignUp");
    }
  };

  const handleSinIn = () => {
    navigation.navigate("Login");
  };

  const renderItem = ({ item }) => {
    return (
      <View style={styles.slide}>
        <ImageBackground
          source={item.backgroundImage}
          style={styles.backgroundImage}
          resizeMode="cover"
          blurRadius={2}
        >
          <LinearGradient
            colors={[
              "transparent",
              "rgba(0,0,0,0.9)",
              "rgba(0,0,0,0.9)",
              "rgba(0,0,0,0.9)",
            ]}
            style={styles.gardientStyle}
          />

          <View style={styles.overlay}>
            <View
              style={[styles.content, item.showSignIn && styles.signUpContent]}
            >
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          </View>
        </ImageBackground>
      </View>
    );
  };

  return (
    <AppSafeAreaView>
      <View style={[layout.relative]}>
        <View
          style={[layout.absolute, gutters.paddingHorizontal_20, { zIndex: 1 }]}
        >
          <View style={[gutters.marginTop_70]}>
            <FastImage
              style={styles.logoImage}
              resizeMode="contain"
              source={Images.Logo}
            />
          </View>
        </View>

        <Carousel
          ref={carouselRef}
          loop={false}
          width={width}
          height={totalHeight}
          data={onboardingData}
          scrollAnimationDuration={300}
          onSnapToItem={(index) => setActiveIndex(index)}
          renderItem={renderItem}
          defaultIndex={0}
          enabled={true}
        />

        <View
          style={[
            layout.absolute,
            layout.fullWidth,
            gutters.paddingHorizontal_24,
            styles.footer,
          ]}
        >
          <View style={{}}>
            <View style={styles.paginationContainer}>
              {onboardingData.map((_, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.paginationDot,
                    {
                      width: idx === activeIndex ? 24 : 8,
                      opacity: idx === activeIndex ? 1 : 0.5,
                    },
                  ]}
                />
              ))}
            </View>
            <View style={[gutters.marginVertical_24]}>
              <Button
                onPress={handleNext}
                title={onboardingData?.[activeIndex].buttonText}
              />
            </View>

            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => navigate("GlobalEvents")}
            >
              <Text style={styles.browseButtonText}>{t("browseEvents")}</Text>
            </TouchableOpacity>

            {onboardingData?.[activeIndex].showSignIn && (
              <View style={styles.signInContainer}>
                <Text style={styles.signInText}>
                  {t("alreadyHaveAccount")}{" "}
                </Text>
                <TouchableOpacity onPress={handleSinIn}>
                  <Text style={styles.signInLink}>{t("signInLink")}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        <LanguageModal
          visible={showLanguageModal}
          onClose={() => setShowLanguageModal(false)}
        />
      </View>
    </AppSafeAreaView>
  );
};

const styles = StyleSheet.create({
  slide: {
    width,
    height,
  },
  backgroundImage: {
    width: width,
    height: totalHeight,
  },
  gardientStyle: {
    position: "absolute",
    width: width,
    height: height / 2,
    bottom: 0,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingHorizontal: 24,
  },
  logoImage: {
    height: 19,
    width: width * 0.35,
  },
  content: {
    flex: 1,
    justifyContent: "flex-end",
    marginBottom: height * 0.34,
  },
  signUpContent: {
    marginBottom: height * 0.39,
  },
  title: {
    fontSize: 32,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 16,
    lineHeight: 38,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 16,
    color: "#8A8A8A",
    lineHeight: 20,
    fontWeight: 500,
    letterSpacing: -0.3,
  },
  footer: {
    bottom: "11%",
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
    backgroundColor: "#FFBF00",
  },
  browseButton: {
    alignItems: "center",
  },
  browseButtonText: {
    color: "#B7B7B7",
    fontSize: 22,
    fontWeight: 500,
    lineHeight: 26,
  },
  signInContainer: {
    alignItems: "center",
    marginTop: height * 0.025,
    flexDirection: "row",
    justifyContent: "center",
  },
  signInText: {
    color: "#FFFFFFE5",
    fontSize: 16,
    opacity: 0.9,
    fontWeight: "500",
  },
  signInLink: {
    color: "#FFBF00",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default OnboardingScreen;
