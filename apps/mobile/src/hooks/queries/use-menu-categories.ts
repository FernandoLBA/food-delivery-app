import { queryKeys } from "@/lib/query-keys";
import { menuService } from "@/services/menu.service";
import { useQuery } from "@tanstack/react-query";

export function useMenuCategories(restaurantId: string) {
  return useQuery({
    queryKey: restaurantId
      ? queryKeys.menu.categories(restaurantId)
      : ["categories", "disabled"],
    queryFn: () => menuService.getCategories(restaurantId),
    enabled: Boolean(restaurantId),
  });
}
