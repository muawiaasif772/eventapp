import api from "@/config/apiConfig";

export const getEventsApi = async (payload: any) => {
  try {
    const {
      min_price,
      max_price,
      city_id,
      search = "",
      time_frame_start,
      time_frame_end,
    } = payload;
    let queryParams = new URLSearchParams();

    // Optional filters
    if (min_price) queryParams.append("min_ticket_price", min_price);
    if (max_price) queryParams.append("max_ticket_price", max_price);
    if (city_id) queryParams.append("city_id", city_id);
    if (search) queryParams.append("q", search);
    if (time_frame_start)
      queryParams.append("time_frame_start", time_frame_start);
    if (time_frame_end) queryParams.append("time_frame_end", time_frame_end);

    const endpoint = `/events/public?${queryParams.toString()}`;

    const response = await api.get(endpoint);

    const events = response.data?.data || [];

    // Initialize filtered categories
    const isFeatured: any[] = [];
    const upcomingEvents: any[] = [];
    const ongoingEvents: any[] = [];
    const pastEvents: any[] = [];

    // Filtering logic
    events.forEach((event: any) => {
      if (event.is_featured === true) {
        isFeatured.push(event);
      } else {
        switch (event.event_time_status) {
          case "upcoming":
            upcomingEvents.push(event);
            break;
          case "ongoing":
            ongoingEvents.push(event);
            break;
          case "past":
            pastEvents.push(event);
            break;
        }
      }
    });

    // Return structured response
    return {
      raw: response.data,
      isFeatured,
      upcomingEvents,
      ongoingEvents,
      pastEvents,
    };
  } catch (error: any) {
    throw error;
  }
};

export const getEventsByLocationApi = async (payload: any) => {
  try {
    const { limit, city_id, page } = payload;

    const withoutValueApi = `/events/public?list_type=ongoing_and_upcoming&is_featured=${false}`;
    const response = api.get(withoutValueApi);

    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const getSearchEventsByLocationApi = async (payload: any) => {
  try {
    const withoutValueApi = `/events/public?page=1&limit=5000&list_type=ongoing_and_upcoming&is_featured=${false}&q=${payload}`;
    const response = api.get(withoutValueApi);

    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};
export const getSingleEventApi = async (id: number) => {
  try {
    const response = api.get(`/events/public/${id}`);
    return (await response).data?.data;
  } catch (error: any) {
    throw error;
  }
};

export const getEventCitiesApi = async () => {
  try {
    const response = api.get(`/event-cities`);
    return (await response).data?.data;
  } catch (error: any) {
    throw error;
  }
};

export const postProtectedEventApi = async (payload: any) => {
  try {
    const response = api.post("/events/event-unlock", payload);

    return (await response).data?.data;
  } catch (error: any) {
    throw error;
  }
};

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

export const getEventRsvpApi = async (id: number) => {
  try {
    const response = api.get(`/events/rsvp/${id}`);
    return (await response).data?.data;
  } catch (error: any) {
    throw error;
  }
};
