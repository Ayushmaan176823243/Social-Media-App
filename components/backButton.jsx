import { useRouter } from "expo-router";
import { Pressable, StyleSheet } from "react-native";
import Icon from "../assets/icons";
import { theme } from "../constants/theme";

const BackButton = ({ size = 26 }) => {
  const router = useRouter();
  return (
    <Pressable onPress={() => router.back()} style={styles.Button}>
      <Icon
        name="arrowLeft"
        strokeWidth={2.5}
        size={size}
        color={theme.colors.text}
      />
    </Pressable>
  );
};

export default BackButton;

const styles = StyleSheet.create({
  Button: {
    alignSelf: "flex-start",
    padding: 5,
    borderRadius: theme.radius.sm,
    backgroundColor: "rgba(0,0,0,0.07)",
  },
});
