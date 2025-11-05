import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";

import { errorHandler } from "@/utiles/errorHandler";
import {
  getEventCitiesApi,
  getEventsApi,
  getEventsByLocationApi,
  getSearchEventsByLocationApi,
  getSingleEventApi,
  postProtectedEventApi,
  postEventRsvpApi,
} from "./events";

type useEventsQuery = {
  limit?: number;
  min_price?: number;
  max_price?: number;
  type?: string;
  id?: any;
  city_id?: any;
  search?: string;
  searchEvent?: string;
  time_frame_start?: string;
  time_frame_end?: string;
  onSuccess?: (data: any) => void;
};

export function useEventsQuery({
  limit = 10,
  min_price = 0,
  max_price = 0,
  type = "",
  id,
  city_id,
  search = "",
  searchEvent = "",
  time_frame_start,
  time_frame_end,
  onSuccess,
}: useEventsQuery) {
  const {
    isError,
    refetch: getFeaturedEvents,
    fetchNextPage: getNextFeaturedEvents,
    hasNextPage: hasFeaturedEvents,
    isFetchingNextPage: loadingMoreFeaturedEvents,
    isLoading,
    data: allFeaturedEventsData,
  } = useInfiniteQuery({
    queryKey: [
      "getFeaturedEventsApi",
      limit,
      min_price,
      max_price,
      time_frame_end,
      time_frame_start,
      type,
      city_id,
      // search,
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getEventsApi({
        page: pageParam,
        limit,
        min_price,
        max_price,
        city_id,
        time_frame_end,
        time_frame_start,
        type,
        search,
      }),
    getNextPageParam: (lastPage) => {
      return lastPage?.next ? lastPage?.next : undefined;
    },
    retry: false,
    enabled: false,
  });

  const {
    refetch: getUpcomingEvents,
    fetchNextPage: getNextUpcomingEvents,
    hasNextPage: hasUpcomingEvents,
    isFetchingNextPage: loadingMoreUpcomingEvents,
    isLoading: isLoadingUpcomingEvents,
    data: upcomingEventsData,
  } = useInfiniteQuery({
    queryKey: [
      "getUpcomingEventsApi",
      limit,
      min_price,
      max_price,
      city_id,
      time_frame_start,
      time_frame_end,
      // search,
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getEventsApi({
        page: pageParam,
        limit,
        min_price,
        max_price,
        time_frame_start,
        time_frame_end,
        city_id,
        type: "upcoming",
        search,
      }),
    getNextPageParam: (lastPage) => {
      return lastPage?.next ? lastPage?.next : undefined;
    },
    retry: false,
    enabled: false,
  });

  const {
    refetch: getOngoingEvents,
    fetchNextPage: getNextOngoingEvents,
    hasNextPage: hasOngoingEvents,
    isFetchingNextPage: loadingMoreOngoingEvents,
    isLoading: isLoadingOngoingEvents,
    data: ongoingEventsData,
  } = useInfiniteQuery({
    queryKey: [
      "getOngoingEventsApi",
      limit,
      min_price,
      max_price,
      city_id,
      time_frame_start,
      time_frame_end,
      // search,
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getEventsApi({
        page: pageParam,
        limit,
        min_price,
        max_price,
        city_id,
        time_frame_start,
        time_frame_end,
        type: "ongoing",
        search,
      }),
    getNextPageParam: (lastPage) => {
      return lastPage?.next ? lastPage?.next : undefined;
    },
    retry: false,
    enabled: false,
  });

  const {
    refetch: getPastEvents,
    fetchNextPage: getNextPastEvents,
    hasNextPage: hasPastEvents,
    isFetchingNextPage: loadingMorePastEvents,
    isLoading: isLoadingPastEvents,
    data: pastEventsData,
  } = useInfiniteQuery({
    queryKey: [
      "getPastEventsApi",
      limit,
      min_price,
      max_price,
      city_id,
      time_frame_start,
      time_frame_end,
      // search,
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getEventsApi({
        page: pageParam,
        limit,
        min_price,
        max_price,
        city_id,
        time_frame_start,
        time_frame_end,
        type: "past",
        search,
      }),
    getNextPageParam: (lastPage) => {
      return lastPage?.next ? lastPage?.next : undefined;
    },
    retry: false,
    enabled: false,
  });

  const {
    refetch: getEventsByLocation,
    fetchNextPage: getNextGetEventsByLocation,
    hasNextPage: hasGetEventsByLocation,
    isFetchingNextPage: loadingMoreGetEventsByLocation,
    isLoading: isLoadingGetEventsByLocation,
    data: eventsByLocationData,
  } = useInfiniteQuery({
    queryKey: ["getEventsByLocationApi", limit, city_id],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getEventsByLocationApi({
        page: pageParam,
        limit,
        city_id,
      }),
    getNextPageParam: (lastPage) => {
      return lastPage?.next ? lastPage?.next : undefined;
    },
    retry: false,
    enabled: false,
  });

  const {
    refetch: getSingleEvent,
    isLoading: isLoadingSingleEvent,
    data: singleEventData,
  } = useQuery({
    queryKey: ["getSingleEventApi", id],
    queryFn: () => getSingleEventApi(id),
    retry: false,
    enabled: false,
  });

  const {
    refetch: getSearchEventsByLocation,
    isLoading: isLoadingSearchSingleEvent,
    data: getSearchEventsByLocationData,
  } = useQuery({
    queryKey: ["getSearchEventsByLocationApi", searchEvent],
    queryFn: () => getSearchEventsByLocationApi(searchEvent),
    retry: false,
    enabled: false,
  });

  const {
    refetch: getEventCities,
    isLoading: isLoadingEventCitiesApi,
    data: eventCitiesData,
  } = useQuery({
    queryKey: ["getEventCitiesApi"],
    queryFn: () => getEventCitiesApi(),
    retry: false,
    enabled: false,
  });

  const {
    refetch: getEvents,
    isLoading: isLoadingEventApi,
    data: eventData,
  } = useQuery({
    queryKey: [
      "getEventApi",
      limit,
      min_price,
      max_price,
      city_id,
      time_frame_start,
      time_frame_end,
    ],
    queryFn: () =>
      getEventsApi({
        min_price,
        max_price,
        city_id,
        time_frame_start,
        time_frame_end,
        search,
      }),
    retry: false,
    enabled: false,
  });

  const {
    refetch: getExploreEvents,
    isLoading: isLoadingExploreEvents,
    data: exploreEventsData,
  } = useQuery({
    queryKey: [
      "getExploreEventsApi",
      limit,
      min_price,
      max_price,
      city_id,
      time_frame_start,
      time_frame_end,
    ],
    queryFn: () =>
      getEventsApi({
        min_price,
        max_price,
        city_id,
        time_frame_start,
        time_frame_end,
        search,
      }),
    retry: false,
    enabled: false,
  });

  const { mutate: postProtectedEvent, isPending: isLoadingProtectedEvent } =
    useMutation({
      mutationFn: postProtectedEventApi,
      mutationKey: ["postProtectedEventApi"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
      },
      onSuccess: (data) => {
        onSuccess && onSuccess(data);
      },
    });

  const { mutate: postEventRsvp, isPending: isLoadingEventRsvp } = useMutation({
    mutationFn: postEventRsvpApi,
    mutationKey: ["postEventRsvpApi"],
    retry: false,
    onError: (error: object) => {
      errorHandler(error);
    },
    onSuccess: (data) => {
      onSuccess && onSuccess(data);
    },
  });
  return {
    allFeaturedEventsData,
    getFeaturedEvents,
    isLoading,
    loadingMoreFeaturedEvents,
    getSingleEvent,
    isLoadingSingleEvent,
    singleEventData,

    getOngoingEvents,
    isLoadingOngoingEvents,
    ongoingEventsData,
    getNextOngoingEvents,
    hasOngoingEvents,
    loadingMoreOngoingEvents,

    getUpcomingEvents,
    isLoadingUpcomingEvents,
    upcomingEventsData,
    getNextUpcomingEvents,
    hasUpcomingEvents,
    loadingMoreUpcomingEvents,

    getPastEvents,
    getNextPastEvents,
    hasPastEvents,
    loadingMorePastEvents,
    isLoadingPastEvents,
    pastEventsData,

    getEventCities,
    isLoadingEventCitiesApi,
    eventCitiesData,

    getEventsByLocation,
    getNextGetEventsByLocation,
    hasGetEventsByLocation,
    loadingMoreGetEventsByLocation,
    isLoadingGetEventsByLocation,
    eventsByLocationData,
    isLoadingEventRsvp,

    getSearchEventsByLocation,
    isLoadingSearchSingleEvent,
    getSearchEventsByLocationData,
    postProtectedEvent,
    isLoadingProtectedEvent,

    postEventRsvp,
    getEvents,
    isLoadingEventApi,
    eventData,
    getExploreEvents,
    isLoadingExploreEvents,
    exploreEventsData,
  };
}
