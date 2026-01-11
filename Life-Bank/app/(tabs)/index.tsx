import { Link } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../src/context/AuthContext";

export default function HomeScreen() {
  const { hasAccountCreated } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome</Text>

      <Link href="/(auth)/register" asChild>
        <TouchableOpacity style={styles.btn}>
          <Text style={styles.btnText}>Go to Register</Text>
        </TouchableOpacity>
      </Link>

      <Link href="/(auth)/login" asChild>
        <TouchableOpacity
          style={[styles.btn, !hasAccountCreated && styles.btnDisabled]}
          disabled={!hasAccountCreated}
        >
          <Text style={styles.btnText}>Go to Login</Text>
        </TouchableOpacity>
      </Link>

      {!hasAccountCreated && (
        <Text style={styles.hint}>Create an account first to enable Login</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
  },
  btn: {
    backgroundColor: "black",
    padding: 15,
    alignItems: "center",
    borderRadius: 10,
    marginBottom: 12,
  },
  btnDisabled: {
    opacity: 0.35,
  },
  btnText: {
    color: "white",
  },
  hint: {
    marginTop: 8,
    opacity: 0.6,
    textAlign: "center",
  },
});
