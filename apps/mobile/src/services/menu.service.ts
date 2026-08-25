import { api } from "@/lib/axios";
import { MenuCategory, MenuItem } from "@food-delivery/types";

const CATEGORIES_URL = "/menu/categories";
const ITEMS_URL = "/menu/items";

export const menuService = {
  //* CATEGORIES
  createCategory: async (name: string) => {
    const { data } = await api.post<MenuCategory>(CATEGORIES_URL, { name });

    return data;
  },
  getCategories: async (restaurantId: string) => {
    const { data } = await api.get<MenuCategory[]>(
      `${CATEGORIES_URL}/${restaurantId}`,
    );

    return data;
  },
  deleteCategory: async (id: string) => {
    await api.delete(`${CATEGORIES_URL}/${id}`);
  },
  //* ITEMS
  getItemsByRestaurant: async (restaurantId: string) => {
    const { data } = await api.get<MenuItem[]>(`${ITEMS_URL}/${restaurantId}`);

    return data;
  },
  updateItemAvailability: async (id: string, isAvailable: boolean) => {
    const { data } = await api.patch<MenuItem>(`${ITEMS_URL}/${id}`, {
      isAvailable,
    });

    return data;
  },
};
