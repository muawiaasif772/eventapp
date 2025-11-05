import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch as RNSwitch,
  StyleSheet,
  Platform,
  Alert,
  Linking,
  Keyboard,
  Dimensions,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { generateValidationSchema, getFontFamily } from "@/utiles/functions";
import TextInputField from "@/components/TextInputField";
import { pick, types } from "@react-native-documents/picker";
import Button from "../Button";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import DropDownPicker from "react-native-dropdown-picker";
import moment from "moment";
import { Images } from "@/theme/Images";
import { Slider } from "@miblanchard/react-native-slider";
import Config from "react-native-config";
import { useTheme } from "@/theme";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const { height, width } = Dimensions.get("window");

type Field = {
  id: string;
  name: string;
  label?: string;
  content?: string;
  fieldType: string;
  static?: boolean;
  options?: { label: string; value: string }[];
  placeholder?: string;
  type?: string;
  description?: string;
  min?: number;
  max?: number;
  step?: number;
  acceptedFileTypes?: string;
};

interface DynamicFormProps {
  fields: Field[];
  loaading?: boolean;
  onFormSubmit?: any;
}

const DynamicForm: React.FC<DynamicFormProps> = ({
  fields,
  loaading = false,
  onFormSubmit,
}) => {
  const schema = generateValidationSchema(fields);
  let otpLength = 6;
  const [otp, setOtp] = useState<string[]>(Array(otpLength).fill(""));
  const { Calendar, Thumb, Upload } = Images;
  const { gutters, layout } = useTheme();
  const inputRefs = useRef<Array<TextInput | null>>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  // State for date pickers - one for each DatePicker field
  const [datePickerStates, setDatePickerStates] = useState<{
    [key: string]: { show: boolean; date: Date };
  }>({});

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text.substring(0, 1);
    setOtp(newOtp);

    // Move to next input if current input is filled
    if (text && index < otpLength - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    // Move to previous input if backspace is pressed and current input is empty
    if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: fields.reduce((acc, f) => {
      if (!f.static) {
        if (f.fieldType === "Checkbox" || f.fieldType === "Switch") {
          acc[f.name] = false;
        } else if (
          f.fieldType === "MultiSelect" ||
          (f.fieldType === "ToggleGroup" && f.type === "multiple") ||
          (f.fieldType === "Select" && f.type === "multiple")
        ) {
          acc[f.name] = [];
        } else if (f.fieldType === "Slider") {
          acc[f.name] = f.min || 0;
        } else if (f.fieldType === "DatePicker") {
          acc[f.name] = new Date();
        } else {
          acc[f.name] = "";
        }
      }
      return acc;
    }, {}),
  });

  const handleFilePick = async (
    onChange: (value: any) => void,
    trigger: (name: string) => void,
    fieldName: string
  ) => {
    try {
      const res = await pick({
        type: [types.allFiles],
        copyTo: "cachesDirectory",
      });

      if (!res || res.length === 0) {
        // User canceled — clear field and re-trigger validation
        onChange(null);
        trigger(fieldName);
        return;
      }

      const file = res[0];
      const maxSize = 100 * 1024 * 1024; // 100MB

      if (file?.size && file.size > maxSize) {
        Alert.alert(
          "File Too Large",
          "The selected file exceeds the 100MB limit."
        );
        onChange(null);
        trigger(fieldName);
        return;
      }

      if (!file.uri || typeof file.uri !== "string") {
        Alert.alert("Invalid File", "This file cannot be used. Please retry.");
        onChange(null);
        trigger(fieldName);
        return;
      }

      const fileInfo = {
        uri: file.uri,
        name: file.name || file.uri.split("/").pop() || "uploaded_file",
        type: file.type || "application/octet-stream",
        size: file.size || 0,
      };

      onChange(fileInfo);
      trigger(fieldName); // retrigger validation on success
    } catch (err: any) {
      console.error("File pick error:", err);
      Alert.alert(
        "Upload Failed",
        err?.message || "Something went wrong while picking the file."
      );
      onChange(null);
      trigger(fieldName);
    }
  };

  const onSubmit = (data) => {
    // Convert form data to array of objects - only include fields with values
    const formDataArray = fields
      .filter((field) => !field.static) // Exclude static fields
      .map((field) => ({
        id: field.id,
        // name: field.name,
        // label: field.label,
        // fieldType: field.fieldType,
        value: data[field.name],
      }))
      .filter((item) => {
        // Filter logic based on field type
        const value = item.value;

        // For arrays (MultiSelect, ToggleGroup multiple)
        if (Array.isArray(value)) {
          return value.length > 0;
        }

        // For booleans (Checkbox, Switch) - only include if true
        if (typeof value === "boolean") {
          return value === true;
        }

        // For strings (Input, Textarea, Password, etc) - only include if not empty
        if (typeof value === "string") {
          return value.trim() !== "";
        }

        // For numbers (Slider) - always include if not 0 or include all numbers
        if (typeof value === "number") {
          return value !== 0; // Change to 'return true;' if you want to include 0 values
        }

        // Include anything else that has a value
        return value !== null && value !== undefined;
      });
    onFormSubmit && onFormSubmit(formDataArray);
  };

  const renderField = (field) => {
    switch (field.fieldType) {
      /** 🔸 Static Elements */
      case "H1":
        return (
          <Text key={field.id} style={styles.h1}>
            {field.content}
          </Text>
        );
      case "H2":
        return (
          <Text key={field.id} style={styles.h2}>
            {field.content}
          </Text>
        );
      case "H3":
        return (
          <Text key={field.id} style={styles.h3}>
            {field.content}
          </Text>
        );
      case "P":
        return (
          <Text key={field.id} style={styles.p}>
            {field.content}
          </Text>
        );
      case "Separator":
        return <View key={field.id} style={styles.separator} />;
      case "OTP":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value, onBlur } }) => (
              <View style={styles.field}>
                {field.label && <Text style={styles.label}>{field.label}</Text>}
                <View style={styles.otpContainer}>
                  {Array(otpLength)
                    .fill(0)
                    .map((_, index) => (
                      <View key={index} style={styles.inputContainer}>
                        <TextInput
                          ref={(ref) => (inputRefs.current[index] = ref)}
                          style={[
                            styles.otpInput,
                            focusedIndex === index ? styles.otpInputFilled : {},
                          ]}
                          value={otp[index]}
                          onChangeText={(text) => handleChange(text, index)}
                          onKeyPress={(e) => handleKeyPress(e, index)}
                          keyboardType="number-pad"
                          maxLength={1}
                          onFocus={() => setFocusedIndex(index)}
                          onBlur={() => setFocusedIndex(null)}
                          returnKeyType={
                            index === otpLength - 1 ? "done" : "next"
                          }
                          onSubmitEditing={() => {
                            if (index === otpLength - 1) {
                              Keyboard.dismiss();
                            } else {
                              inputRefs.current[index + 1]?.focus();
                            }
                          }}
                        />
                        {!otp[index] && <View style={styles.dash} />}
                      </View>
                    ))}
                </View>
              </View>
            )}
          />
        );
      case "Input":
      case "Password":
      case "Textarea":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value, onBlur } }) => (
              <View style={styles.field}>
                {field.label && <Text style={styles.label}>{field.label}</Text>}
                {field.fieldType === "Textarea" ? (
                  <>
                    <TextInput
                      style={[
                        styles.input,
                        field.fieldType === "Textarea" && styles.textarea,
                      ]}
                      placeholder={field.placeholder}
                      placeholderTextColor="#777"
                      secureTextEntry={field.fieldType === "Password"}
                      keyboardType={
                        field.type === "email" ? "email-address" : "default"
                      }
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      autoCapitalize={"words"}
                      multiline={field.fieldType === "Textarea"}
                    />
                    {errors[field.name] && (
                      <Text style={styles.error}>
                        {errors[field.name]?.message}
                      </Text>
                    )}{" "}
                  </>
                ) : (
                  <TextInputField
                    // Icon={Sms}
                    placeholder={field.placeholder}
                    placeholderTextColor="#777"
                    value={value}
                    onChangeText={onChange}
                    keyboardType={
                      field.type === "email" ? "email-address" : "default"
                    }
                    autoCapitalize="none"
                    error={
                      errors[field.name] ? errors[field.name]?.message : ""
                    }
                    secureTextEntry={
                      field.fieldType === "Password" ||
                      field.fieldType === "password"
                    }
                  />
                )}
              </View>
            )}
          />
        );

      /** 🔸 Checkbox */
      case "Checkbox":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value } }) => (
              <View style={[styles.field, layout.itemsStart]}>
                <TouchableOpacity
                  style={styles.checkboxContainer}
                  onPress={() => onChange(!value)}
                >
                  <View style={[styles.checkbox, value && styles.checked]} />
                  <Text style={styles.ceckbxLabel}>{field.label}</Text>
                </TouchableOpacity>
                {errors[field.name] && (
                  <Text style={styles.error}>{errors[field.name].message}</Text>
                )}
              </View>
            )}
          />
        );

      /** 🔸 Switch */
      case "Switch":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value } }) => (
              <View style={styles.field}>
                <View style={styles.switchContainer}>
                  <Text style={styles.simplelabel}>{field.label}</Text>
                  <RNSwitch value={value} onValueChange={onChange} />
                </View>
                {errors[field.name] && (
                  <Text style={styles.error}>{errors[field.name].message}</Text>
                )}
              </View>
            )}
          />
        );

      /** 🔸 RadioGroup */
      case "RadioGroup":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value } }) => (
              <View style={styles.field}>
                <View style={styles.radioGroup}>
                  <Text style={styles.label}>{field.label}</Text>
                  {field.options?.map((opt) => (
                    <TouchableOpacity
                      key={opt.value}
                      style={styles.radioOption}
                      onPress={() => onChange(opt.value)}
                    >
                      <View
                        style={[
                          styles.radioCircle,
                          value === opt.value && styles.radioSelected,
                        ]}
                      />
                      <Text style={styles.simplelabel}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {errors[field.name] && (
                  <Text style={styles.error}>{errors[field.name].message}</Text>
                )}
              </View>
            )}
          />
        );

      /** 🔸 Select (dropdown) */
      case "Select":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value } }) => {
              const [open, setOpen] = useState(false);

              return (
                <View style={styles.field}>
                  {field.label && (
                    <Text style={styles.label}>{field.label}</Text>
                  )}

                  <DropDownPicker
                    open={open}
                    setOpen={setOpen}
                    multiple={field.type === "multiple"}
                    items={field.options || []}
                    value={value}
                    setValue={onChange}
                    placeholder={field.placeholder || "Select..."}
                    // listMode="MODAL"
                    style={styles.input}
                    dropDownContainerStyle={{
                      backgroundColor: "#4A4949FF",
                      borderColor: "#676869",
                    }}
                    textStyle={{ color: "#FFF" }}
                  />

                  {errors[field.name] && (
                    <Text style={styles.error}>
                      {errors[field.name].message}
                    </Text>
                  )}
                </View>
              );
            }}
          />
        );
      /** 🔸 MultiSelect */
      case "MultiSelect":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value } }) => (
              <View style={styles.field}>
                <Text style={styles.label}>{field.label}</Text>
                {field.options?.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={styles.multiSelectOption}
                    onPress={() => {
                      let newVal = Array.isArray(value) ? [...value] : [];
                      if (newVal.includes(opt.value)) {
                        newVal = newVal.filter((v) => v !== opt.value);
                      } else {
                        newVal.push(opt.value);
                      }
                      onChange(newVal);
                    }}
                  >
                    <Text style={styles.simplelabel}>
                      {Array.isArray(value) && value.includes(opt.value)
                        ? "✅ "
                        : "⬜ "}
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
                {errors[field.name] && (
                  <Text style={styles.error}>{errors[field.name].message}</Text>
                )}
              </View>
            )}
          />
        );

      /** 🔸 ToggleGroup (single / multiple) */
      case "ToggleGroup":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value } }) => (
              <View style={styles.field}>
                <View style={styles.toggleGroup}>
                  <Text style={styles.label}>{field.label}</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                    {field.options?.map((opt) => {
                      const isSelected =
                        field.type === "multiple"
                          ? Array.isArray(value) && value.includes(opt.value)
                          : value === opt.value;
                      return (
                        <TouchableOpacity
                          key={opt.value}
                          style={[
                            styles.toggleBtn,
                            isSelected && styles.toggleSelected,
                          ]}
                          onPress={() => {
                            if (field.type === "multiple") {
                              let newVal = Array.isArray(value)
                                ? [...value]
                                : [];
                              if (isSelected) {
                                newVal = newVal.filter((v) => v !== opt.value);
                              } else {
                                newVal.push(opt.value);
                              }
                              onChange(newVal);
                            } else {
                              onChange(opt.value);
                            }
                          }}
                        >
                          <Text
                            style={[{ color: isSelected ? "#000" : "#FFFFFF" }]}
                          >
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
                {errors[field.name] && (
                  <Text style={styles.error}>{errors[field.name].message}</Text>
                )}
              </View>
            )}
          />
        );

      /** 🔸 DatePicker */
      case "DatePicker":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value } }) => {
              const fieldDate = value instanceof Date ? value : new Date();
              const showPicker = datePickerStates[field.name]?.show || false;

              return (
                <View style={styles.field}>
                  <Text style={styles.label}>{field.label}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setDatePickerStates((prev) => ({
                        ...prev,
                        [field.name]: {
                          show: true,
                          date: fieldDate,
                        },
                      }));
                    }}
                  >
                    <View style={styles.dateInputContainer}>
                      <Text style={styles.dateText}>
                        {moment(fieldDate).format("Do MMM YYYY")}
                      </Text>
                      <Calendar />
                    </View>
                  </TouchableOpacity>
                  {showPicker && (
                    <View style={styles.datePickerContainer}>
                      <DateTimePicker
                        value={fieldDate}
                        mode="date"
                        display={Platform.OS === "ios" ? "spinner" : "default"}
                        onChange={(
                          _: DateTimePickerEvent,
                          selectedDate?: Date
                        ) => {
                          if (selectedDate) {
                            onChange(selectedDate);
                            setDatePickerStates((prev) => ({
                              ...prev,
                              [field.name]: {
                                show: false,
                                date: selectedDate,
                              },
                            }));
                          }
                        }}
                        is24Hour={true}
                        minimumDate={new Date("1900-01-01")}
                        maximumDate={new Date()}
                        themeVariant="dark"
                        accentColor="#FFC300"
                      />
                    </View>
                  )}
                  {errors[field.name] && (
                    <Text style={styles.error}>
                      {errors[field.name]?.message}
                    </Text>
                  )}
                </View>
              );
            }}
          />
        );

      /** 🔸 Slider */
      case "Slider":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value } }) => {
              const minValue = field.min || 0;
              const maxValue = field.max || 20000;
              const stepValue = field.step || 1;
              const formatPrice = (val: number) =>
                `${Config.IS_LIVE === "true" ? "$" : "৳"}${val}`;

              return (
                <View style={styles.field}>
                  <Text style={styles.label}>{field.label}</Text>

                  <View style={styles.sliderValueContainer}>
                    <Text style={styles.sliderMinMaxLabel}>Min</Text>
                    <View style={styles.sliderValueBox}>
                      <Text style={styles.sliderValueText}>
                        {formatPrice(value)}
                      </Text>
                    </View>
                    <Text style={styles.sliderDash}>—</Text>
                    <Text style={styles.sliderMinMaxLabel}>Max</Text>
                    <View style={styles.sliderValueBox}>
                      <Text style={styles.sliderValueText}>
                        {formatPrice(maxValue)}
                      </Text>
                    </View>
                  </View>

                  <Slider
                    value={value}
                    animateTransitions
                    onValueChange={(values: number | number[]) => {
                      const newValue = Array.isArray(values)
                        ? values[0]
                        : values;
                      onChange(newValue);
                    }}
                    minimumValue={minValue}
                    maximumValue={maxValue}
                    step={stepValue}
                    minimumTrackTintColor="#C29C2A"
                    maximumTrackTintColor="#676869"
                    thumbTintColor="#FFBF00"
                    trackStyle={styles.sliderTrack}
                    renderThumbComponent={() => <Thumb />}
                  />

                  {errors[field.name] && (
                    <Text style={styles.error}>
                      {errors[field.name]?.message}
                    </Text>
                  )}
                </View>
              );
            }}
          />
        );

      /** 🔸 File Upload */
      case "FileUpload":
        return (
          <Controller
            key={field.id}
            control={control}
            name={field.name}
            render={({ field: { onChange, value } }) => (
              <View style={styles.field}>
                <Text style={styles.label}>{field.label}</Text>
                {field.description && (
                  <Text style={styles.description}>{field.description}</Text>
                )}
                <View style={styles.fileUploadContainer}>
                  <TouchableOpacity
                    style={styles.fileUploadButton}
                    onPress={() =>
                      handleFilePick(
                        onChange,
                        control._options?.context?.trigger || trigger,
                        field.name
                      )
                    }
                  >
                    <View style={gutters.marginTop_10}>
                      <Upload height={20} width={20} color="white" />
                    </View>
                    <Text style={styles.chooseText}>Choose file</Text>
                    <Text style={styles.subText}>
                      Max 10MB • image/*, application/pdf,.doc,.docx
                    </Text>
                  </TouchableOpacity>
                </View>
                {value && (
                  <View style={styles.selectedFileContainer}>
                    <Text style={styles.selectedFileText}>
                      ✓{" "}
                      {value?.name ||
                        value?.uri?.split("/").pop() ||
                        "File selected"}
                    </Text>
                  </View>
                )}{" "}
                {errors[field.name] && (
                  <Text style={styles.error}>
                    {errors[field.name]?.message}
                  </Text>
                )}
              </View>
            )}
          />
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {fields.map((f) => renderField(f))}
      <Button
        title="Submit"
        onPress={handleSubmit(onSubmit)}
        loading={loaading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#131313",
    borderRadius: 20,
  },

  // Headings
  h1: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 12,
  },
  h2: {
    fontSize: 22,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 10,
  },
  h3: {
    fontSize: 18,
    fontWeight: "500",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  p: {
    fontSize: 16,
    color: "#999",
    marginBottom: 8,
  },
  dash: {
    position: "absolute",
    width: 20,
    height: 2,
    backgroundColor: "#676869",
    top: "50%",
    marginLeft: 12,
  },
  separator: {
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
    marginVertical: 16,
  },

  // Form Field Wrapper
  field: {
    marginBottom: 20,
  },
  ceckbxLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: -0.3,
  },
  label: {
    color: "#FFFFFF",
    marginBottom: 10,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: -0.3,
  },
  simplelabel: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: -0.3,
  },
  description: {
    color: "#999",
    fontSize: 12,
    marginBottom: 8,
    letterSpacing: -0.3,
  },

  input: {
    backgroundColor: "#1F1F1F",
    borderWidth: 1,
    borderColor: "#676869",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  otpInputFilled: {
    borderColor: "#FFC107",
  },
  textarea: {
    height: 100,
    textAlignVertical: "top",
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
  },
  error: {
    color: "#e63946",
    marginTop: 6,
    fontSize: 13,
  },

  // Date Picker Styles
  dateInputContainer: {
    borderWidth: 1,
    borderColor: "#676869",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1F1F1F",
  },
  dateText: {
    color: "white",
    fontSize: 14,
    fontWeight: "400",
    letterSpacing: -0.3,
  },
  datePickerContainer: {
    backgroundColor: "#2C2C2E",
    borderRadius: 10,
    marginTop: 10,
  },

  // Checkbox
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: "#888",
    marginRight: 10,
    borderRadius: 4,
  },
  checked: {
    backgroundColor: "#FFBF00",
    borderColor: "#FFBF00",
  },

  // Switch
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1F1F1F",
    padding: 12,
    borderRadius: 10,
    borderColor: "#676869",
  },

  // Radio Buttons
  radioGroup: {
    marginBottom: 0,
  },
  radioOption: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    backgroundColor: "#1F1F1F",
    padding: 12,
    borderRadius: 10,
    borderColor: "#676869",
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#888",
    marginRight: 10,
  },
  radioSelected: {
    backgroundColor: "#FFBF00",
    borderColor: "#FFBF00",
  },

  // Multi Select
  multiSelectOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1F1F1F",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,

    borderColor: "#676869",
  },

  // Toggle Group
  toggleGroup: {
    marginBottom: 0,
  },
  toggleBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#676869",
    margin: 4,
    backgroundColor: "#1F1F1F",
  },
  toggleSelected: {
    backgroundColor: "#FFBF00",
    borderColor: "#FFBF00",
  },

  // File Upload
  fileUploadContainer: {
    flexDirection: "row",
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "gold",
    borderStyle: "dashed",
    borderRadius: 8,
    // padding: 10,
    alignItems: "center",

    backgroundColor: "#1F1F1F",
  },
  fileUploadButton: {
    flex: 1,
    alignItems: "center",
    borderRadius: 10,
    paddingBottom: 10,
  },
  fileUploadButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  chooseText: {
    color: "#fff",
    fontSize: 16,
    marginTop: 5,
    fontWeight: "600",
  },
  subText: {
    color: "#aaa",
    fontSize: 12,
    marginTop: 5,
    textAlign: "center",
  },

  selectedFileContainer: {
    backgroundColor: "#2C2C2E",
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  selectedFileText: {
    color: "#4CAF50",
    fontSize: 13,
  },

  // Slider Styles
  sliderValueContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  sliderMinMaxLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginRight: 10,
  },
  sliderValueBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#676869",
    backgroundColor: "#1F1F1F",
    padding: 10,
    textAlign: "center",
    borderRadius: 8,
  },
  sliderValueText: {
    color: "white",
    textAlign: "center",
    fontSize: 14,
  },
  sliderDash: {
    color: "white",
    marginHorizontal: 10,
  },
  sliderTrack: {
    height: 6,
  },

  // Submit Button
  submitButton: {
    marginTop: 20,
    backgroundColor: "#FFBF00",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  submitText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "600",
  },
  inputContainer: {
    position: "relative",
    marginHorizontal: 5,
  },
  otpInput: {
    width: width * 0.12,
    height: height * 0.07,
    borderRadius: 12,
    backgroundColor: "#212121",
    color: "#FFBF00",
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    borderWidth: 1,
    borderColor: "#676869",
    fontFamily: getFontFamily("semiBold"),
    lineHeight: 35,
  },
});

export default DynamicForm;
