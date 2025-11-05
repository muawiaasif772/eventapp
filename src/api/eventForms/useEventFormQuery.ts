import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";

import { errorHandler } from "@/utiles/errorHandler";
import {
  getEventFormRsvpApi,
  getEventFormTicketApi,
  postEventsFileFormApi,
  postEventsFormApi,
} from "./eventForms";

type useEventFormQuery = {
  id?: any;
  onSuccess?: (data: any) => void;
};

export function useEventFormQuery({ id, onSuccess }: useEventFormQuery) {
  const {
    refetch: getEventFormRsvp,
    isLoading: isLoadingRsvpeventForm,
    data: rsvpFormData,
  } = useQuery({
    queryKey: ["getEventFormRsvpApi", id],
    queryFn: () => getEventFormRsvpApi(id),
    retry: false,
    enabled: false,
  });

  const {
    refetch: getEventFormTicket,
    isLoading: isLoadingTicketeventForm,
    data: ticketFormData,
  } = useQuery({
    queryKey: ["getEventFormTicketApi", id],
    queryFn: () => getEventFormTicketApi(id),
    retry: false,
    enabled: false,
  });

  const { mutate: postEventFormSubmit, isPending: isLoadingEventForm } =
    useMutation({
      mutationFn: postEventsFormApi,
      mutationKey: ["postEventsFormApi"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
      },
      onSuccess: (data) => {
        onSuccess && onSuccess(data);
      },
    });

  const { mutate: postEventFormFileSubmit, isPending: isLoadingEventFileForm } =
    useMutation({
      mutationFn: postEventsFileFormApi,
      mutationKey: ["postEventsFileFormApi"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
      },
      onSuccess: (data) => {
        // onSuccess && onSuccess(data);
      },
    });

  return {
    getEventFormRsvp,
    isLoadingRsvpeventForm,
    rsvpFormData,

    postEventFormSubmit,
    isLoadingEventForm,
    getEventFormTicket,
    isLoadingTicketeventForm,
    ticketFormData,
    postEventFormFileSubmit,
    isLoadingEventFileForm,
  };
}
