import { queryKeys } from "@/lib/query-keys";
import { menuService } from "@/services/menu.service";
import { useQuery } from "@tanstack/react-query";

export function useMenuItems(restaurantId: string) {
  return useQuery({
    queryKey: restaurantId
      ? queryKeys.menu.items(restaurantId)
      : ["menu-items", "disabled"],
    queryFn: () => menuService.getItemsByRestaurant(restaurantId),
    enabled: Boolean(restaurantId),
  });
}
