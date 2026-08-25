import { api } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import { useImageUploader } from "@/lib/uploadthing";
import type { ErrorResponse, MenuItem } from "@food-delivery/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { openSettings } from "expo-linking";
import { Dispatch, SetStateAction, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

interface AddItemModalProps {
  props: {
    restaurantId: string;
    selectedCategoryId: string | null;
    showAddItem: boolean;
    setShowAddItem: Dispatch<SetStateAction<boolean>>;
  };
}

const AddItemModal = ({
  props: { showAddItem, setShowAddItem, selectedCategoryId, restaurantId },
}: AddItemModalProps) => {
  const queryClient = useQueryClient();
  const [newItemImageUrl, setNewItemImageUrl] = useState<string | null>("");
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemDescription, setNewItemDescription] = useState<string>("");

  const { mutate: addItem, isPending: addingItem } = useMutation({
    mutationFn: () =>
      api.post<MenuItem>("/menu/items", {
        categoryId: selectedCategoryId,
        name: newItemName,
        description: newItemDescription,
        price: newItemPrice,
        imageUrl: newItemImageUrl,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.menu.items(restaurantId),
      });
      setNewItemName("");
      setNewItemDescription("");
      setNewItemPrice("");
      setNewItemImageUrl(null);
      setShowAddItem(false);
    },
    onError: (e: ErrorResponse) => {
      Alert.alert(
        "Error",
        e.response?.data?.message ?? "Could not create menu item",
      );
    },
  });

  const { mutate: deleteItem, isPending: deletingItem } = useMutation({
    mutationFn: (id: string) => api.delete(`/menu/items/${id}`),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.menu.items(restaurantId),
      }),
  });

  const {
    openImagePicker: openItemImagePicker,
    isUploading: uploadingItemImage,
  } = useImageUploader("menuItemImage", {
    onClientUploadComplete: (res) => {
      setNewItemImageUrl(res[0].ufsUrl);
    },
    onUploadError: (error) => {
      Alert.alert("Upload failed", error.message);
    },
  });

  function handleAddItem() {
    const name = newItemName.trim();
    const price = newItemPrice.trim();

    if (!name || !price) {
      Alert.alert("Required fields", "Item name and price are required");
      return;
    }

    if (!selectedCategoryId) {
      Alert.alert("Error", "No category selected");
      return;
    }

    addItem();
  }

  function closeAddItemModal() {
    setShowAddItem(false);
    setNewItemName("");
    setNewItemDescription("");
    setNewItemPrice("");
    setNewItemImageUrl("");
  }

  return (
    <Modal visible={showAddItem} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>New Item</Text>

          <Pressable
            style={styles.imagePicker}
            onPress={() =>
              openItemImagePicker({
                source: "library",
                onInsufficientPermissions: () => {
                  Alert.alert(
                    "No Permissions",
                    "You need to grant permission to your phone",
                    [
                      { text: "Dismiss" },
                      {
                        text: "Open Settings",
                        onPress: () => {
                          openSettings();
                        },
                      },
                    ],
                  );
                },
              })
            }
            disabled={uploadingItemImage}
          >
            {newItemImageUrl ? (
              <Image
                source={{ uri: newItemImageUrl }}
                style={styles.itemImage}
              />
            ) : (
              <Text style={styles.imagePickerText}>
                {uploadingItemImage ? "Uploading..." : "Tap to add item image"}
              </Text>
            )}
          </Pressable>

          <TextInput
            style={styles.input}
            placeholder="Item name"
            value={newItemName}
            onChangeText={setNewItemName}
          />

          <TextInput
            style={styles.input}
            placeholder="Item description"
            value={newItemDescription}
            onChangeText={setNewItemDescription}
          />

          <TextInput
            style={styles.input}
            placeholder="Price e.g. 7.99"
            value={newItemPrice}
            onChangeText={setNewItemPrice}
            keyboardType="decimal-pad"
          />

          <Pressable
            style={styles.button}
            onPress={handleAddItem}
            disabled={
              addingItem ||
              uploadingItemImage ||
              !newItemName.trim() ||
              !newItemPrice.trim()
            }
          >
            {addingItem ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Create</Text>
            )}
          </Pressable>

          <Pressable onPress={closeAddItemModal}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default AddItemModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modal: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    gap: 12,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#FF6B35",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelText: { textAlign: "center", color: "#777", fontSize: 15 },
  imagePicker: {
    height: 120,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  itemImage: { width: "100%", height: "100%" },
  imagePickerText: { color: "#999", fontSize: 13 },
});
