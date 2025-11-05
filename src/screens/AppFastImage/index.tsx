import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { View, ActivityIndicator, StyleSheet, Text } from "react-native";
import FastImage, { FastImageProps } from "react-native-fast-image";

type AppFastImageProps = FastImageProps & {
  fallbackSource?: any; // local fallback image if loading fails
  loaderSize?: number;
  loaderColor?: string;
};

const AppFastImage: React.FC<AppFastImageProps> = ({
  fallbackSource,
  loaderSize = 30,
  loaderColor = "#999",
  style,
  ...rest
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { t } = useTranslation();
  return (
    <View style={[styles.container, style]}>
      {!error ? (
        <>
          <FastImage
            {...rest}
            style={StyleSheet.absoluteFill}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setError(true);
              setLoading(false);
            }}
            resizeMode={rest.resizeMode || FastImage.resizeMode.cover}
          />
          {loading && (
            <View style={styles.loader}>
              <ActivityIndicator size={loaderSize} color={loaderColor} />
            </View>
          )}
        </>
      ) : fallbackSource ? (
        <FastImage
          source={fallbackSource}
          style={StyleSheet.absoluteFill}
          resizeMode={FastImage.resizeMode.contain}
        />
      ) : (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{t("imageLoadError")}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  loader: {
    position: "absolute",
    zIndex: 10,
  },
  errorBox: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#eee",
  },
  errorText: {
    color: "#999",
    fontSize: 12,
  },
});

export default AppFastImage;
