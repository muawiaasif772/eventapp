import api from "@/config/apiConfig";

export const createTicketApi = async (payload: object) => {
  try {
    const response = api.post("/tickets", payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const getSingleTicketApi = async (id: any) => {
  try {
    const response = api.get(`/tickets/${id}`);
    return (await response).data?.data;
  } catch (error: any) {
    throw error;
  }
};
