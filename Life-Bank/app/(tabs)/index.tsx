import { Colors } from "@/constants/theme";
import { useTheme } from "@/src/context/ThemeContext";
import { Link } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function HomeScreen() {
  const { theme } = useTheme();
  const colors = Colors[theme];
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome to Life Bank</Text>
        <Text style={styles.subtitle}>Manage your finances with ease</Text>

        <View style={styles.buttonContainer}>
          <Link href="/(auth)/register" asChild>
            <TouchableOpacity style={styles.btn}>
              <Text style={styles.btnText}>Create Account</Text>
            </TouchableOpacity>
          </Link>

          {/* ✅ Sign In دايم شغّال */}
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity style={[styles.btn, styles.btnSecondary]}>
              <Text style={[styles.btnText, styles.btnTextSecondary]}>
                Sign In
              </Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </View>
  );
}

const createStyles = (colors: typeof Colors.light) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 24,
      justifyContent: "center",
    },
    content: {
      maxWidth: 400,
      width: "100%",
      alignSelf: "center",
    },
    title: {
      fontSize: 32,
      fontWeight: "800",
      color: colors.text,
      marginBottom: 12,
      textAlign: "center",
    },
    subtitle: {
      fontSize: 16,
      color: colors.textSecondary,
      marginBottom: 40,
      textAlign: "center",
    },
    buttonContainer: {
      gap: 12,
    },
    btn: {
      backgroundColor: colors.primary,
      padding: 16,
      alignItems: "center",
      borderRadius: 12,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    btnSecondary: {
      backgroundColor: "transparent",
      borderWidth: 2,
      borderColor: colors.primary,
      shadowOpacity: 0,
      elevation: 0,
    },
    btnText: {
      color: "white",
      fontSize: 16,
      fontWeight: "700",
    },
    btnTextSecondary: {
      color: colors.primary,
    },
  });
