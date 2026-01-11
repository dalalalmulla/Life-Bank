import AuthForm from "@/components/AuthForm";
import { register } from "@/src/api/auth";
import { useMutation } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, Image, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../src/context/AuthContext"; // لو ما ضبط، استخدمي: "../.. /src/context/AuthContext" (بدون مسافة)

export default function RegisterScreen() {
  const { setHasAccountCreated } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);

  const { mutate, isPending } = useMutation({
    mutationKey: ["register"],
    mutationFn: async () => {
      if (!imageUri) throw new Error("Please pick a profile picture.");
      if (!username.trim() || !password.trim())
        throw new Error("Please enter username and password.");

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
    onSuccess: (res: any) => {
      console.log("REGISTER RESPONSE:", res);

      setHasAccountCreated(true);

      Alert.alert("Success", "Account created!");
      router.replace("/(tabs)");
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

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleRegister = () => {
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
    <View style={{ flex: 1 }}>
      <View style={{ padding: 20, paddingTop: 60 }}>
        <TouchableOpacity
          onPress={pickImage}
          disabled={isPending}
          style={{
            borderWidth: 1,
            padding: 12,
            marginBottom: 12,
            alignItems: "center",
            borderRadius: 10,
            opacity: isPending ? 0.6 : 1,
          }}
        >
          <Text>
            {imageUri ? "Change Profile Picture" : "Pick Profile Picture"}
          </Text>
        </TouchableOpacity>

        {imageUri && (
          <Image
            source={{ uri: imageUri }}
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              alignSelf: "center",
              marginBottom: 10,
            }}
          />
        )}
      </View>

      <AuthForm
        title="Register"
        buttonText={isPending ? "Registering..." : "Register"}
        username={username}
        password={password}
        onUsernameChange={setUsername}
        onPasswordChange={setPassword}
        onSubmit={handleRegister}
        loading={isPending}
        footer={
          <Link
            href="/(auth)/login"
            style={{ marginTop: 12, textAlign: "center", opacity: 0.7 }}
          >
            Go to Login
          </Link>
        }
      />
    </View>
  );
}
