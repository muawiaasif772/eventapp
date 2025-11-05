import React, {
  useCallback,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
  useMemo,
} from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
  Modal,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Slider } from "@miblanchard/react-native-slider";
import debounce from "lodash/debounce";

import BottomSheet, {
  BottomSheetScrollView,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { ScrollView } from "react-native-gesture-handler";

import { useBottomSheetVisibility } from "../BottomSheetVisibilityProvider";
import Button from "../Button";
import { Images } from "@/theme/Images";
import Config from "react-native-config";

// Helper function to get date ranges in direct key-value format
const getDateRange = (option, days = 1) => {
  const now = new Date();
  const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let startDate;
  let endDate;

  switch (option) {
    case "This Month":
      startDate = new Date(
        todayDate.getFullYear(),
        todayDate.getMonth(),
        1,
        0,
        0,
        0
      );
      endDate = new Date(
        todayDate.getFullYear(),
        todayDate.getMonth() + 1,
        0,
        23,
        59,
        59
      );
      break;

    case "This Week":
      const today = new Date();
      const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

      // Calculate days to subtract to get to Monday (start of week)
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

      // Start date (Monday of current week)
      startDate = new Date(today);
      startDate.setDate(today.getDate() - daysToMonday);
      startDate.setHours(0, 0, 0, 0);

      // End date (Sunday of current week)
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
      break;

    case "Tonight":
      startDate = new Date(
        todayDate.getFullYear(),
        todayDate.getMonth(),
        todayDate.getDate(),
        18,
        0,
        0
      );
      endDate = new Date(
        todayDate.getFullYear(),
        todayDate.getMonth(),
        todayDate.getDate(),
        23,
        59,
        59
      );
      break;

    case "Upcoming Days":
      startDate = new Date(todayDate);
      startDate.setHours(0, 0, 0, 0);

      endDate = new Date(todayDate);
      endDate.setDate(todayDate.getDate() + (days - 1));
      endDate.setHours(23, 59, 59, 999);
      break;

    case "Custom":
    default:
      startDate = new Date(todayDate);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(todayDate);
      endDate.setHours(23, 59, 59, 999);
      break;
  }

  // Format to YYYY-MM-DD
  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
    startDateFormatted: startDate.toLocaleDateString(),
    endDateFormatted: endDate.toLocaleDateString(),
  };
};

interface FilterValues {
  selectedDate: string;
  location: string;
  minPrice: number;
  maxPrice: number;
  customStartDate?: string;
  customEndDate?: string;
  time_frame_start?: string;
  time_frame_end?: string;
}

interface FilterBottomSheetProps {
  onApply: (filters: FilterValues) => void;
  initialFilters?: FilterValues;
  eventCitiesData: any;
}

export interface FilterBottomSheetRef {
  open: () => void;
  close: () => void;
  resetFilters: () => void;
}

const screenWidth = Dimensions.get("window").width;

const defaultValues = {
  selectedDate: "This Month",
  location: "",
  minPrice: 0,
  maxPrice: 20000,
};

const FilterBottomSheet = forwardRef<
  FilterBottomSheetRef,
  FilterBottomSheetProps
>(({ onApply, initialFilters, eventCitiesData }, ref) => {
  const { setIsSheetOpen } = useBottomSheetVisibility();
  const { Search, Thumb } = Images;
  const snapPoints = useMemo(() => ["40%", "70%"], []);

  // Initialize state with initialFilters or default values

  const [selectedDate, setSelectedDate] = useState<string>(
    initialFilters?.selectedDate || defaultValues.selectedDate
  );

  const [location, setLocation] = useState<string>(
    initialFilters?.location || defaultValues.location
  );

  const [debouncedLocation, setDebouncedLocation] = useState<string>(location);
  const [locationDetails, setLocationDetails] = useState<string>();

  const [priceRange, setPriceRange] = useState<[number, number]>([
    initialFilters?.minPrice || defaultValues.minPrice,
    initialFilters?.maxPrice || defaultValues.maxPrice,
  ]);
  const [selectedDateRange, setSelectedDateRange] = useState(null);

  // Custom date picker states - now only for start date
  const [customStartDate, setCustomStartDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showCustomDateModal, setShowCustomDateModal] = useState(false);

  // Reset confirmation modal state
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);

  const bottomSheetModalRef = useRef<BottomSheet>(null);

  const handlePresentModalPress = useCallback(() => {
    setIsSheetOpen(true);
    bottomSheetModalRef.current?.expand();
  }, []);

  const handleCloseModal = useCallback(() => {
    bottomSheetModalRef.current?.close();
    setIsSheetOpen(false);
  }, []);

  const handleApply = () => {
    let timeFrameStart: string | undefined;
    let timeFrameEnd: string | undefined;

    // Handle date selection
    if (selectedDate === "Custom") {
      // For custom dates, use only the selected start date
      // End date will be the same as start date (single day selection)
      timeFrameStart = customStartDate.toISOString().split("T")[0];
      timeFrameEnd = customStartDate.toISOString().split("T")[0];
    } else if (selectedDateRange) {
      // For predefined options, use the stored date range
      timeFrameStart = selectedDateRange.startDate;
      timeFrameEnd = selectedDateRange.endDate;
    } else {
      // Fallback: calculate date range for the current selection
      const dateRange = getDateRange(selectedDate);
      timeFrameStart = dateRange.startDate;
      timeFrameEnd = dateRange.endDate;
    }

    const filters: FilterValues = {
      selectedDate,
      location: locationDetails,
      minPrice: priceRange[0],
      maxPrice: priceRange[1],
      time_frame_start: timeFrameStart,
      time_frame_end: timeFrameEnd,
    };

    // If custom date is selected, include only custom start date
    if (selectedDate === "Custom") {
      filters.customStartDate = customStartDate.toISOString().split("T")[0];
    }

    onApply(filters);
    handleCloseModal();
    setIsSheetOpen(false);
  };

  // Modified reset handler to show confirmation modal
  const handleReset = useCallback(() => {
    onApply(defaultValues);
    handleCloseModal();
    setIsSheetOpen(false);
    // setShowResetConfirmModal(true);
    setSelectedDate(defaultValues.selectedDate);
    setLocation(defaultValues.location);
    setPriceRange([defaultValues.minPrice, defaultValues.maxPrice]);
    setCustomStartDate(new Date());
    setShowDatePicker(false);
    setShowCustomDateModal(false);
    setSelectedDateRange(null);
    setLocationDetails("");
  }, []);

  const handleSheetChange = useCallback((index: number) => {
    if (index === -1) {
      setIsSheetOpen(false);
    }
  }, []);

  const dateOptions: string[] = [
    "This Month",
    "This Week",
    "Tonight",
    "Custom",
  ];

  // Handle date option selection
  const handleDateOptionPress = (option: string) => {
    setSelectedDate(option);

    if (option === "Custom") {
      // Show custom date selection (only start date)
      setShowDatePicker(true);
      setShowCustomDateModal(true);
    } else {
      // Get date range and store it for later use
      const dateRange = getDateRange(option);

      // Store the date range for apply function
      setSelectedDateRange(dateRange);
    }
  };

  // Date picker handlers - simplified for start date only
  const onDateChange = (event, selectedDate) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }

    if (selectedDate) {
      setCustomStartDate(selectedDate);
      setShowDatePicker(false);
      setShowCustomDateModal(false);

      // Create date range object for custom selection (same start and end date)
      const startDateFormatted = selectedDate.toISOString().split("T")[0];

      const customDateRange = {
        startDate: startDateFormatted,
        endDate: startDateFormatted, // Same as start date for single day selection
        startDateFormatted: selectedDate.toLocaleDateString(),
        endDateFormatted: selectedDate.toLocaleDateString(),
      };

      // Store the custom date range
      setSelectedDateRange(customDateRange);
    }
  };

  // Close date picker modal
  const closeDatePickerModal = () => {
    setShowDatePicker(false);
    setShowCustomDateModal(false);
  };
  const debouncedSearch = useMemo(
    () => debounce((text: string) => setDebouncedLocation(text), 300),
    []
  );

  const handleLocationChange = (text: string) => {
    setLocation(text);
    debouncedSearch(text);
  };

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

  // Create a formatter for displaying price values
  const formatPrice = (value: number) =>
    `${Config.IS_LIVE === "true" ? "$" : "৳"}${value}`;

  // Custom header component for the bottom sheet
  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.header}>Filters</Text>
      <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
        <Text style={styles.resetText}>Reset</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFooter = () => (
    <View style={styles.footerContainer}>
      <Button title="Apply" onPress={handleApply} />
    </View>
  );

  const filteredCities = (eventCitiesData || [])?.filter((loc) =>
    loc?.title?.toLowerCase().includes(debouncedLocation.trim()?.toLowerCase())
  );

  // Render custom date picker modal (simplified for start date only)
  const renderCustomDatePickerModal = () => {
    if (!showCustomDateModal || !showDatePicker) return null;

    return (
      <Modal
        transparent={true}
        animationType="fade"
        visible={showCustomDateModal}
        onRequestClose={closeDatePickerModal}
      >
        <View style={styles.modalOverlay}>
          <View>
            <View style={styles.datePickerContainer}>
              <DateTimePicker
                testID="customDateTimePicker"
                value={customStartDate}
                mode="date"
                is24Hour={true}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={onDateChange}
                minimumDate={new Date("2020-01-01")}
                maximumDate={new Date("2030-12-31")}
                themeVariant="dark"
                accentColor="#FFC300"
                style={styles.datePicker}
              />
            </View>

            {Platform.OS === "ios" && (
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  onPress={closeDatePickerModal}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setShowDatePicker(false);
                    setShowCustomDateModal(false);
                  }}
                  style={styles.confirmButton}
                >
                  <Text style={styles.confirmButtonText}>Done</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    );
  };

  // Render reset confirmation modal
  const renderResetConfirmModal = () => {
    if (!showResetConfirmModal) return null;

    return (
      <Modal
        transparent={true}
        animationType="fade"
        visible={showResetConfirmModal}
        onRequestClose={cancelReset}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.resetModalContainer}>
            <View style={styles.resetModalButtons}>
              <TouchableOpacity style={styles.resetConfirmButton}>
                <Text style={styles.resetConfirmButtonText}>Reset</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <>
      <BottomSheet
        ref={bottomSheetModalRef}
        index={-1}
        snapPoints={snapPoints}
        enableContentPanningGesture={true}
        enableHandlePanningGesture={true}
        enablePanDownToClose={true}
        backgroundStyle={{ backgroundColor: "#1c1c1e" }}
        onChange={handleSheetChange}
        handleIndicatorStyle={styles.indicatorStyle}
      >
        <BottomSheetScrollView
          keyboardShouldPersistTaps="handled"
          scrollEnabled={true}
          contentContainerStyle={[styles.container]}
        >
          {renderHeader()}
          <Text style={styles.labelDate}>Date</Text>
          <View style={styles.optionsRow}>
            {dateOptions?.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  selectedDate === option && styles.optionButtonSelected,
                ]}
                onPress={() => handleDateOptionPress(option)}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedDate === option && styles.optionTextSelected,
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.labelDate}>Location</Text>
          <View style={styles.loactionWraper}>
            <Search width={19} height={19} style={styles.inputIcon} />
            <TextInput
              placeholder="Enter a city"
              placeholderTextColor="#888"
              style={styles.input}
              value={location}
              onChangeText={handleLocationChange}
            />
          </View>

          <View style={{ maxHeight: 200, paddingBottom: 2, flexGrow: 1 }}>
            <ScrollView
            // contentContainerStyle={{ paddingVertical: 10 }}
            // showsVerticalScrollIndicator={true}
            // nestedScrollEnabled={true}
            >
              {filteredCities &&
                filteredCities?.map((loc: any, index: any) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.locationItem,
                      locationDetails?._id === loc?._id &&
                        styles.selectLocation,
                    ]}
                    onPress={() => {
                      setLocationDetails(loc);
                      setLocation(loc?.title);
                    }}
                  >
                    <Search />
                    <Text style={styles.locationText}>{loc?.title}</Text>
                    {locationDetails?._id === loc?._id && (
                      <View style={styles.radioCircle} />
                    )}
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>

          <Text style={styles.label}>Price Range</Text>
          <View style={styles.priceInputs}>
            <Text style={styles.minMaxStyle}>Min</Text>
            <TextInput
              style={styles.priceInput}
              value={formatPrice(priceRange[0])}
              editable={false}
            />
            <Text style={styles.priceDash}>—</Text>
            <Text style={styles.minMaxStyle}>Max</Text>
            <TextInput
              style={styles.priceInput}
              value={formatPrice(priceRange[1])}
              editable={false}
            />
          </View>
          <Slider
            value={priceRange}
            animateTransitions
            onValueChange={(values: number | number[]) => {
              if (Array.isArray(values)) setPriceRange([values[0], values[1]]);
            }}
            minimumValue={0}
            maximumValue={20000}
            step={1}
            minimumTrackTintColor="#C29C2A"
            maximumTrackTintColor="#676869"
            thumbTintColor="#FFBF00"
            trackStyle={{ height: 6 }}
            renderThumbComponent={() => <Thumb />}
          />
          {renderFooter()}
        </BottomSheetScrollView>
      </BottomSheet>

      {renderCustomDatePickerModal()}
      {renderResetConfirmModal()}
    </>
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
  },
  contentContainer: {
    padding: 20,
  },
  inputIcon: {
    marginRight: 0,
    color: "#B6B6B6",
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 0,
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
    backgroundColor: "#2C2C2E",
    borderRadius: 8,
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
    fontSize: 14,
    paddingHorizontal: 10,
  },
  footerContainer: {
    paddingTop: 20,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#1c1c1e",
    borderRadius: 15,
    width: "90%",
    maxWidth: 400,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  closeButton: {
    backgroundColor: "#2C2C2E",
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  datePickerContainer: {
    backgroundColor: "#2C2C2E",
    borderRadius: 10,
    padding: 10,
    marginBottom: 20,
  },
  datePicker: {
    backgroundColor: "#2C2C2E",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelButton: {
    backgroundColor: "#2C2C2E",
    padding: 12,
    borderRadius: 8,
    flex: 0.45,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  confirmButton: {
    backgroundColor: "#FFC300",
    padding: 12,
    borderRadius: 8,
    flex: 0.45,
    alignItems: "center",
  },
  confirmButtonText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "600",
  },
  // Reset confirmation modal styles
  resetModalContainer: {
    backgroundColor: "#1c1c1e",
    borderRadius: 15,
    width: "85%",
    maxWidth: 350,
    padding: 20,
  },
  resetModalHeader: {
    alignItems: "center",
    marginBottom: 15,
  },
  resetModalTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  resetModalMessage: {
    color: "#B7B7B7",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 25,
    lineHeight: 22,
  },
  resetModalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  resetCancelButton: {
    backgroundColor: "#2C2C2E",
    padding: 14,
    borderRadius: 10,
    flex: 0.45,
    alignItems: "center",
  },
  resetCancelButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  resetConfirmButton: {
    backgroundColor: "#FFC300",
    padding: 14,
    borderRadius: 10,
    flex: 0.45,
    alignItems: "center",
  },
  resetConfirmButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default FilterBottomSheet;
