import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import Icon from "../../assets/icons";
import Avatar from "../../components/Avatar";
import BottomBar from "../../components/BottomBar";
import Loading from "../../components/Loading";
import PostCard from "../../components/PostCard";
import ScreenWrapper from "../../components/ScreenWrapper";
import { theme } from "../../constants/theme";
import { useAuth } from "../../contexts/auth";
import { hp, wp } from "../../helpers/common";
import { supabase } from "../../lib/supabase";
import { fetchPosts } from "../../Services/postservice";
import { getUserData } from "../../Services/userServices";

const POSTS_PER_PAGE = 4;

const Home = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const pageRef = useRef(0);
  const [notificationCount, setNotificationCount] = useState(0);

  const handlePostEvent = async (payload) => {
    console.log("Payload:", payload);

    if (payload.eventType === "INSERT" && payload?.new?.id) {
      let newPost = { ...payload.new };
      let res = await getUserData(newPost.userId);
      newPost.postLikes = [];
      newPost.comments = [{ count: 0 }];
      newPost.user = res.success ? res.data : {};
      setPosts((prevPosts) => [newPost, ...prevPosts]);
    }

    if (payload.eventType === "DELETE" && payload.old?.id) {
      setPosts((prevPosts) =>
        prevPosts.filter((post) => post.id !== payload.old.id)
      );
    }

    if (payload.eventType === "UPDATE" && payload.new?.id) {
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === payload.new.id ? { ...post, ...payload.new } : post
        )
      );
    }
  };

  const handleNewNotifications = (payload) => {
    const notif = payload.new;
    if (notif?.receiverId === user?.id) {
      setNotificationCount((prev) => prev + 1);
    }
  };

  const fetchNotificationCount = async () => {
    const { count, error } = await supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("receiverId", user.id);

    if (!error) {
      setNotificationCount(count || 0);
    }
  };

  useEffect(() => {
    if (!user?.id) return;

    const postChannel = supabase
      .channel("posts")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts" },
        handlePostEvent
      )
      .subscribe();

    const notificationChannel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
        },
        handleNewNotifications
      )
      .subscribe();

    fetchNotificationCount(); // Fetch initial count

    return () => {
      supabase.removeChannel(postChannel);
      supabase.removeChannel(notificationChannel);
    };
  }, [user?.id]);

  const getPosts = async () => {
    if (loading || !hasMore) return;
    setLoading(true);

    const from = pageRef.current * POSTS_PER_PAGE;
    const to = from + POSTS_PER_PAGE - 1;

    console.log("Fetching posts from", from, "to", to);

    let res = await fetchPosts(from, to);

    if (res.success) {
      const newPosts = res.data;

      if (newPosts.length < POSTS_PER_PAGE) setHasMore(false);

      // avoid duplicate posts
      setPosts((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const filtered = newPosts.filter((post) => !existingIds.has(post.id));
        return [...prev, ...filtered];
      });

      pageRef.current += 1;
    }

    setLoading(false);
  };

  return (
    <ScreenWrapper bg={"white"}>
      <StatusBar style="dark" />
      {/* <SearchBar /> */}
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>LinkUp</Text>
          <View style={styles.icons}>
            <Pressable onPress={() => router.push("/main/notification")}>
              <Icon
                name="heart"
                size={hp(3.2)}
                strokeWidth={2}
                color={theme.colors.text}
              />
              {notificationCount > 0 && (
                <View style={styles.pill}>
                  <Text style={styles.pillText}>
                    {notificationCount > 9 ? "9+" : notificationCount}
                  </Text>
                </View>
              )}
            </Pressable>
            <Pressable onPress={() => router.push("/main/newPost")}>
              <Icon
                name="plus"
                size={hp(3.2)}
                strokeWidth={2}
                color={theme.colors.text}
              />
            </Pressable>
            <Pressable onPress={() => router.push("/main/profile")}>
              <Avatar
                uri={user?.image}
                size={hp(4.3)}
                rounded={theme.radius.sm}
                style={{ borderWidth: 2 }}
              />
            </Pressable>
          </View>
        </View>

        {/* Posts */}
        <FlatList
          data={posts}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listStyle}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <PostCard item={item} currentUser={user} router={router} />
          )}
          onEndReached={getPosts}
          onEndReachedThreshold={0.2}
          ListEmptyComponent={
            !loading && <Text style={styles.noPosts}>No posts found.</Text>
          }
          ListFooterComponent={() => {
            if (loading && hasMore) {
              return (
                <View style={{ marginVertical: posts.length === 0 ? 200 : 30 }}>
                  <Loading />
                </View>
              );
            }

            if (!hasMore && posts.length > 0) {
              return (
                <View style={styles.noMoreWrapper}>
                  <Text style={styles.noMoreText}>🚫 No more posts</Text>
                </View>
              );
            }

            return null;
          }}
        />
      </View>
      <BottomBar />
    </ScreenWrapper>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  noPosts: {
    fontSize: hp(2),
    textAlign: "center",
    color: theme.colors.text,
    marginTop: 100,
  },

  noMoreWrapper: {
    marginTop: 10,
    marginVertical: 30,
    alignItems: "center",
  },

  noMoreText: {
    fontSize: hp(1.9),
    color: theme.colors.text,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    marginHorizontal: wp(4),
  },
  title: {
    color: theme.colors.text,
    fontSize: hp(3.2),
    fontWeight: theme.fonts.bold,
  },
  icons: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 18,
  },
  listStyle: {
    paddingTop: 20,
    paddingHorizontal: wp(4),
  },
  // noPosts: {
  //   fontSize: hp(2),
  //   textAlign: "center",
  //   color: theme.colors.text,
  //   marginTop: 100,
  // },
  pill: {
    position: "absolute",
    right: -6, // Try reducing for better alignment
    top: -6,
    minHeight: hp(2.2),
    minWidth: hp(2.2),
    paddingHorizontal: 4,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    backgroundColor: theme.colors.rose,
    zIndex: 1, // 👈 ensure it's above the icon
  },
  pillText: {
    color: "white",
    fontSize: hp(1.2),
    fontWeight: theme.fonts.bold,
  },
});
