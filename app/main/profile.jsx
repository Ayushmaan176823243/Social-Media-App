import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Icon from "../../assets/icons";
import Avatar from "../../components/Avatar";
import BottomBar from "../../components/BottomBar";
import Header from "../../components/Header";
import Loading from "../../components/Loading";
import ScreenWrapper from "../../components/ScreenWrapper";
import { theme } from "../../constants/theme";
import { useAuth } from "../../contexts/auth";
import { hp, wp } from "../../helpers/common";
import { supabase } from "../../lib/supabase";
import { fetchPosts } from "../../Services/postservice";

const pageSize = 6;

const Profile = () => {
  const { user, setAuth } = useAuth();
  const router = useRouter();
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const pageRef = useRef(0);

  const onLogout = async () => {
    setAuth(null);
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert("Sign out", "Error signing out!");
    }
  };

  const handleLogout = () => {
    Alert.alert("Confirm", "Are you sure you want to log out?", [
      { text: "Cancel" },
      { text: "Logout", onPress: onLogout, style: "destructive" },
    ]);
  };

  const getPosts = async () => {
    if (!hasMore || loading) return;

    setLoading(true);
    const from = pageRef.current * pageSize;
    const to = from + pageSize - 1;

    const res = await fetchPosts({ userId: user.id, from, to });

    if (res.success) {
      const newPosts = res.data;

      if (newPosts.length < pageSize) {
        setHasMore(false);
      }

      setPosts((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const filtered = newPosts.filter((post) => !existingIds.has(post.id));
        return [...prev, ...filtered];
      });

      pageRef.current += 1;
    }

    setLoading(false);
  };

  useEffect(() => {
    getPosts();

    const channel = supabase
      .channel("realtime-posts-profile")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "posts",
          filter: `userId=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newPost = payload.new;
            setPosts((prev) => {
              const exists = prev.some((p) => p.id === newPost.id);
              return exists ? prev : [newPost, ...prev];
            });
          }

          if (payload.eventType === "DELETE") {
            const deletedPost = payload.old;
            setPosts((prev) => prev.filter((p) => p.id !== deletedPost.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <ScreenWrapper bg="white">
      <FlatList
        data={posts}
        numColumns={3}
        ListHeaderComponent={
          <UserHeader user={user} router={router} handleLogout={handleLogout} />
        }
        ListHeaderComponentStyle={{ marginBottom: 25 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.gridContent}
        keyExtractor={(item) =>
          item?.id ? item.id.toString() : Math.random().toString()
        }
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/main/postDetails",
                params: { postId: item.id.toString() },
              })
            }
            style={styles.gridItem}
          >
            {item.file ? (
              <Image
                source={{
                  uri: `https://iaqrappjfaeorbujvhru.supabase.co/storage/v1/object/public/uploades/${item.file}`,
                }}
                style={styles.gridImage}
              />
            ) : (
              <View style={styles.textPost}>
                <Text numberOfLines={5} style={styles.textPreview}>
                  {item.text || "No Content"}
                </Text>
              </View>
            )}
          </Pressable>
        )}
        onEndReached={getPosts}
        onEndReachedThreshold={0.2}
        ListEmptyComponent={
          !loading && <Text style={styles.noPosts}>No posts found.</Text>
        }
        ListFooterComponent={() => {
          if (loading && hasMore) {
            return (
              <View style={{ marginVertical: posts.length === 0 ? 100 : 30 }}>
                <Loading />
              </View>
            );
          }

          if (!hasMore && posts.length > 0) {
            return (
              <View style={styles.noMoreWrapper}>
                <Text style={styles.noMoreText}></Text>
              </View>
            );
          }

          return null;
        }}
      />
      <BottomBar />
    </ScreenWrapper>
  );
};

const UserHeader = ({ user, router, handleLogout }) => {
  return (
    <View
      style={{ flex: 1, backgroundColor: "white", paddingHorizontal: wp(1) }}
    >
      <View style={{ marginTop: 1 }}>
        <Header title="Profile" mb={30} showBackButton={false} />
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="logout" color={theme.colors.rose} />
        </TouchableOpacity>
      </View>

      <View style={styles.container}>
        <View style={{ gap: 15 }}>
          <View style={styles.avatarContainer}>
            <Avatar
              uri={user?.image}
              size={hp(12)}
              rounded={theme.radius.xxl * 1.4}
            />
            <Pressable
              style={styles.editIcon}
              onPress={() => router.push("/main/editProfile")}
            >
              <Icon name="edit" strokeWidth={2.5} size={20} />
            </Pressable>
          </View>

          <View style={{ alignItems: "center", gap: 4 }}>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.infoText}>{user?.address}</Text>
          </View>

          <View style={styles.infoContainer}>
            <View style={styles.infoItem}>
              <Icon name="mail" size={20} color={theme.colors.textLight} />
              <Text style={styles.infoText}>{user?.email}</Text>
            </View>
            {user?.phoneNumber && (
              <View style={styles.infoItem}>
                <Icon name="call" size={20} color={theme.colors.textLight} />
                <Text style={styles.infoText}>{user?.phoneNumber}</Text>
              </View>
            )}
            {user?.bio && (
              <View style={[styles.infoItem, { borderBottomWidth: 0 }]}>
                <Icon name="edit" size={20} color={theme.colors.textLight} />
                <Text style={styles.infoText}>{user.bio}</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </View>
  );
};

export default Profile;

const styles = StyleSheet.create({
  avatarContainer: {
    height: hp(12),
    width: hp(12),
    alignSelf: "center",
  },
  editIcon: {
    position: "absolute",
    bottom: 0,
    right: -12,
    padding: 7,
    borderRadius: 50,
    backgroundColor: "white",
    shadowColor: theme.colors.textLight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 7,
  },
  infoContainer: {
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    gap: 0,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb", // light gray line
  },

  userName: {
    fontSize: hp(3),
    fontWeight: "500",
    color: theme.colors.textDark,
    textAlign: "center",
    marginVertical: 8,
  },
  info: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    justifyContent: "flex-start",
    marginBottom: 15,
  },
  infoText: {
    fontSize: hp(1.6),
    fontWeight: "500",
    color: theme.colors.textLight,
  },
  logoutButton: {
    position: "absolute",
    right: 0,
    padding: 5,
    borderRadius: theme.radius.sm,
    backgroundColor: "#fee2e2",
  },
  noPosts: {
    fontSize: hp(2),
    textAlign: "center",
    color: theme.colors.text,
  },
  noMoreWrapper: {
    paddingVertical: 20,
    alignItems: "center",
  },
  noMoreText: {
    fontSize: hp(1.8),
    color: theme.colors.textLight,
  },
  gridContent: {
    paddingHorizontal: wp(2),
    paddingBottom: 30,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  gridItem: {
    flex: 1 / 3,
    aspectRatio: 1,
    margin: 2,
    borderRadius: 6,
    overflow: "hidden",
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  textPost: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
    borderRadius: 6,
    aspectRatio: 1,
  },
  textPreview: {
    fontSize: hp(1.5),
    color: theme.colors.text,
    textAlign: "center",
  },
});
