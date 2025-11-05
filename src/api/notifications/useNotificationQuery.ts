import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import {
  getNotificationsApi,
  readAllNotificationApi
} from "@/api/notifications/notifications";
import { errorHandler } from "@/utiles/errorHandler";


type useNotificationQuery = {
  onReadSuccess?: (data: any) => void;

};

export function useNotificationQuery({
  onReadSuccess,

}: useNotificationQuery) {
  const {
    mutate: readAllNotification,
    isPending: isReadAllNotification,
    data: readAllNotificationData,
    isError: isErrorLogin,
    error,
  } = useMutation({
    mutationFn: readAllNotificationApi,
    mutationKey: ["readAllNotificationApi"],
    retry: false,
    onError: (error: object) => {
      errorHandler(error);
    },
    onSuccess: (data) => {
      onReadSuccess && onReadSuccess(data);
      getNotifications();

    },
  });


  const {
    refetch: getNotifications,
    isLoading: isLoadingNotifications,
    data: notificationsData,
  } = useQuery({
    queryKey: ["getSingleEventApi"],
    queryFn: getNotificationsApi,
    retry: false,
    enabled: false,
  });
  return {
    getNotifications,
    isLoadingNotifications,
    notificationsData,
    readAllNotification,
    isReadAllNotification,
    readAllNotificationData,

  };
}
