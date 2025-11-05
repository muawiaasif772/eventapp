import api from "@/config/apiConfig";

export const getNotificationsApi = async () => {
  try {
    const response = api.get("/notification");
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const readAllNotificationApi = async () => {
  try {
    const response = api.post("/notification/read-all");
    return (await response).data;
  } catch (error: any) {

    throw error;
  }
};



