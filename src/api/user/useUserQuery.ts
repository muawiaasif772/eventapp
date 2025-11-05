import { useMutation, useQuery } from "@tanstack/react-query";
import { errorHandler } from "@/utiles/errorHandler";
import { deleteUserApi, getUserByIdApi, updateUserApi } from "./user";
import { showMessage } from "react-native-flash-message";

type useUserQuery = {
  onSuccess?: (data: any) => void;
  id?: number;
  onDeleteSuccess?: (data: any) => void;
};

export function useUserQuery({ onSuccess, id, onDeleteSuccess }: useUserQuery) {
  const {
    refetch: getUser,
    isLoading: isLoadingUser,
    data: userData,
  } = useQuery({
    queryKey: ["getUserApi", id],
    queryFn: () => getUserByIdApi(id),
    retry: false,
    enabled: false,
  });

  const { mutate: updateUser, isPending: isLoadingUserUpdate } = useMutation({
    mutationFn: updateUserApi,
    mutationKey: ["updateUserApi"],
    retry: false,
    onError: (error: object) => {
      errorHandler(error);
    },
    onSuccess: (data) => {
      showMessage({
        type: "success",
        message: "Edit Profile",
        description: "Profile updated successful! ",
        floating: true,
      });

      onSuccess && onSuccess(data);
    },
  });

  const { mutate: deleteUser, isPending: isLoadingUserDelete } = useMutation({
    mutationFn: deleteUserApi,
    mutationKey: ["deleteUserApi"],
    retry: false,
    onError: (error: object) => {
      errorHandler(error);
    },
    onSuccess: (data) => {
      showMessage({
        type: "success",
        message: "Account Delete",
        description: "Account deleted successful! ",
        floating: true,
      });

      onDeleteSuccess && onDeleteSuccess(data);
    },
  });
  return {
    getUser,
    isLoadingUser,
    userData,
    updateUser,
    isLoadingUserUpdate,
    deleteUser,
    isLoadingUserDelete,
  };
}
