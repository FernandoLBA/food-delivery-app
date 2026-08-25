import { queryKeys } from "@/lib/query-keys";
import { menuService } from "@/services/menu.service";
import type { ErrorResponse } from "@food-delivery/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

export function useCreateCategory(restaurantId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => menuService.createCategory(name),
    onSuccess: () => {
      if (!restaurantId) return;

      queryClient.invalidateQueries({
        queryKey: queryKeys.menu.categories(restaurantId),
      });
    },
    onError: (e: ErrorResponse) => {
      Alert.alert(
        "Error",
        e.response?.data?.message ?? "Could not create category",
      );
    },
  });
}
