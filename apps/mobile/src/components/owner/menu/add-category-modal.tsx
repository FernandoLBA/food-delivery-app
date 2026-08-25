import { useCreateCategory } from "@/hooks/mutations/use-create-category";
import { Dispatch, SetStateAction, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

interface AddCategoryModalProps {
  props: {
    restaurantId: string;
    showAddCategory: boolean;
    setShowAddCategory: Dispatch<SetStateAction<boolean>>;
  };
}

const AddCategoryModal = ({
  props: { restaurantId, setShowAddCategory, showAddCategory },
}: AddCategoryModalProps) => {
  const [newCategoryName, setNewCategoryName] = useState("");

  const { mutate: addCategory, isPending: addingCategory } =
    useCreateCategory(restaurantId);

  function handleAddCategory() {
    const name = newCategoryName.trim();

    if (!name) {
      Alert.alert("Name required", "Please enter a category name.");

      return;
    }

    addCategory(name, {
      onSuccess: () => {
        setNewCategoryName("");
        setShowAddCategory(false);
      },
    });
  }

  return (
    <Modal visible={showAddCategory} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>New Category</Text>

          <TextInput
            style={styles.input}
            placeholder="Category name"
            value={newCategoryName}
            onChangeText={setNewCategoryName}
          />

          <Pressable
            style={styles.button}
            onPress={handleAddCategory}
            disabled={addingCategory || !newCategoryName.trim()}
          >
            {addingCategory ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Create</Text>
            )}
          </Pressable>

          <Pressable onPress={() => setShowAddCategory(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default AddCategoryModal;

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
});
