import { error } from "ajv/dist/vocabularies/applicator/dependencies";
import { decode } from "base64-arraybuffer";
import * as FileSystem from "expo-file-system";
import { supabase } from "../lib/supabase";

export const getUserImageSrc = (imagePath) => {
  if (imagePath) {
    return getSupabaseFileUrl(imagePath);
  } else {
    return require("../assets/images/defaultUser.png");
  }
};

export const getSupabaseFileUrl = (filePath) => {
  if (filePath) {
    return {
      uri: `https://iaqrappjfaeorbujvhru.supabase.co/storage/v1/object/public/uploades/${filePath}`,
    };
  }
  return null;
};

export const downloadFile = async (fileUrlObject) => {
  try {
    if (!fileUrlObject?.uri) return null;

    const fileUrl = fileUrlObject.uri;
    const fileName = fileUrl.split("/").pop();
    const localPath = `${FileSystem.documentDirectory}${fileName}`;

    const { uri } = await FileSystem.downloadAsync(fileUrl, localPath);
    return uri;
  } catch (error) {
    console.error("Download error:", error);
    return null;
  }
};

export const getLocalFilePath = (filePath) => {
  let fileName = filePath.split("/").pop();
  return `${FileSystem.documentDirectory}${fileName}`;
};

export const uploadFile = async (folderName, fileUri, isImage = true) => {
  try {
    let fileName = getFilePath(folderName, isImage);
    const fileBase64 = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    let imageData = decode(fileBase64);
    let { data, error } = await supabase.storage
      .from("uploades")
      .upload(fileName, imageData, {
        cacheControl: "3600",
        upsert: false,
        contentType: isImage ? "images/*" : "video/*",
      });
    if (error) {
      console.log("file upload error :", error);
      return { success: false, msg: "Could not upload media" };
    }
    // console.log("data :", data);
    return { success: true, data: data.path };
  } catch {
    console.log("file is upload error :", error);
    return { success: false, msg: "Could upload media" };
  }
};

export const getFilePath = (folderName, isImage) => {
  return `${folderName}/${Date.now()}${isImage ? ".png" : ".mp4"}`;
};
