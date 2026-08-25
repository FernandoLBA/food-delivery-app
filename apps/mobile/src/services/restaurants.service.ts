import { api } from "@/lib/axios";
import { Restaurant } from "@food-delivery/types";

const RESTAURANTS_URL = "/restaurants";

export const restaurantsService = {
  getRestaurantMine: async () => {
    const { data } = await api.get<Restaurant | null>(
      `${RESTAURANTS_URL}/mine`,
    );

    return data;
  },
  updateRestaurant: async (
    restaurantId: string,
    restaurant: Partial<Restaurant>,
  ) => {
    const { data } = await api.patch(`${RESTAURANTS_URL}/${restaurantId}`, {
      ...restaurant,
    });

    return data;
  },
};
