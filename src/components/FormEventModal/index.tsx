import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useTranslation } from "react-i18next";
import MultiStepDynamicForm from "../MultiStepDynamicForm";
import DynamicForm from "../RsvpForm";
import { useTheme } from "@/theme";
import { useEventFormQuery } from "@/api/eventForms/useEventFormQuery";
import { showMessage } from "react-native-flash-message";
import { useDispatch } from "react-redux";
import { setFormData } from "@/redux/auth/reducer";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import layout from "@/theme/layout";
import EventHeader from "../EventHeader";
import { Images } from "@/theme/Images";

const { width, height } = Dimensions.get("window");

interface Props {
  visible: boolean;
  onClose: (data: any) => void;
  rsvpFormData?: any;
  isTickeyForm?: boolean;
}

const FormEventModal: React.FC<Props> = ({
  visible,
  onClose,
  rsvpFormData,
  isTickeyForm = false,
}) => {
  const { t } = useTranslation();
  const { gutters } = useTheme();
  const dispatch = useDispatch();
  const { LeftArrow } = Images;

  const onSuccess = () => {
    onClose(null);
    showMessage({
      type: "success",
      message: "Form submitted successfully!",
      floating: true,
    });
  };
  const {
    postEventFormSubmit,
    isLoadingEventForm,
    postEventFormFileSubmit,
    isLoadingEventFileForm,
  } = useEventFormQuery({
    onSuccess,
  });

  const handleSubmit = async (data) => {
    // Separate files vs other data
    const fileResponses = data.filter(
      (item) => typeof item.value === "object" && item.value?.uri
    );
    const normalResponses = data.filter(
      (item) => !(typeof item.value === "object" && item.value?.uri)
    );

    // Common payload for non-file submission
    const payload = {
      event_id: rsvpFormData?.event_id,
      form_id: rsvpFormData?._id,
      ticket_id: isTickeyForm ? rsvpFormData?.ticket_id : "",
      order_id: "",
      responses: normalResponses,
    };

    if (isTickeyForm) {
      const TicketPayload = {
        event_id: rsvpFormData?.event_id,
        form_id: rsvpFormData?._id,
        ticket_id: isTickeyForm ? rsvpFormData?.ticket_id : "",
        order_id: "",
        responses: data,
      };
      // keep your ticket-specific flow
      dispatch(setFormData(TicketPayload));
      onClose(null);
      return;
    } else {
      try {
        const apiCalls = [];

        // 1️⃣ File upload API (form_file_url)
        if (fileResponses.length > 0) {
          const formData = new FormData();

          // append each file using backend key form_file_url
          fileResponses.forEach((fileItem) => {
            const file = fileItem.value;
            formData.append("form_file_url", {
              uri: file.uri,
              name: file.name,
              type: file.type,
            });
          });

          // include related form metadata if needed by backend
          formData.append("event_id", rsvpFormData?.event_id);
          formData.append("form_id", rsvpFormData?._id);
          if (isTickeyForm && rsvpFormData?.ticket_id) {
            formData.append("ticket_id", rsvpFormData.ticket_id);
          }

          apiCalls.push(postEventFormFileSubmit(formData)); // 👈 your upload API
        }

        // 2️⃣ Regular form submission API
        if (normalResponses.length > 0) {
          apiCalls.push(postEventFormSubmit(payload)); // 👈 your main API
        }

        // 3️⃣ Run both together (if both exist)
        if (apiCalls.length > 0) {
          const [fileRes, formRes] = await Promise.all(apiCalls);
        }
      } catch (error) {
        showMessage({
          message: "Something went wrong. Please try again.",
          type: "danger",
        });
      }
    }
  };
  const extractFormData = (data: any) => {
    if (data?.form_structure?.steps) return data.form_structure.steps;
    if (data?.form_structure?.form_structure)
      return data.form_structure.form_structure;
    if (data?.form_structure) return data.form_structure;
    if (Array.isArray(data)) return data;
    return [];
  };
  const parsedData = extractFormData(rsvpFormData);

  const isSurveyForm =
    Array.isArray(parsedData) &&
    parsedData.length > 0 &&
    parsedData[0].stepFields !== undefined;

  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={() => onClose(isTickeyForm)}
      statusBarTranslucent={true}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.headerContainer}>
          <View style={styles.backButton}>
            <TouchableOpacity
              onPress={() => onClose(isTickeyForm)}
              style={styles.backStyle}
            >
              <LeftArrow height={20.43} width={12} />
            </TouchableOpacity>
          </View>
          <View style={[styles.headerTitleContainer]}>
            <Text style={styles.headerTitle}>{"Form submit"}</Text>
          </View>
          <View style={[layout.flex_1]}></View>
        </View>
        <KeyboardAvoidingView behavior={"padding"}>
          <View style={styles.modalContainer}>
            <View style={[gutters.marginVertical_10]}>
              <KeyboardAwareScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={[layout.flexGrow]}
                showsVerticalScrollIndicator={false}
              >
                {isSurveyForm ? (
                  <MultiStepDynamicForm
                    steps={parsedData}
                    loaading={isLoadingEventForm}
                    onFormSubmit={handleSubmit}
                  />
                ) : (
                  <DynamicForm
                    fields={parsedData}
                    loaading={isLoadingEventForm || isLoadingEventFileForm}
                    onFormSubmit={handleSubmit}
                  />
                )}
              </KeyboardAwareScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  headerTitleContainer: {
    flex: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    // maxHeight: height,
    paddingVertical: 80,
  },
  modalContainer: {
    width: width,
    backgroundColor: "#131313",
    // borderRadius: 20,
    paddingHorizontal: 5,
    position: "relative",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  closeButton: {
    position: "absolute",
    top: 6,
    right: 10,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 20,
    color: "red",
    fontWeight: "bold",
  },
  modalContent: {
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 15,
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: 16,
    color: "#CCCCCC",
    textAlign: "center",
    marginBottom: 30,
  },
  passwordFormContainer: {
    width: "100%",
    marginBottom: 10,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 15,
  },
  modalButton: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#666666",
  },
  submitButton: {
    backgroundColor: "#FFD700",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
  },
  backButton: {
    paddingVertical: 5,
    flex: 1,
    alignItems: "flex-start",
  },
  backStyle: {
    paddingHorizontal: 5,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    flex: 1,
    lineHeight: 28,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    paddingHorizontal: 20,
    backgroundColor: "#131313",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    // borderRadius: 20,
  },
});

export default FormEventModal;
