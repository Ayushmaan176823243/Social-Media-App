import { supabase } from "../lib/supabase";

export const createNotification = async (notification) => {
  try {
    const { data, error } = await supabase
      .from("notifications")
      .insert(notification)
      .select()
      .single();
    if (error) {
      console.log("Notifications Error:", error);
      return { success: false, msg: "Something went Wrong !" };
    }

    return { success: true, data: data };
  } catch (error) {
    console.log("Notifications Error:", error);
    return { success: false, msg: "Something went Wrong !" };
  }
};
