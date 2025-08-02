import { Video } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import Icon from "../../assets/icons";
import Avatar from "../../components/Avatar";
import BottomBar from "../../components/BottomBar";
import Button from "../../components/Button";
import Header from "../../components/Header";
import RichTextEditor from "../../components/RichTextEditor";
import ScreenWrapper from "../../components/ScreenWrapper";
import { theme } from "../../constants/theme";
import { useAuth } from "../../contexts/auth";
import { hp, wp } from "../../helpers/common";
import { getSupabaseFileUrl } from "../../Services/imageServices";
import { createOrUpdatePost } from "../../Services/postservice";

const NewPost = () => {
  const post = useLocalSearchParams();
  // console.log("post", post);
  const { user } = useAuth();
  const bodyRef = useRef("");
  const editorRef = useRef(null);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (post && post.id) {
      bodyRef.current = post.body;
      setFile(post.file || null);
      setTimeout(() => {
        editorRef?.current?.setContentHTML(post.body);
      }, 300);
    }
  }, []);

  const onPick = async (isImage) => {
    let mediaConfig = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    };
    if (!isImage) {
      mediaConfig = {
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
      };
    }

    const result = await ImagePicker.launchImageLibraryAsync(mediaConfig);
    if (!result.canceled) {
      // console.log("Picked file:", result.assets[0]);
      setFile(result.assets[0]);
    }
  };

  const isLocalFile = (file) => {
    return typeof file === "object" && file?.uri;
  };

  const getFileType = (file) => {
    if (!file) return null;
    if (isLocalFile(file)) return file.type; // 'image' or 'video'

    if (typeof file === "string" && file.includes("postImage")) return "image";
    else if (typeof file === "string" && file.includes("postVideo"))
      return "video";
  };

  const getFileUri = (file) => {
    if (!file) return null;
    if (isLocalFile(file)) return file.uri;
    return getSupabaseFileUrl(file)?.uri;
  };

  const onSubmit = async () => {
    // Submit logic here
    if (!bodyRef.current && !file) {
      Alert.alert("Post", "Please choose an image or add post body ");
      return;
    }
    let data = {
      file,
      body: bodyRef.current,
      userId: user?.id,
    };

    if (post && post.id) data.id = post.id;
    // create post
    setLoading(true);
    let res = await createOrUpdatePost(data);
    setLoading(false);
    // console.log("Post res :", res);
    if (res.success) {
      setFile(null);
      bodyRef.current = "";
      editorRef.current?.setContentHTML("");
      router.back();
    } else {
      Alert.alert("Post", res.msg);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <ScreenWrapper bg={"white"}>
        <View style={styles.container}>
          <Header title={"Create Post"} showBackButton={false} />
          <ScrollView
            contentContainerStyle={{ gap: 20 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Avatar */}
            <View style={styles.header}>
              <Avatar
                uri={user?.image}
                size={hp(6.5)}
                rounded={theme.radius.xl}
              />
              <View style={{ gap: 2 }}>
                <Text style={styles.username}>{user?.name}</Text>
                <Text style={styles.publicText}>Public</Text>
              </View>
            </View>
            {/* Media Picker */}
            <View style={styles.media}>
              <Text style={styles.addImageText}>Add to your post</Text>
              <View style={styles.mediaIcons}>
                <TouchableOpacity onPress={() => onPick(true)}>
                  <Icon name={"image"} size={30} color={theme.colors.dark} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onPick(false)}>
                  <Icon name={"video"} size={33} color={theme.colors.dark} />
                </TouchableOpacity>
              </View>
            </View>
            {/* Media Preview */}
            {file && (
              <View style={styles.file}>
                {getFileType(file) === "video" ? (
                  <Video
                    source={{ uri: getFileUri(file) }}
                    style={styles.video}
                    useNativeControls
                    resizeMode="cover"
                    isLooping
                  />
                ) : (
                  <Image
                    source={{ uri: getFileUri(file) }}
                    style={styles.video}
                    resizeMode="cover"
                  />
                )}
                <Pressable
                  style={styles.closeIcon}
                  onPress={() => setFile(null)}
                >
                  <Icon name={"delete"} size={20} color={"white"} />
                </Pressable>
              </View>
            )}

            {/* Rich Text Editor */}
            <View style={styles.textEditor}>
              <RichTextEditor
                editorRef={editorRef}
                onChange={(body) => (bodyRef.current = body)}
              />
            </View>
          </ScrollView>

          {/* Submit Button */}
          <View style={styles.button}>
            <Button
              buttonStyle={{ height: hp(6.2) }}
              title={post && post.id ? "Update" : "Post"}
              loading={loading}
              hasShadow={false}
              onPress={onSubmit} // ✅ FIXED from `onSubmit={onSubmit}`
            />
          </View>
        </View>
        <BottomBar />
      </ScreenWrapper>
    </KeyboardAvoidingView>
  );
};

export default NewPost;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 30,
    paddingBottom: wp(4),
    gap: 15,
    marginLeft: 10,
    marginRight: 10,
  },
  title: {
    fontSize: hp(2.5),
    fontWeight: theme.fonts.semibold,
    color: theme.colors.text,
    textAlign: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  username: {
    fontSize: hp(2.2),
    fontWeight: theme.fonts.semibold,
    color: theme.colors.text,
  },
  publicText: {
    fontSize: hp(1.7),
    fontWeight: theme.fonts.medium,
    color: theme.colors.textLight,
  },
  file: {
    height: hp(30),
    width: "100%",
    borderRadius: theme.radius.xl,
    overflow: "hidden",
    borderCurve: "continuous",
    position: "relative",
  },
  video: {
    height: "100%",
    width: "100%",
    borderRadius: theme.radius.xl,
  },
  closeIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 7,
    backgroundColor: "rgba(255,0,0,0.6)",
    borderRadius: theme.radius.xl,
  },
  textEditor: {},
  media: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1.5,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: theme.radius.xl,
    borderCurve: "continuous",
    borderColor: theme.colors.gray,
  },
  mediaIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  addImageText: {
    fontSize: hp(1.9),
    fontWeight: theme.fonts.semibold,
    color: theme.colors.text,
  },
  button: {
    marginBottom: 35,
  },
});
