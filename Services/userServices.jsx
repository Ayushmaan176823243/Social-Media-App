import { supabase } from "../lib/supabase";

export const getUserData = async (userId) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single(); // ensures only one user object is returned

    if (error) {
      return { success: false, msg: error.message };
    }

    return { success: true, data };
  } catch (error) {
    console.log("got error", error);
    return { success: false, msg: error.message };
  }
};

export const updateUser = async (userId, userData) => {
  try {
    const { error } = await supabase
      .from("users")
      .update(userData)
      .eq("id", userId);

    if (error) {
      return { success: false, msg: error.message };
    }

    return { success: true };
  } catch (error) {
    console.log("got error", error);
    return { success: false, msg: error.message };
  }
};
