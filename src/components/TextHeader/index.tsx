import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

interface TextHeaderProps {
  title?: string;
  onPress?: () => void;
  subHeader?: string;
}

const TextHeader: React.FC<TextHeaderProps> = ({
  title,
  onPress,
  subHeader,
}) => {
  return (
    <View style={styles.featureEvent}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onPress && (
        <TouchableOpacity onPress={onPress}>
          <Text style={styles.subTitle}>{subHeader}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  featureEvent: {
    marginHorizontal: 20,
    marginTop: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: -0.3,
  },
  subTitle: {
    color: "#FFBF00",
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: -0.3,
  },
});

export default TextHeader;
