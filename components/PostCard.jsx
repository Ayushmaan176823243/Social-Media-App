import { Video } from "expo-av";
import moment from "moment";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import RenderHtml from "react-native-render-html";
import Icon from "../assets/icons";
import Loading from "../components/Loading";
import { theme } from "../constants/theme";
import { hp, stripeHtmlTags, wp } from "../helpers/common";
import { downloadFile, getSupabaseFileUrl } from "../Services/imageServices";
import { createPostLike, removePostLike } from "../Services/postservice";
import Avatar from "./Avatar";

const textStyle = {
  color: theme.colors.dark,
  fontSize: hp(1.75),
};

const tagsStyles = {
  div: textStyle,
  p: textStyle,
  ol: textStyle,
  h1: {
    color: theme.colors.dark,
  },
  h4: {
    color: theme.colors.dark,
  },
};

const PostCard = ({
  item,
  currentUser,
  router,
  hasShadow = true,
  showMoreIcon = true,
  showDelete = false,
  onDelete = () => {},
  onEdit = () => {},
}) => {
  const shadowStyles = {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
  };

  const [likes, setLikes] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLikes(Array.isArray(item?.postLikes) ? item.postLikes : []);
  }, []);

  const openPostDetails = () => {
    if (!showMoreIcon) return null;
    router.push({
      pathname: "/main/postDetails",
      params: { postId: item?.id },
    });
  };

  const onLike = async () => {
    const isLiked = likes.some((like) => like.userId === currentUser?.id);

    if (isLiked) {
      const updatedLikes = likes.filter(
        (like) => like.userId !== currentUser?.id
      );
      setLikes(updatedLikes);
      const res = await removePostLike(item?.id, currentUser?.id);
      if (!res.success) Alert.alert("Post", "Something went wrong");
    } else {
      const data = { userId: currentUser?.id, postId: item?.id };
      setLikes([...likes, data]);
      const res = await createPostLike(data);
      if (!res.success) Alert.alert("Post", "Something went wrong");
    }
  };

  const onShare = async () => {
    try {
      let content = { message: stripeHtmlTags(item?.body) };
      if (item?.file) {
        setLoading(true);
        const fileUrl = getSupabaseFileUrl(item?.file);
        const localUri = await downloadFile(fileUrl);
        setLoading(false);

        if (localUri) {
          content.url = localUri;
        } else {
          Alert.alert("Share", "Failed to download media.");
          return;
        }
      }
      await Share.share(content);
    } catch (error) {
      console.error("Share error:", error);
      Alert.alert("Share", "An error occurred while sharing.");
    }
  };

  const handlePostDelete = () => {
    Alert.alert("Confirm", "Are you sure you want to delete the Post?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", onPress: () => onDelete(item), style: "destructive" },
    ]);
  };

  const createdAt = moment(item?.created_at).format("MMM D");

  const Liked = Array.isArray(likes)
    ? likes.some((like) => like.userId === currentUser?.id)
    : false;

  const commentCount = Array.isArray(item?.comments)
    ? item.comments[0]?.count || 0
    : 0;

  return (
    <View style={[styles.container, hasShadow && shadowStyles]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Avatar
            size={hp(4.5)}
            uri={item?.user?.image}
            rounded={theme.radius.md}
          />
          <View style={{ gap: 2 }}>
            <Text style={styles.username}>{item?.user?.name}</Text>
            <Text style={styles.postTime}>{createdAt}</Text>
          </View>
        </View>
        {showMoreIcon && (
          <TouchableOpacity onPress={openPostDetails}>
            <Icon
              name="threeDotsHorizontal"
              size={hp(3.4)}
              strokeWidth={3}
              color={theme.colors.text}
            />
          </TouchableOpacity>
        )}
        {showDelete && currentUser.id === item?.userId && (
          <View style={styles.actions}>
            <TouchableOpacity onPress={() => onEdit(item)}>
              <Icon
                name="edit"
                size={hp(2.5)}
                strokeWidth={3}
                color={theme.colors.text}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePostDelete}>
              <Icon
                name="delete"
                size={hp(2.5)}
                strokeWidth={3}
                color={theme.colors.rose}
              />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {item?.body && (
          <View style={styles.postBody}>
            <RenderHtml
              contentWidth={wp(100)}
              source={{ html: item?.body }}
              tagsStyles={tagsStyles}
            />
          </View>
        )}

        {item?.file?.includes("postImage") && (
          <Image
            source={getSupabaseFileUrl(item?.file)}
            style={styles.postMedia}
            resizeMode="cover"
          />
        )}

        {item?.file?.includes("postVideo") && (
          <Video
            style={[styles.postMedia, { height: hp(30) }]}
            source={getSupabaseFileUrl(item?.file)}
            useNativeControls
            resizeMode="cover"
            isLooping
            isMuted
          />
        )}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerButton}>
          <TouchableOpacity onPress={onLike}>
            <Icon
              name={"heart"}
              size={24}
              fill={Liked ? theme.colors.rose : "transparent"}
              color={Liked ? theme.colors.rose : theme.colors.textLight}
            />
          </TouchableOpacity>
          <Text style={styles.count}>{likes.length}</Text>
        </View>

        <View style={styles.footerButton}>
          <TouchableOpacity onPress={openPostDetails}>
            <Icon name={"comment"} size={24} color={theme.colors.textLight} />
          </TouchableOpacity>
          <Text style={styles.count}>{commentCount}</Text>
        </View>

        <View style={styles.footerButton}>
          {loading ? (
            <Loading size="small" />
          ) : (
            <TouchableOpacity onPress={onShare}>
              <Icon name={"share"} size={24} color={theme.colors.textLight} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

export default PostCard;

const styles = StyleSheet.create({
  container: {
    gap: 10,
    marginBottom: 15,
    borderRadius: theme.radius.xxl * 1.1,
    borderCurve: "continuous",
    padding: 10,
    paddingVertical: 12,
    backgroundColor: "white",
    borderWidth: 0.5,
    borderColor: theme.colors.gray,
    shadowColor: "#000",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  username: {
    fontSize: hp(1.7),
    color: theme.colors.textDark,
    fontWeight: theme.fonts.medium,
  },
  postTime: {
    fontSize: hp(1.4),
    color: theme.colors.textLight,
    fontWeight: theme.fonts.medium,
  },
  postBody: {
    marginLeft: 5,
  },
  content: {
    gap: 10,
  },
  postMedia: {
    height: hp(40),
    width: "100%",
    borderRadius: theme.radius.xl,
    borderCurve: "continuous",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  footerButton: {
    marginLeft: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  count: {
    color: theme.colors.text,
    fontSize: hp(1.8),
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },
});
