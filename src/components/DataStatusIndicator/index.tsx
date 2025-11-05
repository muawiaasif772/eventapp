import { useTheme } from "@/theme";
import React, { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View, Text } from "react-native";

interface DataStatusIndicatorProps<T = any> {
  isLoading: boolean;
  data?: T[] | null;
  renderContent: () => ReactNode;
  text?: string;
  isEmpty?: (data: T[] | null | undefined) => boolean;
}

const DataStatusIndicator = <T,>({
  isLoading,
  data,
  renderContent,
  text,
  isEmpty,
}: DataStatusIndicatorProps<T>) => {
  const { t } = useTranslation();
  const { layout, gutters, fonts, colors } = useTheme();

  const checkEmpty = isEmpty ?? ((arr) => !arr || arr.length === 0);

  // Use the translated text as default if no text prop is provided
  const displayText = text ?? t("noDataFound");

  if (isLoading) {
    return (
      <View style={[layout.flex_1, layout.justifyCenter, layout.itemsCenter]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (checkEmpty(data)) {
    return (
      <View style={[layout.flex_1, layout.justifyCenter, layout.itemsCenter]}>
        <Text
          style={[
            fonts.size_12,
            gutters.paddingHorizontal_16,
            { color: "gray", textAlign: "center" },
          ]}
        >
          {displayText}
        </Text>
      </View>
    );
  }

  return <>{renderContent()}</>;
};

export default DataStatusIndicator;
