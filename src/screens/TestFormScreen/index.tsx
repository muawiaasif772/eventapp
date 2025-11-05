import React from "react";
import { SafeAreaView, ScrollView } from "react-native";
import DynamicForm from "@/components/RsvpForm"; // Adjust path as needed
import MultiStepDynamicForm from "@/components/MultiStepDynamicForm/index.tsx";

// Paste your form structure JSON here
const testFormFields = [
  {
    id: Date.now().toString(),
    label: "Checkbox Label",
    fieldType: "Checkbox",
    name: "Checkbox-1",
  },
  {
    id: Date.now().toString(),
    label: "Pick a date",
    fieldType: "DatePicker",
    name: "DatePicker-2",
  },
  {
    id: Date.now().toString(),
    label: "Upload file",
    description: "Select a file to upload",
    acceptedFileTypes: "image/*,application/pdf,.doc,.docx",
    maxFileSize: 10,
    fieldType: "FileUpload",
    name: "FileUpload-3",
    required: true,
  },
  {
    id: Date.now().toString(),
    name: "Input-4",
    label: "Input Field",
    placeholder: "Enter your text",
    type: "text",
    fieldType: "Input",
  },
  {
    id: Date.now().toString(),
    name: "OTP-5",
    label: "One-Time Password",
    description: "Please enter the one-time password sent to your phone.",
    fieldType: "OTP",
  },
  {
    id: Date.now().toString(),
    label: "Select multiple options",
    options: [
      { value: "1", label: "Option 1" },
      { value: "2", label: "Option 2" },
      { value: "3", label: "Option 3" },
      { value: "4", label: "Option 4" },
      { value: "5", label: "Option 5" },
    ],
    fieldType: "MultiSelect",
    name: "MultiSelect-6",
  },
  {
    id: Date.now().toString(),
    name: "password",
    label: "Password Field",
    placeholder: "Enter your password",
    type: "password",
    fieldType: "Password",
    required: true,
  },
  {
    id: Date.now().toString(),
    label: "Pick one option",
    options: [
      { value: "1", label: "Option 1" },
      { value: "2", label: "Option 2" },
      { value: "3", label: "Option 3" },
    ],
    fieldType: "RadioGroup",
    name: "RadioGroup-8",
  },
  {
    id: Date.now().toString(),
    label: "Select option",
    options: [
      { value: "1", label: "Option 1" },
      { value: "2", label: "Option 2" },
      { value: "3", label: "Option 3" },
      { value: "4", label: "Option 4" },
      { value: "5", label: "Option 5" },
    ],
    fieldType: "Select",
    // name: "Select-9",
    name: "SelectMulti",
    type: "multiple", 
    required: true,
  },
  {
    id: Date.now().toString(),
    label: "Set Range",
    description: "Adjust the range by sliding.",
    min: 0,
    max: 100,
    step: 5,
    fieldType: "Slider",
    name: "Slider-10",
  },
  {
    id: Date.now().toString(),
    label: "Toggle Switch",
    description: "Turn on or off.",
    fieldType: "Switch",
    name: "Switch-11",
  },
  {
    id: Date.now().toString(),
    label: "Textarea",
    description: "A multi-line text input field",
    placeholder: "Enter your text",
    fieldType: "Textarea",
    name: "Textarea-12",
    required: true,
  },
  {
    id: Date.now().toString(),
    label: "Pick multiple days",
    type: "multiple",
    options: [
      { value: "monday", label: "Mon" },
      { value: "tuesday", label: "Tue" },
      { value: "wednesday", label: "Wed" },
      { value: "thursday", label: "Thu" },
      { value: "friday", label: "Fri" },
      { value: "saturday", label: "Sat" },
      { value: "sunday", label: "Sun" },
    ],
    fieldType: "ToggleGroup",
    name: "ToggleGroup-13",
  },
  {
    id: Date.now().toString(),
    label: "Heading 1",
    content: "Heading 1",
    static: true,
    fieldType: "H1",
    name: "H1-14",
  },
  {
    id: Date.now().toString(),
    label: "Heading 2",
    content: "Heading 2",
    static: true,
    fieldType: "H2",
    name: "H2-15",
  },
  {
    id: Date.now().toString(),
    label: "Heading 3",
    content: "Heading 3",
    static: true,
    fieldType: "H3",
    name: "H3-16",
  },
  {
    id: Date.now().toString(),
    label: "Paragraph",
    content: "E.g This is a note",
    static: true,
    fieldType: "P",
    name: "P-17",
  },
  {
    id: Date.now().toString(),
    static: true,
    fieldType: "Separator",
    name: "Separator-18",
  },
];

const multiStepFormFields = [
  {
    id: "survey-step-1",
    stepFields: [
      {
        id: "survey-personal-heading",
        name: "heading-2",
        fieldType: "H2",
        static: true,
        content: "Personal Details",
      },
      {
        id: "survey-personal-paragraph",
        name: "paragraph",
        fieldType: "P",
        static: true,
        content: "Please provide your personal details",
      },
      {
        id: "survey-first-name",
        name: "name",
        fieldType: "Input",
        placeholder: "First name",
        label: "First name",
        required: true,
        type: "firstname",
      },
      {
        id: "survey-last-name",
        name: "last-name",
        fieldType: "Input",
        placeholder: "Last name",
        label: "Last name",
        required: true,
        type: "lastname",
      },
    ],
  },
  {
    id: "survey-step-2",
    stepFields: [
      {
        name: "heading-2",
        id: "survey-contact-heading",
        fieldType: "H2",
        static: true,
        content: "Contact Information",
      },
      {
        name: "paragraph",
        id: "survey-contact-paragraph",
        fieldType: "P",
        static: true,
        content: "Please provide your contact information",
      },
      {
        name: "your-email",
        id: "survey-contact-email",
        fieldType: "Input",
        label: "Your Email",
        type: "email",
        required: true,
        placeholder: "Enter your email",
      },
      {
        name: "phone",
        id: "survey-contact-phone",
        fieldType: "Input",
        label: "Phone Number",
        type: "phone",
        placeholder: "Enter your phone number",
        required: true,
      },
    ],
  },
  {
    id: "survey-step-3",
    stepFields: [
      {
        name: "step-2",
        id: "survey-preferences-heading",
        fieldType: "H2",
        static: true,
        content: "Your Preferences",
      },
      {
        id: "survey-preferences-toggle",
        name: "preferences",
        fieldType: "ToggleGroup",
        type: "multiple",
        label: "Tell us about your interests and preferences.",
        options: [
          {
            label: "Technology",
            value: "technology",
          },
          {
            label: "Business",
            value: "Business",
          },
          {
            label: "Health",
            value: "Health",
          },
          {
            label: "Science",
            value: "Science",
          },
        ],
      },
      {
        id: "survey-preferences-comment",
        name: "Comment",
        fieldType: "Textarea",
        placeholder: "Share your feedback",
        label: "Feedback Comment",
      },
    ],
  },
];

const TestFormScreen = () => {
  const extractFormData = (data: any) => {
    if (data?.form_structure?.steps) return data.form_structure.steps;
    if (data?.form_structure?.form_structure)
      return data.form_structure.form_structure;
    if (Array.isArray(data)) return data;
    return [];
  };
  const parsedData = extractFormData(testFormFields);
  const isSurveyForm =
    Array.isArray(parsedData) &&
    parsedData.length > 0 &&
    parsedData[0].stepFields !== undefined;

  return (
    <SafeAreaView style={{ flex: 1, marginTop: 200 }}>
      <ScrollView>
        {isSurveyForm ? (
          <MultiStepDynamicForm steps={parsedData} />
        ) : (
          <DynamicForm fields={parsedData} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default TestFormScreen;
