import AuthForm from "@/components/AuthForm";
import { login } from "@/src/api/auth";
import { useAuth } from "@/src/context/AuthContext";
import { useMutation } from "@tanstack/react-query";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

export default function LoginScreen() {
  const { setToken } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const { mutate, isPending } = useMutation({
    mutationKey: ["login"],
    mutationFn: () => login({ username: username.trim(), password }),
    onSuccess: async (res: any) => {
      const token =
        res?.token ??
        res?.accessToken ??
        res?.data?.token ??
        res?.data?.data?.token;

      if (!token) {
        Alert.alert(
          "Error",
          "Login succeeded but token is missing in response."
        );
        return;
      }

      await setToken(token);

      Alert.alert("Success", "Logged in successfully");
      router.replace("/(tabs)");
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Wrong username or password";
      Alert.alert("Error", msg);
    },
  });

  const handleLogin = () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Missing info", "Please enter username and password.");
      return;
    }
    mutate();
  };

  return (
    <AuthForm
      title="Login"
      buttonText={isPending ? "Logging in..." : "Login"}
      username={username}
      password={password}
      onUsernameChange={setUsername}
      onPasswordChange={setPassword}
      onSubmit={handleLogin}
      loading={isPending}
      footer={
        <Link
          href="/(auth)/register"
          style={{ marginTop: 12, textAlign: "center", opacity: 0.7 }}
        >
          Go to Register
        </Link>
      }
    />
  );
}
