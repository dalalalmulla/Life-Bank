import { register } from "@/src/api/auth";
import { useAuth } from "@/src/context/AuthContext";
import { authStyles } from "@/src/styles/authStyles";
import { useMutation } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function RegisterScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const { setHasAccountCreated } = useAuth();
  const { mutate, isPending } = useMutation({
    mutationKey: ["register"],
    mutationFn: async () => {
      if (!imageUri) throw new Error("Missing image");
      if (!username.trim() || !password.trim()) throw new Error("Missing info");

      const formData = new FormData();
      formData.append("username", username.trim());
      formData.append("password", password);

      const fileName = imageUri.split("/").pop() || "profile.jpg";
      const fileType = fileName.toLowerCase().endsWith(".png")
        ? "image/png"
        : "image/jpeg";

      formData.append("image", {
        uri: imageUri,
        name: fileName,
        type: fileType,
      } as any);

      return register(formData);
    },
    onSuccess: () => {
      setHasAccountCreated(true);
      Alert.alert("Success", "Account created! Please login.");
      router.replace("/(auth)/login");
    },

    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Register failed. Please try again.";
      Alert.alert("Error", msg);
    },
  });

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission needed",
        "Please allow photo access to pick an image."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const handleRegisterPress = () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Missing info", "Please enter username and password.");
      return;
    }
    if (!imageUri) {
      Alert.alert("Missing image", "Please pick a profile picture.");
      return;
    }
    mutate();
  };

  return (
    <View style={authStyles.container}>
      <Text style={authStyles.title}>Create Account</Text>

      <TouchableOpacity
        onPress={pickImage}
        disabled={isPending}
        style={authStyles.imageBtn}
      >
        <Text>
          {imageUri ? "Change Profile Picture" : "Pick Profile Picture"}
        </Text>
      </TouchableOpacity>

      {imageUri && (
        <Image source={{ uri: imageUri }} style={authStyles.avatar} />
      )}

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
        onPress={handleRegisterPress}
        disabled={isPending}
        style={[authStyles.button, isPending && authStyles.buttonDisabled]}
      >
        <Text style={authStyles.buttonText}>
          {isPending ? "Registering..." : "Register"}
        </Text>
      </TouchableOpacity>

      <Link href="/(auth)/login" style={authStyles.link}>
        Go to Login
      </Link>
    </View>
  );
}
