import { login } from "@/src/api/auth";
import { useAuth } from "@/src/context/AuthContext";
import { authStyles } from "@/src/styles/authStyles";
import { useMutation } from "@tanstack/react-query";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { setToken } = useAuth();

  const { mutate, isPending } = useMutation({
    mutationKey: ["login"],
    mutationFn: () => login({ username: username.trim(), password }),
    onSuccess: async (data: any) => {
      console.log("LOGIN RESPONSE:", data);

      const token = data?.data?.token ?? data?.token ?? data?.accessToken;

      if (!token) {
        Alert.alert("Error", "Login succeeded but token is missing");
        return;
      }

      await setToken(String(token)); // ✅ أهم سطر

      Alert.alert("Success", "Logged in successfully");
      router.replace("/(tabs)");
    },

    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Login failed. Please try again.";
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
    <View style={authStyles.container}>
      <Text style={authStyles.title}>Login</Text>

      <TextInput
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        editable={!isPending}
        style={authStyles.input}
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!isPending}
        style={authStyles.input}
      />

      <TouchableOpacity
        onPress={handleLogin}
        disabled={isPending}
        style={[authStyles.button, isPending && authStyles.buttonDisabled]}
      >
        <Text style={authStyles.buttonText}>
          {isPending ? "Logging in..." : "Login"}
        </Text>
      </TouchableOpacity>

      <Link href="/(auth)/register" style={authStyles.link}>
        Go to Register
      </Link>
    </View>
  );
}
