import api from "@/config/apiConfig";

export const postEventRsvpApi = async (payload: any) => {
  try {
    const response = await api.post(`/events/rsvp`, payload);
    return response.data;
  } catch (error: any) {
    throw error;
  }
};
export const getEventFormRsvpApi = async (id: number) => {
  try {
    const response = api.get(`forms/event/${id}/active`);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const getEventFormTicketApi = async (id: number) => {
  try {
    const response = api.get(`forms/ticket/${id}/`);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const postEventsFormApi = async (payload: any) => {
  try {
    const response = api.post("/forms/event/form/submit", payload);
    return (await response).data?.data;
  } catch (error: any) {
    throw error;
  }
};

export const postEventsFileFormApi = async (payload: any) => {
  try {
    const response = api.post("/forms/upload", payload);
    return (await response).data?.data;
  } catch (error: any) {
    throw error;
  }
};
