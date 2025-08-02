import { StyleSheet, TextInput, View } from "react-native";
import Icon from "../assets/icons"; // Make sure this points to your icon set (e.g., Feather, Ionicons, etc.)

const SearchBar = ({
  value,
  onChangeText,
  placeholder = "Search...",
  autoFocus = false,
}) => {
  return (
    <View style={styles.container}>
      <Icon name="search" size={20} color="#6b7280" />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        value={value}
        onChangeText={onChangeText}
        autoFocus={autoFocus}
      />
    </View>
  );
};

export default SearchBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 12,
    paddingVertical: 18,
    borderRadius: 30,
    marginVertical: 10,
    marginLeft: 10,
    marginRight: 10,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: "#111827",
  },
});
