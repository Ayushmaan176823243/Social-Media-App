import { usePathname, useRouter } from "expo-router";
import { Image, Pressable, StyleSheet, View } from "react-native";
import Icon from "../assets/icons";
import { theme } from "../constants/theme";
import { useAuth } from "../contexts/auth.js"; // Make sure this path is correct
import { hp } from "../helpers/common";

const BottomBar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth(); // Assumes user object includes `avatar`

  const items = [
    { name: "home", path: "/main/home", icon: "home" },
    { name: "search", path: "/main/search", icon: "search" },
    { name: "create", path: "/main/newPost", icon: "plus" },
    { name: "notifications", path: "/main/notification", icon: "heart" },
    { name: "profile", path: "/main/profile", icon: "user" },
  ];

  const handlePress = (item, isActive) => {
    if (isActive) {
      // force a new navigation even if same path by adding a dummy query
      const timestamp = Date.now();
      router.push(`${item.path}?refresh=${timestamp}`);
    } else {
      router.push(item.path);
    }
  };

  return (
    <View style={styles.container}>
      {items.map((item) => {
        const isActive = pathname.startsWith(item.path);

        return (
          <Pressable
            key={item.name}
            onPress={() => handlePress(item, isActive)}
            style={styles.button}
          >
            {item.name === "profile" ? (
              <Image
                source={
                  user?.avatar
                    ? { uri: user.avatar }
                    : require("../assets/images/defaultUser.png")
                }
                style={[
                  styles.avatar,
                  {
                    borderColor: isActive
                      ? theme.colors.primary
                      : "transparent",
                  },
                ]}
              />
            ) : (
              <Icon
                name={item.icon}
                size={hp(3.2)}
                strokeWidth={isActive ? 2.5 : 1.8}
                color={isActive ? theme.colors.primary : theme.colors.text}
              />
            )}
          </Pressable>
        );
      })}
    </View>
  );
};

export default BottomBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    height: hp(8),
    backgroundColor: "white",
    borderTopWidth: 1,
    borderColor: "#eee",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  avatar: {
    width: hp(3.8),
    height: hp(3.8),
    borderRadius: hp(3.8) / 2,
    borderWidth: 2,
  },
});
