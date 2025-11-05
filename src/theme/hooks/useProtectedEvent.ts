// hooks/useProtectedEvent.ts

import { useState } from "react";
import { Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useSelector } from "react-redux";
import { useEventsQuery } from "@/api/events/useEventsQuery";

const schema = yup.object({
  password: yup
     .string() 
     .required("Password is required")
});

export const useProtectedEvent = (event: any) => {
  const navigation = useNavigation();
  const accessToken = useSelector((state: any) => state.login.accessToken);
  const [isModalVisible, setModalVisible] = useState(false);

  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { password: "" },
  });
const handleModalClose = () => {
  setModalVisible(false);
  reset(); // Clears form state including errors
};
  const onSuccess = () => {
    setModalVisible(false);
    reset();
    navigation.navigate("EventDetails", { id: event?.id });
  };

  const { postProtectedEvent, isLoadingProtectedEvent } = useEventsQuery({
    onSuccess,
  });

  const handleProtectedPress = () => {
    if (!accessToken) {
      navigation.navigate("Login");
    } else if (event?.is_password_protected) {
      setModalVisible(true);
    } else {
      navigation.navigate("EventDetails", { id: event.id });
    }
  };

  const handlePasswordSubmit = (data: { password: string }) => {
    if (data.password.trim()) {
      const payload = {
        event_id: event?.id,
        event_password: data.password.trim(),
      };
      postProtectedEvent?.(payload);
    } else {
      Alert.alert("Error", "Password is required");
    }
  };

  return {
    isModalVisible,
    control,
    errors,
    handleSubmit,
    handlePasswordSubmit,
    handleProtectedPress,
    isLoadingProtectedEvent,
    handleModalClose
    
  };
};
