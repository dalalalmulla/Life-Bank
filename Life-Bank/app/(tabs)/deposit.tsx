import { Colors } from "@/constants/theme";
import { depositMoney } from "@/src/api/transactions";
import { useAuth } from "@/src/context/AuthContext";
import { useTheme } from "@/src/context/ThemeContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function DepositScreen() {
  const { token, isLoggedIn } = useAuth();
  const { theme } = useTheme();
  const colors = Colors[theme];
  const queryClient = useQueryClient();

  const [amount, setAmount] = useState("");

  const { mutate, isPending } = useMutation({
    mutationKey: ["deposit"],
    mutationFn: () => depositMoney(token as string, Number(amount)),
    onSuccess: () => {
      Alert.alert("Success", "Deposit completed successfully");

      // تحديث البروفايل + الترانزاكشنز
      queryClient.invalidateQueries({ queryKey: ["me"] });
      queryClient.invalidateQueries({ queryKey: ["my-transactions"] });

      setAmount("");
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Deposit failed. Please try again.";
      Alert.alert("Error", msg);
    },
  });

  const handleDeposit = () => {
    if (!isLoggedIn || !token) {
      Alert.alert("Not logged in", "Please login first.");
      return;
    }

    const num = Number(amount);
    if (!amount || Number.isNaN(num) || num <= 0) {
      Alert.alert("Invalid amount", "Please enter an amount greater than 0.");
      return;
    }

    mutate();
  };

  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: colors.primary + "20" },
            ]}
          >
            <Text style={[styles.iconText, { color: colors.primary }]}>$</Text>
          </View>
        </View>

        <Text style={styles.title}>Deposit Money</Text>
        <Text style={styles.subtitle}>Add funds to your account securely</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Amount</Text>
          <TextInput
            placeholder="Enter amount"
            placeholderTextColor={colors.textSecondary}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            editable={!isPending}
            style={styles.input}
          />

          <TouchableOpacity
            onPress={handleDeposit}
            disabled={isPending || !amount}
            style={[
              styles.button,
              (isPending || !amount) && styles.buttonDisabled,
              { backgroundColor: colors.primary },
            ]}
          >
            <Text style={styles.buttonText}>
              {isPending ? "Processing..." : "Deposit"}
            </Text>
          </TouchableOpacity>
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
    },
    content: {
      flex: 1,
      padding: 24,
      justifyContent: "center",
      maxWidth: 400,
      width: "100%",
      alignSelf: "center",
    },
    iconContainer: {
      alignItems: "center",
      marginBottom: 24,
    },
    iconCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      justifyContent: "center",
      alignItems: "center",
    },
    iconText: {
      fontSize: 36,
      fontWeight: "800",
    },
    title: {
      fontSize: 32,
      fontWeight: "800",
      color: colors.text,
      textAlign: "center",
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: "center",
      marginBottom: 40,
    },
    form: {
      width: "100%",
    },
    label: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 8,
    },
    input: {
      backgroundColor: colors.card,
      borderWidth: 2,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
      fontSize: 18,
      color: colors.text,
      marginBottom: 24,
    },
    button: {
      padding: 18,
      borderRadius: 12,
      alignItems: "center",
      shadowColor: colors.primary,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    buttonDisabled: {
      opacity: 0.5,
    },
    buttonText: {
      color: "white",
      fontWeight: "700",
      fontSize: 16,
    },
  });
