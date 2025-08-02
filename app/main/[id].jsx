import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
import { getProfileById } from "../../Services/userServices"; // adjust path if necessary

const UserProfile = () => {
  const { id } = useLocalSearchParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    setLoading(true);
    const res = await getProfileById(id);
    console.log("UsrProfile :", res);
    if (res.success) setUser(res.data);
    setLoading(false);
  };

  useEffect(() => {
    if (id) fetchUser();
  }, [id]);

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

  if (!user) return <Text style={{ padding: 20 }}>User not found</Text>;

  return (
    <View style={styles.container}>
      <Image
        source={
          user.avatar
            ? { uri: user.avatar }
            : require("../../assets/images/defaultUser.png")
        }
        style={styles.avatar}
      />
      <Text style={styles.username}>{user.username}</Text>
      <Text style={styles.fullName}>{user.full_name}</Text>
    </View>
  );
};

export default UserProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingTop: 40,
    backgroundColor: "#fff",
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 60,
    marginBottom: 20,
  },
  username: {
    fontSize: 20,
    fontWeight: "bold",
  },
  fullName: {
    fontSize: 16,
    color: "#666",
  },
});
