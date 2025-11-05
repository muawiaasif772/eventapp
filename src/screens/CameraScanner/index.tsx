import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Linking,
  AppState,
} from "react-native";
import {
  Camera,
  CameraRuntimeError,
  useCameraDevice,
  useCodeScanner,
  useCameraPermission,
} from "react-native-vision-camera";
import { SafeAreaView } from "react-native-safe-area-context";
import EventHeader from "@/components/EventHeader";
import { goBack, navigate } from "@/utiles/navigationService";
import { useTranslation } from "react-i18next";

export const CameraScanner = () => {
  const { t } = useTranslation();
  const { hasPermission, requestPermission } = useCameraPermission();

  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [checkedOnce, setCheckedOnce] = useState(false);

  const device = useCameraDevice("back");
  const cameraRef = useRef<Camera>(null);
  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Scan handler
  const handleCodeScanned = useCallback(
    (codes) => {
      if (codes[0]?.value) {
        setHasScanned(true);
        navigate("ScanResult");
        scanTimeoutRef.current = setTimeout(() => setHasScanned(false), 1000);
      }
    },
    [hasScanned]
  );

  const codeScanner = useCodeScanner({
    codeTypes: ["qr", "ean-13"],
    onCodeScanned: handleCodeScanned,
  });

  // Check permissions (separated first request from later checks)
  const checkPermissions = useCallback(async () => {
    if (!checkedOnce) {
      setCheckedOnce(true);
      const granted = await requestPermission();
      if (!granted) setShowPermissionModal(true);
      else setShowPermissionModal(false);
      return;
    }

    // On subsequent checks, don't re-request
    if (!hasPermission) setShowPermissionModal(true);
    else setShowPermissionModal(false);
  }, [checkedOnce, hasPermission, requestPermission]);

  // Listen for app foreground to re-check permissions
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        checkPermissions();
      }
    });

    return () => {
      subscription.remove();
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    };
  }, [checkPermissions]);

  // Initial check on mount
  useEffect(() => {
    checkPermissions();
  }, [checkPermissions]);

  const onError = (error: CameraRuntimeError) => {
    // Alert.alert("Error!", error.message);
  };

  const openSettings = () => {
    Linking.openSettings();
  };

  const renderModal = (
    message: string,
    buttonText: string,
    onPress: () => void
  ) => (
    <Modal
      presentationStyle="fullScreen"
      visible
      animationType="slide"
      onRequestClose={() => goBack()}
      statusBarTranslucent
    >
      <SafeAreaView style={styles.container}>
        <View style={[styles.containerModal]}>
          <EventHeader title={t("profile.scanTicket")} />

          <View style={[styles.containerModal, styles.centered]}>
            <Text style={styles.permissionText}>{message}</Text>
            <TouchableOpacity style={styles.permissionButton} onPress={onPress}>
              <Text style={styles.permissionButtonText}>{buttonText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );

  if (showPermissionModal) {
    return renderModal(
      "Camera permission is required. Please enable it in settings.",
      "Open Settings",
      openSettings
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <EventHeader title={t("profile.scanTicket")} />
      <View style={styles.cameraContainer}>
        {!hasScanned && device && (
          <Camera
            ref={cameraRef}
            onError={onError}
            style={styles.camera}
            device={device}
            codeScanner={codeScanner}
            isActive={true}
            photo={false}
            video={true}
          />
        )}
        {/* Overlay UI */}
        <View style={styles.overlay}>
          <View style={styles.overlayTop} />
          <View style={styles.overlayMiddle}>
            <View style={styles.overlaySide} />
            <View style={styles.scanningFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <View style={styles.overlaySide} />
          </View>
          <View style={styles.overlayBottom} />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  containerModal: { flex: 1, backgroundColor: "#000" },
  centered: { justifyContent: "center", alignItems: "center" },
  cameraContainer: { flex: 1, position: "relative" },
  camera: { flex: 1 },
  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  overlayTop: { flex: 1, backgroundColor: "rgba(35,3,3,0.9)" },
  overlayMiddle: { flexDirection: "row", height: 300 },
  overlaySide: { flex: 1, backgroundColor: "rgba(35,3,3,0.9)" },
  scanningFrame: {
    width: 250,
    height: 297,
    position: "relative",
    alignSelf: "center",
  },
  overlayBottom: { flex: 1, backgroundColor: "rgba(35,3,3,0.9)" },
  corner: {
    position: "absolute",
    width: 20,
    height: 20,
    borderColor: "#fff",
    borderWidth: 3,
  },
  topLeft: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  topRight: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  bottomLeft: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  bottomRight: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  permissionText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
    paddingHorizontal: 40,
  },
  permissionButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  permissionButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
