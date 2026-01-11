import { useAuth } from "@/src/context/AuthContext";
import { Redirect } from "expo-router";

export default function Index() {
  const { isLoading, isLoggedIn } = useAuth();

  if (isLoading) return null;

  return <Redirect href={isLoggedIn ? "/(tabs)" : "/(auth)/login"} />;
}
