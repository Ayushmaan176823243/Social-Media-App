import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import BottomBar from "../../components/BottomBar";
import ScreenWrapper from "../../components/ScreenWrapper";
import SearchBar from "../../components/SearchBar";
import { searchUsersByUsername } from "../../Services/userServices";

const SearchScreen = () => {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    const res = await searchUsersByUsername(keyword);
    console.log("User Data :", res);
    if (res.success) setResults(res.data);
    else setResults([]);
    setLoading(false);
  };

  useEffect(() => {
    if (keyword.trim().length > 0) {
      handleSearch();
    } else {
      setResults([]);
    }
  }, [keyword]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.userItem}
      onPress={() => router.push(`/main/profile/${item.id}`)}
    >
      <Image
        source={
          item.avatar
            ? { uri: item.avatar }
            : require("../../assets/images/defaultUser.png")
        }
        style={styles.avatar}
      />
      <View>
        <Text style={styles.username}>{item.username}</Text>
        <Text style={styles.fullName}>{item.full_name}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper bg={"white"}>
      <View style={styles.container}>
        <SearchBar
          value={keyword}
          onChangeText={(text) => setKeyword(text)}
          placeholder="Search username..."
        />
        {loading ? (
          <ActivityIndicator size="small" style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 100 }}
            ListEmptyComponent={
              keyword.trim().length > 0 ? (
                <Text style={styles.noResults}>No users found</Text>
              ) : null
            }
          />
        )}
      </View>
      <BottomBar />
    </ScreenWrapper>
  );
};

export default SearchScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  userItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 25,
    marginRight: 12,
  },
  username: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
  },
  fullName: {
    fontSize: 14,
    color: "#6b7280",
  },
  noResults: {
    marginTop: 30,
    textAlign: "center",
    color: "#888",
  },
});
