import React, { FC } from "react";
import { View, StyleSheet } from "react-native";

import { useTheme } from "@/theme";

interface LineProps {
  style?: object;
}

function Line({ style }: LineProps) {
  const { layout, gutters } = useTheme();

  return <View style={[styles.borderLineStyle, style]} />;
}

const styles = StyleSheet.create({
  borderLineStyle: {
    height: 1,
    backgroundColor: "#EDEDED",
    opacity: 0.1,
  },
});

export default Line;
