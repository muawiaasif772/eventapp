import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Images } from "@/theme/Images";

interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  screenName?: string;
}

const Header: React.FC<HeaderProps> = ({
  title,
  showBackButton = true,
  screenName,
}) => {
  const navigation = useNavigation();

  const { LeftArrow } = Images;
  return (
    <View style={styles.headerContainer}>
      {showBackButton ? (
        <TouchableOpacity
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              if (screenName) {
                navigation.navigate(screenName);
              }
            }
          }}
          style={styles.backButton}
        >
          <LeftArrow />
        </TouchableOpacity>
      ) : (
        <View style={styles.placeholder} />
      )}

      <Text style={styles.headerTitle}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    justifyContent: "space-between",
    marginTop: 30,
    paddingHorizontal: 20,
  },
  backButton: {
    paddingVertical: 5,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    flex: 1,
    lineHeight: 34,
    // marginRight: 10,
  },
  placeholder: {
    // width: 40,
  },
});

export default Header;
