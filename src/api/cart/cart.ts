import api from "@/config/apiConfig";

export const addToCartApi = async (payload: object) => {
  try {
    const response = api.post("/cart/add-to-cart", payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const getCartApi = async (payload: any) => {
  try {
    const response = api.get("/cart/user-cart");
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const addCartReservationApi = async (payload: object) => {
  try {
    const response = api.post("/cart/cart-reservation", payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const clearCartReservationApi = async (payload: object) => {
  try {
    const { action } = payload;
    const response = api.get(`/cart/clear-reservation/${action}`);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};
export const deleteCartTicketsApi = async (payload: object) => {
  try {
    const { id, quantity } = payload;
    const response = api.delete(
      `/cart/remove-ticket/${id}?quantity=${quantity}`
    );
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const cartTicketsOrderApi = async (payload: object) => {
  try {
    const response = api.post(`/orders`, payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const getPaymentMethodsApi = async () => {
  try {
    const response = api.get("/payment-method");
    return (await response).data?.data;
  } catch (error: any) {
    throw error;
  }
};
