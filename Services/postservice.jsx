import { supabase } from "../lib/supabase";
import { uploadFile } from "./imageServices";

export const createOrUpdatePost = async (post) => {
  try {
    if (post.file && typeof post.file == "object") {
      let isImage = post?.file?.type == "image";
      let folderName = isImage ? "postImage" : "postVideo";
      let fileResult = await uploadFile(folderName, post?.file?.uri, isImage);
      if (fileResult.success) post.file = fileResult.data;
      else {
        return fileResult;
      }
    }

    const { data, error } = await supabase
      .from("posts")
      .upsert(post)
      .select()
      .single();
    if (error) {
      console.log("CreatePost error :", error);
      return { success: false, msg: "Could not create your post" };
    }
    return { success: true, data: data };
  } catch (error) {
    console.log("CreatePost error :", error);
    return { success: false, msg: "Could not create your post" };
  }
};
export const fetchPosts = async ({ from = 0, to = 9, userId } = {}) => {
  try {
    if (userId) {
      const { data, error } = await supabase
        .from("posts")
        .select(
          `
          *,
          user: users(id, name, image),
          postLikes(*),
          comments(count)
        `
        )
        .order("created_at", { ascending: false })
        .eq("userId", userId) // ✅ Make sure the column name matches
        .range(from, to);

      if (error) {
        console.log("fetchPosts error:", error);
        return { success: false, msg: "Could not fetch the posts" };
      }

      return { success: true, data };
    } else {
      const { data, error } = await supabase
        .from("posts")
        .select(
          `
          *,
          user: users(id, name, image),
          postLikes(*),
          comments(count)
        `
        )
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) {
        console.log("fetchPosts error:", error);
        return { success: false, msg: "Could not fetch the posts" };
      }

      return { success: true, data };
    }
  } catch (error) {
    console.log("fetchPosts error:", error);
    return { success: false, msg: "Could not fetch the posts" };
  }
};

export const createPostLike = async (postLike) => {
  try {
    const { data, error } = await supabase
      .from("postLikes")
      .insert(postLike)
      .select()
      .single();
    if (error) {
      console.log("PostLike Error:", error);
      return { success: false, msg: "Could not Like the Post" };
    }

    return { success: true, data: data };
  } catch (error) {
    console.log("PostLike Error:", error);
    return { success: false, msg: "Could not Like the Post" };
  }
};
export const removePostLike = async (postId, userId) => {
  try {
    const { error } = await supabase
      .from("postLikes")
      .delete()
      .eq("userId", userId)
      .eq("postId", postId);
    if (error) {
      console.log("PostLike Error:", error);
      return { success: false, msg: "Could not remove the Post Like" };
    }

    return { success: true };
  } catch (error) {
    console.log("PostLike Error:", error);
    return { success: false, msg: "Could not remove the Post Like" };
  }
};
export const fetchPostDetails = async (postId) => {
  try {
    const { data, error } = await supabase
      .from("posts")
      .select(
        `
        *,
        user: users(id, name, image),
        postLikes(*),
        comments (*,user:users(id,name,image))
        `
      )
      .eq("id", postId)
      .order("created_at", { ascending: false, foreignTable: "comments" })
      .single();

    if (error) {
      console.log("fetchPostDetails error:", error);
      return { success: false, msg: "Could not fetchDetails of  the posts" };
    }

    return { success: true, data };
  } catch (error) {
    console.log("fetchPostDetails error:", error);
    return { success: false, msg: "Could not fetchDetails of  the posts" };
  }
};
export const createComment = async (comment) => {
  try {
    const { data, error } = await supabase
      .from("comments")
      .insert(comment)
      .select()
      .single();
    if (error) {
      console.log("Comment Error:", error);
      return { success: false, msg: "Could not create your comment" };
    }

    return { success: true, data: data };
  } catch (error) {
    console.log("Comment Error:", error);
    return { success: false, msg: "Could not create your comment" };
  }
};
export const removeComment = async (commentId) => {
  try {
    const { error } = await supabase
      .from("comments")
      .delete()
      .eq("id", commentId);
    if (error) {
      console.log("RemoveComment Error:", error);
      return { success: false, msg: "Could not remove the Comment" };
    }

    return { success: true, data: { commentId } };
  } catch (error) {
    console.log("RemoveComment Error:", error);
    return { success: false, msg: "Could not remove the Comment" };
  }
};
export const removePost = async (postId) => {
  try {
    const { error } = await supabase.from("posts").delete().eq("id", postId);
    if (error) {
      console.log("RemovePost Error:", error);
      return { success: false, msg: "Could not remove the Post" };
    }

    return { success: true, data: { postId } };
  } catch (error) {
    console.log("PostComment Error:", error);
    return { success: false, msg: "Could not remove the Post" };
  }
};
export const fetchNotifications = async (receiverId) => {
  try {
    const { data, error } = await supabase
      .from("notifications")
      .select(
        `
        *,
       sender:senderId(id,image,name)
        `
      )
      .eq("receiverId", receiverId)
      .order("created_at", { ascending: false });

    if (error) {
      console.log("fetchNotifications error:", error);
      return {
        success: false,
        msg: "Could not fetchNotifications ",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.log("fetchNotifications error:", error);
    return {
      success: false,
      msg: "Could not fetchNotifications ",
    };
  }
};
