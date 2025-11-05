import { showMessage } from "react-native-flash-message";

type APIError = {
  response?: {
    status: number;
    data?: any;
  };
  message?: string;
  code?: string;
};

export const errorHandler = (error: APIError) => {
  if (!error) return;

  let errorMessage = "An unexpected error occurred. Please try again.";

  // Network Error
  if (error.code === "ECONNABORTED" || error.message === "Network Error") {
    errorMessage = "No internet connection. Please check your network.";
  }
  // Server Response Error
  else if (error.response) {
    const { status, data } = error.response;

    switch (status) {
      case 400:
        errorMessage =
          data?.message || "Invalid request. Please check your input.";
        break;
      case 401:
        errorMessage = data?.message || "Unauthorized. Please login.";
        break;
      case 403:
        errorMessage =
          data?.message || "Access denied. You do not have permission.";
        break;
      case 404:
        errorMessage = data?.message || "Requested resource was not found.";
        break;
      case 500:
        errorMessage =
          data?.message ||
          "Something went wrong on the server. Please try again later.";
        break;
      default:
        errorMessage = data?.message || "An unexpected error occurred.";
    }
  }

  // Show error toast
  showMessage({
    type: "danger",
    message: "Error",
    description: errorMessage,
    floating: true,
  });

  return errorMessage;
};
