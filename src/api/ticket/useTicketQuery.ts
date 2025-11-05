import { useMutation, useQuery } from "@tanstack/react-query";
import { errorHandler } from "@/utiles/errorHandler";
import { showMessage } from "react-native-flash-message";
import { createTicketApi, getSingleTicketApi } from "./ticket";

type useTicketQuery = {
  onSuccess?: (data: any) => void;
};

export function useTicketQuery({ onSuccess }: useTicketQuery) {
  const { mutate: createTicket, isPending: createTicketLoading } = useMutation({
    mutationFn: createTicketApi,
    mutationKey: ["createTicketApi"],
    retry: false,
    onError: (error: object) => {
      errorHandler(error);
    },
    onSuccess: (data) => {
      onSuccess && onSuccess(data);
    },
  });
  const {
    refetch: getSingleTicke,
    isLoading: isLoadingSingleTicket,
    data: singleTicketData,
  } = useQuery({
    queryKey: ["getSingleTicketApi"],
    queryFn: () => getSingleTicketApi(),
    retry: false,
    enabled: false,
  });

  return {
    getSingleTicke,
    isLoadingSingleTicket,
    singleTicketData,
    createTicket,
    createTicketLoading,
  };
}
