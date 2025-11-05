import React, {
  useCallback,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
  useMemo,
} from "react";
import { FlatList as GestureFlatList } from "react-native-gesture-handler";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import Button from "../Button";
import { Images } from "@/theme/Images";
import debounce from "lodash/debounce";
import { useTranslation } from "react-i18next";

const { width, height } = Dimensions.get("window");
// import Slider from "rn-range-slider";
interface FilterValues {
  location: string;
}
interface FilterBottomSheetProps {
  onApply?: (filters: FilterValues) => void;
  initialFilters?: FilterValues;
  eventCitiesData?: any;
}
export interface FilterBottomSheetRef {
  open?: () => void;
  close?: () => void;
  resetFilters?: () => void;
}
const defaultValues = {
  location: "",
};
const SearchrBottomSheet = forwardRef<
  FilterBottomSheetRef,
  FilterBottomSheetProps
>(({ onApply, initialFilters, eventCitiesData }, ref) => {
  const { Search, Thumb } = Images;
  const snapPoints = useMemo(() => ["60%", "60%"], []);
  const { t } = useTranslation();

  const [location, setLocation] = useState<string>(
    initialFilters?.location || defaultValues.location
  );
  const [debouncedLocation, setDebouncedLocation] = useState<string>(location);

  const [locationDetails, setLocationDetails] = useState<string>();

  const debouncedSearch = useMemo(
    () => debounce((text: string) => setDebouncedLocation(text), 300),
    []
  );

  const handleLocationChange = (text: string) => {
    setLocation(text);
    debouncedSearch(text);
  };

  const bottomSheetModalRef = useRef<BottomSheet>(null);
  const handlePresentModalPress = useCallback(() => {
    bottomSheetModalRef.current?.expand();
  }, []);

  const handleCloseModal = useCallback(() => {
    bottomSheetModalRef.current?.close();
  }, []);

  const handleApply = () => {
    onApply({
      locationDetails,
    });
    handleCloseModal();
  };
  const handleReset = useCallback(() => {
    setLocation(defaultValues.location);
  }, []);

  // Expose methods to parent component
  useImperativeHandle(
    ref,
    () => ({
      open: handlePresentModalPress,
      close: handleCloseModal,
      resetFilters: handleReset,
    }),
    [handlePresentModalPress, handleCloseModal, handleReset]
  );

  const filteredCities = (eventCitiesData || []).filter((city: any) =>
    city?.title?.toLowerCase().includes(debouncedLocation.trim().toLowerCase())
  );

  // Create a formatter for displaying price values
  const formatPrice = (value: number) => `$${value}`;
  // Custom header component for the bottom sheet
  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.header}>Filters</Text>
      {/* <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
        <Text style={styles.resetText}>Reset</Text>
      </TouchableOpacity> */}
    </View>
  );

  const renderFooter = () => (
    <View style={styles.footerContainer}>
      <Button title={t("btnApply")} onPress={handleApply} />
    </View>
  );

  return (
    <BottomSheet
      ref={bottomSheetModalRef}
      index={-1}
      snapPoints={snapPoints}
      enableContentPanningGesture={true}
      enableHandlePanningGesture={true}
      enablePanDownToClose={true}
      backgroundStyle={{ backgroundColor: "#1c1c1e" }}
      handleIndicatorStyle={styles.indicatorStyle}
    >
      <BottomSheetScrollView
        keyboardShouldPersistTaps="handled"
        scrollEnabled={true}
        contentContainerStyle={[styles.container]}
        horizontal
      >
        <View style={{ flex: 1 }}>
          {renderHeader()}

          <Text style={styles.labelDate}>Location</Text>
          <View style={styles.loactionWraper}>
            <Search width={19} height={19} style={styles.inputIcon} />
            <TextInput
              placeholder={t("cityPlaceHoldr")}
              placeholderTextColor="#888"
              style={styles.input}
              value={location}
              onChangeText={handleLocationChange}
            />
          </View>
          <View style={{ height: height * 0.26 }}>
            <GestureFlatList
              data={filteredCities}
              automaticallyAdjustKeyboardInsets
              keyExtractor={(item, index) => index.toString()}
              contentContainerStyle={{}}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.locationItem,
                    locationDetails?._id === item?._id && styles.selectLocation,
                  ]}
                  onPress={() => {
                    setLocationDetails(item);
                    setLocation(item.title);
                  }}
                >
                  <Search />
                  <Text style={styles.locationText}>{item.title}</Text>
                  {locationDetails?._id === item?._id && (
                    <View style={styles.radioCircle} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>

          <View style={styles.footerView}>{renderFooter()}</View>
        </View>
      </BottomSheetScrollView>
    </BottomSheet>
  );
});
const styles = StyleSheet.create({
  indicatorStyle: {
    backgroundColor: "#676869",
    width: 60,
    marginTop: 5,
    marginBottom: 5,
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
    height: height * 0.5,
    flex: 1,
  },
  footerView: {
    // backgroundColor: "red",
  },
  contentContainer: {
    padding: 20,
  },
  inputIcon: {
    marginRight: 0,
    color: "#B6B6B6",
  },
  headerContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  minMaxStyle: {
    fontSize: 16,
    fontFamily: "bold",
    color: "#FFFFFF",
    marginRight: 10,
  },
  resetButton: {
    padding: 8,
  },
  loactionWraper: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    backgroundColor: "#2C2C2E",
    borderRadius: 10,
    marginBottom: 10,
  },
  resetText: {
    color: "#FFC300",
    fontWeight: "600",
  },
  footerContainer: {
    paddingTop: 10,
  },
  labelDate: {
    color: "#FFFFFF",
    marginBottom: 14,
    fontWeight: "bold",
    fontSize: 18,
  },
  label: {
    color: "#FFFFFF",
    marginBottom: 14,
    fontWeight: "bold",
    fontSize: 18,
    marginTop: 25,
  },
  optionsRow: {
    flexDirection: "row",
    marginBottom: 20,
    flexWrap: "wrap",
  },
  optionButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: "#2C2C2E",
    borderRadius: 10,
    marginRight: 4,
    marginBottom: 8,
  },
  optionButtonSelected: {
    backgroundColor: "#FFC300",
  },
  optionText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#B7B7B7",
  },
  optionTextSelected: {
    color: "#000000",
  },
  input: {
    flex: 1,
    color: "white",
    padding: 10,
    borderRadius: 10,
  },
  locationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingLeft: 10,
    backgroundColor: "#282828",
    marginBottom: 4,
    borderRadius: 8,
  },
  selectLocation: {
    backgroundColor: "#827c7cff",
  },
  locationText: {
    color: "white",
    marginLeft: 10,
    flex: 1,
  },
  radioCircle: {
    height: 14,
    width: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "#FFC300",
    marginRight: 10,
  },
  priceInputs: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  priceInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#676869",
    color: "white",
    padding: 10,
    textAlign: "center",
    borderRadius: 8,
  },
  priceDash: {
    color: "white",
    marginHorizontal: 10,
  },
  applyButton: {
    backgroundColor: "#FFC300",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  applyText: {
    color: "black",
    fontWeight: "bold",
    fontSize: 16,
  },
});
export default SearchrBottomSheet;
