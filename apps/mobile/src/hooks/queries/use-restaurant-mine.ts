import { queryKeys } from "@/lib/query-keys";
import { restaurantsService } from "@/services/restaurants.service";
import { useQuery } from "@tanstack/react-query";
import type { Restaurant } from "../../../../api/dist/src/db/schema/restaurants";

export function useRestaurantMine() {
  return useQuery<Restaurant | null>({
    queryKey: queryKeys.restaurant.mine,
    queryFn: () => restaurantsService.getRestaurantMine(),
  });
}
