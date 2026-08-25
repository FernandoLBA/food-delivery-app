import AddCategoryModal from "@/components/owner/menu/add-category-modal";
import AddItemModal from "@/components/owner/menu/add-item-modal";
import { useMenuCategories } from "@/hooks/queries/use-menu-categories";
import { useMenuItems } from "@/hooks/queries/use-menu-items";
import { useRestaurantMine } from "@/hooks/queries/use-restaurant-mine";
import { api } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import type { ErrorResponse } from "@food-delivery/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OwnerMenuScreen() {
  const queryClient = useQueryClient();
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );

  const {
    data: restaurant,
    isPending: restaurantPending,
    isFetching: restaurantFetching,
  } = useRestaurantMine();

  const {
    data: categories = [],
    isPending: categoriesPending,
    isFetching: categoriesFetching,
  } = useMenuCategories(restaurant?.id!);

  const restaurantLoading = restaurantPending || restaurantFetching;
  const categoriesLoading =
    !!restaurant?.id &&
    (categoriesPending || categoriesFetching || restaurantFetching);

  const { data: items = [] } = useMenuItems(restaurant?.id!);

  const { mutate: deleteCategory, isPending: deletingCategory } = useMutation({
    mutationFn: (id: string) => api.delete(`/menu/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.menu.categories(restaurant?.id!),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.menu.items(restaurant?.id!),
      });
    },
    onError: (e: ErrorResponse) => {
      Alert.alert(
        "Error",
        e.response?.data?.message ?? "Could not delete category",
      );
    },
  });

  // const [newItemImageUrl, setNewItemImageUrl] = useState<string | null>(null);

  // const {
  //   openImagePicker: openItemImagePicker,
  //   isUploading: uploadingItemImage,
  // } = useImageUploader("menuItemImage", {
  //   onClientUploadComplete: (res) => {
  //     setNewItemImageUrl(res[0].ufsUrl);
  //   },
  //   onUploadError: (error) => {
  //     Alert.alert("Upload failed", error.message);
  //   },
  // });

  // const { mutate: addItem, isPending: addingItem } = useMutation({
  //   mutationFn: () =>
  //     api.post<MenuItem>("/menu/items", {
  //       categoryId: selectedCategoryId,
  //       name: newItemName,
  //       description: newItemDescription,
  //       price: newItemPrice,
  //       imageUrl: newItemImageUrl,
  //     }),
  //   onSuccess: () => {
  //     queryClient.invalidateQueries({
  //       queryKey: queryKeys.menu.items(restaurant?.id!),
  //     });
  //     setNewItemName("");
  //     setNewItemDescription(null);
  //     setNewItemPrice("");
  //     setNewItemImageUrl(null);
  //     setShowAddItem(false);
  //   },
  //   onError: (e: ErrorResponse) => {
  //     Alert.alert(
  //       "Error",
  //       e.response?.data?.message ?? "Could not create menu item",
  //     );
  //   },
  // });

  const { mutate: toggleAvailavility } = useMutation({
    mutationFn: ({ id, isAvailable }: { id: String; isAvailable: boolean }) =>
      api.patch(`/menu/items/${id}`, { isAvailable }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.menu.items(restaurant?.id!),
      }),
    onError: (e: ErrorResponse) => {
      Alert.alert(
        "Error",
        e.response?.data?.message ?? "Could not update availability",
      );
    },
  });

  // function handleAddItem() {
  //   const name = newItemName.trim();
  //   const price = newItemPrice.trim();

  //   if (!name || !price) {
  //     Alert.alert("Required fields", "Item name and price are required");
  //     return;
  //   }

  //   if (!selectedCategoryId) {
  //     Alert.alert("Error", "No category selected");
  //     return;
  //   }

  //   addItem();
  // }

  // function closeAddItemModal() {
  //   setShowAddItem(false);
  //   setNewItemName("");
  //   setNewItemDescription("");
  //   setNewItemPrice("");
  //   setNewItemImageUrl("");
  // }

  // const {mutate: deleteItem, isPending: deletingItem} = useMutation({
  //   mutationFn: (id: string) => api.delete(`/menu/items/${id}`),
  //   onSuccess: () =>
  //     queryClient.invalidateQueries({
  //       queryKey: queryKeys.menu.items(restaurant?.id!),
  //     }),
  // });

  if (restaurantLoading || categoriesLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#FF6B35" />
        </View>
      </SafeAreaView>
    );
  }

  if (!restaurant) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>
            Create your restaurant on the Orders tab first.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.title}>Menu</Text>

      <FlatList
        data={categories}
        style={styles.list}
        keyExtractor={(item) => item.id}
        renderItem={({ item: category }) => {
          const categoryItems = items.filter(
            (i) => i.categoryId === category.id,
          );

          return (
            <View style={styles.categoryBlock}>
              <View style={styles.categoryHeader}>
                <Text style={styles.categoryName}>{category.name}</Text>

                <Pressable
                  onPress={() => {
                    Alert.alert(
                      "Delete category",
                      "All items in this category will also be deleted",
                      [
                        { text: "Cancel", style: "cancel" },
                        {
                          text: "Delete",
                          style: "destructive",
                          onPress: () => {
                            deleteCategory(category.id);
                          },
                        },
                      ],
                    );
                  }}
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>

              {categoryItems.map((item) => {
                const isAvailable = item.isAvailable !== false;

                return (
                  <View key={item.id} style={styles.itemRow}>
                    {item.imageUrl ? (
                      <Image
                        source={{ uri: item.imageUrl }}
                        style={styles.itemThumb}
                      />
                    ) : null}

                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemPrice}>{item.price}</Text>
                    </View>

                    <View style={styles.availabilityRow}>
                      <Text style={styles.availabilityLabel}>
                        {isAvailable ? "Available" : "Unavailable"}
                      </Text>

                      <Switch
                        value={isAvailable}
                        onValueChange={(value) => {
                          console.log("🚀 ~ OwnerMenuScreen ~ value:", value);
                          toggleAvailavility({
                            id: item.id,
                            isAvailable: value,
                          });
                        }}
                        trackColor={{ false: "#FECACA", true: "#86EFAC" }}
                        thumbColor={isAvailable ? "#22C55E" : "#EF4444"}
                      />
                    </View>
                  </View>
                );
              })}

              <Pressable
                style={styles.addItemButton}
                onPress={() => {
                  setSelectedCategoryId(category.id);
                  setShowAddItem(true);
                }}
              >
                <Text style={styles.addItemText}>+ Add Item</Text>
              </Pressable>
            </View>
          );
        }}
      />

      <Pressable
        style={styles.addButton}
        onPress={() => setShowAddCategory(true)}
      >
        <Text style={styles.addButtonText}>+ Add Category</Text>
      </Pressable>

      <AddCategoryModal
        props={{
          restaurantId: restaurant.id,
          showAddCategory,
          setShowAddCategory,
        }}
      />

      <AddItemModal
        props={{
          selectedCategoryId,
          restaurantId: restaurant?.id,
          showAddItem,
          setShowAddItem,
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 24 },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 24 },
  list: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: { fontSize: 16, color: "#777", textAlign: "center" },
  addButton: {
    marginBottom: 90,
    padding: 14,
    backgroundColor: "#FF6B35",
    borderRadius: 8,
    alignItems: "center",
  },
  addButtonText: { color: "#fff", fontWeight: "600", fontSize: 15 },
  categoryBlock: { marginBottom: 24 },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  categoryName: { fontSize: 18, fontWeight: "700" },
  deleteText: { color: "#EF4444", fontSize: 14 },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
    gap: 10,
  },
  itemThumb: { width: 48, height: 48, borderRadius: 8 },
  itemInfo: { flex: 1, minWidth: 0 },
  itemName: { fontSize: 15, fontWeight: "500" },
  itemPrice: { fontSize: 13, color: "#777", marginTop: 2 },
  availabilityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
  },
  availabilityLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "#777",
    width: 72,
    textAlign: "right",
  },
  addItemButton: {
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FF6B35",
    borderStyle: "dashed",
    alignItems: "center",
  },
  addItemText: { color: "#FF6B35", fontSize: 14 },
  // modalOverlay: {
  //   flex: 1,
  //   backgroundColor: "rgba(0,0,0,0.5)",
  //   justifyContent: "flex-end",
  // },
  // modal: {
  //   backgroundColor: "#fff",
  //   borderTopLeftRadius: 20,
  //   borderTopRightRadius: 20,
  //   padding: 24,
  //   gap: 12,
  // },
  // modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 4 },
  // input: {
  //   borderWidth: 1,
  //   borderColor: "#ddd",
  //   borderRadius: 8,
  //   padding: 14,
  //   fontSize: 16,
  // },
  // button: {
  //   backgroundColor: "#FF6B35",
  //   borderRadius: 8,
  //   padding: 16,
  //   alignItems: "center",
  // },
  // buttonText: {
  //   color: "#fff",
  //   fontSize: 16,
  //   fontWeight: "600",
  // },
  // cancelText: { textAlign: "center", color: "#777", fontSize: 15 },
  // imagePicker: {
  //   height: 120,
  //   borderRadius: 8,
  //   borderWidth: 1,
  //   borderColor: "#ddd",
  //   borderStyle: "dashed",
  //   alignItems: "center",
  //   justifyContent: "center",
  //   overflow: "hidden",
  // },
  // itemImage: { width: "100%", height: "100%" },
  // imagePickerText: { color: "#999", fontSize: 13 },
});
