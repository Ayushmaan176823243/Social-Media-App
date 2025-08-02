// import * as ImagePicker from "expo-image-picker";
// import { useRouter } from "expo-router";
// import { useEffect, useState } from "react";
// import {
//   Alert,
//   Image,
//   KeyboardAvoidingView,
//   Platform,
//   Pressable,
//   ScrollView,
//   StyleSheet,
//   Text,
//   View,
// } from "react-native";
// import Icon from "../../assets/icons";
// import Button from "../../components/Button";
// import Header from "../../components/Header";
// import Input from "../../components/Input";
// import ScreenWrapper from "../../components/ScreenWrapper";
// import { theme } from "../../constants/theme";
// import { useAuth } from "../../contexts/auth";
// import { hp, wp } from "../../helpers/common";
// import { getUserImageSrc, uploadFile } from "../../Services/imageServices";
// import { updateUser } from "../../Services/userServices";

// const EditProfile = () => {
//   const router = useRouter();
//   const { user: currentUser, setUserData } = useAuth();

//   const [loading, setLoading] = useState(false);

//   const [user, setUser] = useState({
//     name: "",
//     phoneNumber: "",
//     image: null,
//     bio: "",
//     address: "",
//   });

//   useEffect(() => {
//     const userData = currentUser?.[0];
//     // console.log("imge:", currentUser?.[0]?.image);
//     if (userData) {
//       setUser({
//         name: userData.name || "",
//         phoneNumber: userData.phoneNumber || "",
//         image: userData.image || null,
//         address: userData.address || "",
//         bio: userData.bio || "",
//         id: userData.id || "",
//       });
//     }
//   }, [currentUser]);

//   const onPickImage = async () => {
//     let result = await ImagePicker.launchImageLibraryAsync({
//       mediaTypes: ImagePicker.MediaTypeOptions.Images,
//       allowsEditing: true,
//       aspect: [4, 3],
//       quality: 0.7,
//     });
//     if (!result.canceled) {
//       const selectedImage = result.assets[0];
//       setUser({ ...user, image: selectedImage });
//     }
//   };

//   const onSubmit = async () => {
//     let userData = { ...user };
//     let { name, phoneNumber, bio, address, image } = userData;
//     if (!name || !phoneNumber || !address || !bio || !image) {
//       Alert.alert("Profile", "Please fill all the Fields");
//       return;
//     }
//     setLoading(true);
//     if (typeof image == "object") {
//       //Update image
//       let imageRes = await uploadFile("profile", image?.uri, true);
//       if (imageRes.success) userData.image = imageRes.data;
//       else userData.image = null;
//     }
//     //update
//     const res = await updateUser(currentUser?.["0"]?.id, userData);
//     setLoading(false);
//     if (res.success) {
//       setUserData({
//         ...currentUser,
//         ...userData,
//       });
//       router.back();
//     }
//   };

//   // ✅ Handle image source
//   const imageSource =
//     user.image && typeof user.image === "object"
//       ? { uri: user.image.uri }
//       : getUserImageSrc(user.image);

//   return (
//     <KeyboardAvoidingView
//       style={{ flex: 1 }}
//       behavior={Platform.OS === "ios" ? "padding" : "height"}
//       keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
//     >
//       <ScreenWrapper bg="white">
//         <View style={styles.container}>
//           <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
//             <Header title="Edit Profile" />

//             <View style={styles.form}>
//               <View style={styles.avatarContainer}>
//                 <Image source={imageSource} style={styles.avatar} />
//                 <Pressable style={styles.cameraIcon} onPress={onPickImage}>
//                   <Icon name="camera" size={20} strokeWidth={2.5} />
//                 </Pressable>
//               </View>
//               <Text style={{ fontSize: hp(1.5), color: theme.colors.text }}>
//                 Please fill your profile details
//               </Text>
//               <Input
//                 icon={<Icon name="user" />}
//                 placeholder="Enter your name"
//                 value={user.name}
//                 onChangeText={(value) => setUser({ ...user, name: value })}
//               />
//               <Input
//                 icon={<Icon name="call" />}
//                 placeholder="Enter your phone number"
//                 value={user.phoneNumber}
//                 onChangeText={(value) =>
//                   setUser({ ...user, phoneNumber: value })
//                 }
//               />
//               <Input
//                 icon={<Icon name="location" />}
//                 placeholder="Enter your Address"
//                 value={user.address}
//                 onChangeText={(value) => setUser({ ...user, address: value })}
//               />
//               <Input
//                 placeholder="Enter your Bio"
//                 value={user.bio}
//                 multiline={true}
//                 containerStyle={styles.bio}
//                 onChangeText={(value) => setUser({ ...user, bio: value })}
//               />
//               <Button title="Update" loading={loading} onPress={onSubmit} />
//             </View>
//           </ScrollView>
//         </View>
//       </ScreenWrapper>
//     </KeyboardAvoidingView>
//   );
// };

// export default EditProfile;

// const styles = StyleSheet.create({
//   form: {
//     gap: 18,
//     marginTop: 20,
//   },
//   bio: {
//     flexDirection: "row",
//     height: hp(15),
//     alignItems: "flex-start",
//     paddingVertical: 15,
//   },
//   avatar: {
//     width: "100%",
//     height: "100%",
//     borderRadius: theme.radius.xxl * 1.8,
//     borderCurve: "continuous",
//     borderWidth: 1,
//     borderColor: theme.colors.darkLight,
//   },
//   cameraIcon: {
//     position: "absolute",
//     bottom: 0,
//     right: -10,
//     padding: 8,
//     borderRadius: 50,
//     backgroundColor: "white",
//     shadowColor: theme.colors.textLight,
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.4,
//     shadowRadius: 5,
//     elevation: 7,
//   },
//   container: {
//     flex: 1,
//     paddingHorizontal: wp(4),
//   },
//   avatarContainer: {
//     height: hp(14),
//     width: hp(14),
//     alignSelf: "center",
//   },
// });

// New File

import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Icon from "../../assets/icons";
import Button from "../../components/Button";
import Header from "../../components/Header";
import Input from "../../components/Input";
import ScreenWrapper from "../../components/ScreenWrapper";
import { theme } from "../../constants/theme";
import { useAuth } from "../../contexts/auth";
import { hp, wp } from "../../helpers/common";
import { getUserImageSrc, uploadFile } from "../../Services/imageServices";
import { updateUser } from "../../Services/userServices";

const EditProfile = () => {
  const router = useRouter();
  const { user: currentUser, setUserData } = useAuth();

  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState({
    name: "",
    phoneNumber: "",
    image: null,
    bio: "",
    address: "",
  });

  useEffect(() => {
    if (currentUser) {
      console.log("Current user data loaded:", currentUser);
      setUser({
        name: currentUser.name || "",
        phoneNumber: currentUser.phoneNumber || "",
        image: currentUser.image || null,
        address: currentUser.address || "",
        bio: currentUser.bio || "",
        id: currentUser.id || "",
      });
    }
  }, [currentUser]);

  const onPickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled) {
      const selectedImage = result.assets[0];
      setUser({ ...user, image: selectedImage });
    }
  };

  const onSubmit = async () => {
    let userData = { ...user };
    let { name, phoneNumber, bio, address, image } = userData;

    if (!name || !phoneNumber || !address || !bio || !image) {
      Alert.alert("Profile", "Please fill all the fields");
      return;
    }

    setLoading(true);

    // ✅ Upload new image if needed
    if (typeof image === "object" && image.uri) {
      console.log("Uploading image...");
      const imageRes = await uploadFile("profile", image.uri, true);
      console.log("Image upload result:", imageRes);
      if (imageRes.success && imageRes.data) {
        userData.image = imageRes.data;
      } else {
        Alert.alert("Upload Failed", imageRes.msg || "Image upload failed");
        setLoading(false);
        return;
      }
    }

    // ✅ Update user in Supabase
    console.log("Submitting updated user data:", userData);
    const res = await updateUser(currentUser?.id, userData);
    console.log("Update result:", res);
    setLoading(false);

    if (res.success) {
      setUserData({ ...currentUser, ...userData });
      Alert.alert("Success", "Profile updated successfully");
      router.back();
    } else {
      Alert.alert("Error", res.msg || "Something went wrong");
    }
  };

  const imageSource =
    user.image && typeof user.image === "object"
      ? { uri: user.image.uri }
      : getUserImageSrc(user.image);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <ScreenWrapper bg="white">
        <View style={styles.container}>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
            <Header title="Edit Profile" />

            <View style={styles.form}>
              <View style={styles.avatarContainer}>
                <Image source={imageSource} style={styles.avatar} />
                <Pressable style={styles.cameraIcon} onPress={onPickImage}>
                  <Icon name="camera" size={20} strokeWidth={2.5} />
                </Pressable>
              </View>
              <Text style={{ fontSize: hp(1.5), color: theme.colors.text }}>
                Please fill your profile details
              </Text>

              <Input
                icon={<Icon name="user" />}
                placeholder="Enter your name"
                value={user.name}
                onChangeText={(value) => setUser({ ...user, name: value })}
              />
              <Input
                icon={<Icon name="call" />}
                placeholder="Enter your phone number"
                value={user.phoneNumber}
                onChangeText={(value) =>
                  setUser({ ...user, phoneNumber: value })
                }
              />
              <Input
                icon={<Icon name="location" />}
                placeholder="Enter your Address"
                value={user.address}
                onChangeText={(value) => setUser({ ...user, address: value })}
              />
              <Input
                placeholder="Enter your Bio"
                value={user.bio}
                multiline={true}
                containerStyle={styles.bio}
                onChangeText={(value) => setUser({ ...user, bio: value })}
              />

              <Button
                title={loading ? "Updating..." : "Update"}
                loading={loading}
                onPress={onSubmit}
              />
            </View>
          </ScrollView>
        </View>
      </ScreenWrapper>
    </KeyboardAvoidingView>
  );
};

export default EditProfile;

const styles = StyleSheet.create({
  form: {
    gap: 18,
    marginTop: 20,
  },
  bio: {
    flexDirection: "row",
    height: hp(15),
    alignItems: "flex-start",
    paddingVertical: 15,
  },
  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: theme.radius.xxl * 1.8,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: theme.colors.darkLight,
  },
  cameraIcon: {
    position: "absolute",
    bottom: 0,
    right: -10,
    padding: 8,
    borderRadius: 50,
    backgroundColor: "white",
    shadowColor: theme.colors.textLight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 7,
  },
  container: {
    flex: 1,
    paddingHorizontal: wp(4),
  },
  avatarContainer: {
    height: hp(14),
    width: hp(14),
    alignSelf: "center",
  },
});
