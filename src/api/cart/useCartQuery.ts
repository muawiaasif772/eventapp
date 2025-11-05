import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { errorHandler } from "@/utiles/errorHandler";
import { showMessage } from "react-native-flash-message";
import {
  addCartReservationApi,
  addToCartApi,
  cartTicketsOrderApi,
  clearCartReservationApi,
  deleteCartTicketsApi,
  getCartApi,
  getPaymentMethodsApi,
} from "./cart";

type useCartQuery = {
  onSuccess?: (data: any) => void;
  onSuccessRes?: (data: any) => void;
  onSuccesOrdersRes?: (data: any) => void;
  onErrorOrdersRes?: (data: any) => void;
};

export function useCartQuery({
  onSuccess,
  onSuccessRes,
  onSuccesOrdersRes,
  onErrorOrdersRes,
}: useCartQuery) {
  const { mutate: addToCart, isPending: isLoading } = useMutation({
    mutationFn: addToCartApi,
    mutationKey: ["addToCartApi"],
    retry: false,
    onError: (error: object) => {
      errorHandler(error);
    },
    onSuccess: (data) => {
      onSuccess && onSuccess(data);
      setTimeout(() => {
        showMessage({
          type: "success",
          message: "Success",
          description: "Ticket added to cart successful!",
          floating: true,
        });
      }, 250);
    },
  });

  const { mutate: deleteCartTickets, isPending: isLoadingDelete } = useMutation(
    {
      mutationFn: deleteCartTicketsApi,
      mutationKey: ["deleteCartTicketsApi"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
      },
      onSuccess: (data) => {
        onSuccess && onSuccess(data);
        showMessage({
          type: "success",
          message: "Success",
          description: "Tickets deleted from cart successful!",
          floating: true,
        });
      },
    }
  );

  const {
    refetch: getCarts,
    isLoading: isLoadingCarts,
    data: allCartsData,
  } = useQuery({
    queryKey: ["getCartApi"],
    queryFn: getCartApi,
    retry: false,
    enabled: false,
  });

  const { mutate: addCartReservation, isPending: isReservationLoading } =
    useMutation({
      mutationFn: addCartReservationApi,
      mutationKey: ["addCartReservationApi"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
        // clearCartReservation({ action: "cancel" });
      },
      onSuccess: (data) => {
        onSuccessRes && onSuccessRes(data);
        // clearCartReservation({ action: "complete" });
        setTimeout(() => {
          showMessage({
            type: "success",
            message: "Success",
            description:
              data?.message ||
              "We've received your request. Ticket reservation will be confirmed in 1 minute.",
            floating: true,
            duration: 2000,
          });
        }, 1000);
      },
    });
  const { mutate: cartTicketsOrder, isPending: isOrderLoading } = useMutation({
    mutationFn: cartTicketsOrderApi,
    mutationKey: ["cartTicketsOrderApi"],
    retry: false,
    onError: (error: object) => {
      errorHandler(error);
      onErrorOrdersRes && onErrorOrdersRes(error);
      // clearCartReservation({ action: "cancel" });
    },
    onSuccess: (data) => {
      onSuccesOrdersRes && onSuccesOrdersRes(data);
    },
  });

  const { mutate: clearCartReservation, isPending: isClearReservationLoading } =
    useMutation({
      mutationFn: clearCartReservationApi,
      mutationKey: ["clearCartReservationApi"],
      retry: false,
      onError: (error: object) => {
        errorHandler(error);
      },
      onSuccess: (data) => {
        onSuccess && onSuccess(data);
        // showMessage({
        //   type: "success",
        //   message: "Success",
        //   description: "Ticket added to cart successful!",
        //   floating: true,
        // });
      },
    });

  const {
    refetch: getPaymentMethods,
    isLoading: isLoadingPaymentMethods,
    data: paymentMethodsData,
  } = useQuery({
    queryKey: ["getPaymentMethodsApi"],
    queryFn: getPaymentMethodsApi,
    retry: false,
    enabled: false,
  });

  return {
    addToCart,
    isLoading,
    getCarts,
    isLoadingCarts,
    allCartsData,
    addCartReservation,
    isReservationLoading,
    clearCartReservation,
    isClearReservationLoading,
    deleteCartTickets,
    isLoadingDelete,
    cartTicketsOrder,
    isOrderLoading,

    getPaymentMethods,
    isLoadingPaymentMethods,
    paymentMethodsData,
  };
}
