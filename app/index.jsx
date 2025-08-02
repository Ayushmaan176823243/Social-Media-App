import { useRouter } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import Loading from "../components/Loading";
import ScreenWrapper from "../components/ScreenWrapper"; // use default import

const Index = () => {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/welcome"); // 👈 or wherever you want to go
    }, 5000); // 2 seconds

    return () => clearTimeout(timer); // cleanup on unmount
  }, []);

  return (
    <ScreenWrapper>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Loading />
      </View>
    </ScreenWrapper>
  );
};

export default Index;
