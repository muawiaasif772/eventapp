import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import PhoneInput from "react-native-international-phone-number";

interface PhoneNumberInputProps {
  value: string;
  onChangePhoneNumber: (phone: string) => void;
  selectedCountry: string;
  onChangeSelectedCountry: (country: string) => void;
  error?: string;
  placeholder?: string;
}

const PhoneNumberInput: React.FC<PhoneNumberInputProps> = ({
  value,
  onChangePhoneNumber,
  selectedCountry,
  onChangeSelectedCountry,
  error,
  placeholder,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={{ marginBottom: 10 }}>
      <PhoneInput
        value={value}
        onChangePhoneNumber={onChangePhoneNumber}
        selectedCountry={selectedCountry}
        placeholder={placeholder}
        placeholderTextColor="#8A8A8A"
        onChangeSelectedCountry={onChangeSelectedCountry}
        showOnly={["BD", "CA", "AU", "US", "PK"]}
        defaultCountry="BD"
        theme="dark"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        phoneInputStyles={{
          container: isFocused
            ? styles?.containerActiveInput
            : styles.containerInput,
          flagContainer: styles.flagContainer,
          caret: styles.caretStyle,
          divider: styles.dividerStyle,
          callingCode: styles.callingCodeStyle,
          input: styles.inputStyle,
        }}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  errorText: {
    color: "#FF6B6B",
    fontSize: 14,
    // marginTop: 5,
  },
  containerInput: {
    backgroundColor: "#222222",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#676869",
    height: 58,
    borderRadius: 12,
  },
  containerActiveInput: {
    backgroundColor: "#222222",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#FFBF00",
    height: 58,
  },
  flagContainer: {
    backgroundColor: "#222222",
    maxWidth: "30%",
    marginLeft: 20,
  },
  caretStyle: {
    color: "#F3F3F3",
    fontSize: 16,
  },
  dividerStyle: {
    backgroundColor: "#8A8A8A",
  },
  callingCodeStyle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#8A8A8A",
  },
  inputStyle: {
    color: "#F3F3F3",
    // paddingVertical: 30,
  },
});

export default PhoneNumberInput;
