import { queryKeys } from "@/lib/query-keys";
import { restaurantsService } from "@/services/restaurants.service";
import type { ErrorResponse, Restaurant } from "@food-delivery/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

export function useUpdateRestaurant(
  restaurantId: string,
  restaurant: Partial<Restaurant>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      restaurantsService.updateRestaurant(restaurantId, restaurant),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.restaurant.mine }),
    onError: (e: ErrorResponse) =>
      Alert.alert(
        "Error",
        e.response?.data?.message ?? "Could not update restaurant",
      ),
  });
}
