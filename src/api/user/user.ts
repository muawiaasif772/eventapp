import api from "@/config/apiConfig";

export const getUserByIdApi = async (id: number) => {
  try {
    const response = api.get(`/users/${id}`);
    return (await response).data?.data;
  } catch (error: any) {
    throw error;
  }
};

export const updateUserApi = async (payload: object) => {
  try {
    const response = api.put("/users/", payload);
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};

export const deleteUserApi = async () => {
  try {
    const response = api.delete("/users/");
    return (await response).data;
  } catch (error: any) {
    throw error;
  }
};
