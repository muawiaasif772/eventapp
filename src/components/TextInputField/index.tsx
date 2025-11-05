import { Images } from "@/theme/Images";
import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  TextInputProps,
  Text,
  TouchableOpacity,
} from "react-native";
import { SvgProps } from "react-native-svg";

interface TextInputField extends TextInputProps {
  Icon?: React.FC<SvgProps>;
  error?: string;
}

const TextInputField: React.FC<TextInputField> = ({
  Icon,
  error,
  secureTextEntry = !false && undefined,
  ...props
}) => {
  const { EyeOpen, EyeClose } = Images;
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.inputWrapper, isFocused && styles.activeBorder]}>
        {Icon && <Icon width={24} height={24} style={styles.inputIcon} />}
        <TextInput
          {...props}
          style={[styles.input]}
          placeholderTextColor="#777"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={!!secureTextEntry && !isPasswordVisible}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={togglePasswordVisibility}>
            {isPasswordVisible ? (
              <EyeOpen height={22} width={22} />
            ) : (
              <EyeClose height={22} width={22} />
            )}
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#222222",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 57,
    borderColor: "#676869",
    borderWidth: 1,
  },
  activeBorder: {
    borderColor: "#FFBF00",
  },
  inputIcon: {
    marginRight: 10,
    color: "#B6B6B6",
  },
  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 16,
    height: "100%",
    paddingVertical: 0,
  },
  errorText: {
    color: "#FF6B6B",
    fontSize: 14,
    // marginTop: 5,
  },
});

export default TextInputField;
