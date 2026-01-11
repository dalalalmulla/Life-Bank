import type { ReactNode } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

type Props = {
  title: string;
  buttonText: string;
  username: string;
  password: string;
  onUsernameChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onSubmit: () => void;
  loading?: boolean;

  top?: ReactNode;
  footer?: ReactNode;
};

export default function AuthForm({
  title,
  buttonText,
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
  loading,
  top,
  footer,
}: Props) {
  return (
    <View style={{ flex: 1, padding: 20, justifyContent: "center" }}>
      <Text style={{ fontSize: 24, marginBottom: 16 }}>{title}</Text>

      {top ? <View style={{ marginBottom: 14 }}>{top}</View> : null}

      <TextInput
        placeholder="Username"
        value={username}
        onChangeText={onUsernameChange}
        autoCapitalize="none"
        editable={!loading}
        style={{
          borderWidth: 1,
          padding: 12,
          marginBottom: 12,
          borderRadius: 10,
        }}
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={onPasswordChange}
        secureTextEntry
        editable={!loading}
        style={{
          borderWidth: 1,
          padding: 12,
          marginBottom: 20,
          borderRadius: 10,
        }}
      />

      <TouchableOpacity
        onPress={onSubmit}
        disabled={loading}
        style={{
          backgroundColor: loading ? "#444" : "black",
          padding: 15,
          alignItems: "center",
          borderRadius: 10,
        }}
      >
        <Text style={{ color: "white" }}>
          {loading ? "Please wait..." : buttonText}
        </Text>
      </TouchableOpacity>

      {footer ? <View style={{ marginTop: 12 }}>{footer}</View> : null}
    </View>
  );
}
