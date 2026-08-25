export const queryKeys = {
  restaurant: {
    mine: ["my-restaurant"] as const,
  },
  menu: {
    categories: (restaurantId: string) => ["categories", restaurantId] as const,
    items: (restaurantId: string) => ["menu-items", restaurantId] as const,
  },
};
