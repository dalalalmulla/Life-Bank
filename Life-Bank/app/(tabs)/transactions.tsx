// app/(tabs)/transactions.tsx
import { Colors } from "@/constants/theme";
import { BASE_URL } from "@/src/api/client";
import { transferMoney } from "@/src/api/transactions";
import { getAllUsers, User } from "@/src/api/users";
import { useAuth } from "@/src/context/AuthContext";
import { useTheme } from "@/src/context/ThemeContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type UsersResponse =
  | User[]
  | {
      success?: boolean;
      message?: string;
      data?: User[];
    };

type MeResponse = {
  success?: boolean;
  message?: string;
  data?: {
    id?: string;
    username?: string;
    imagePath?: string;
    balance?: number;
  };
};

export default function TransferScreen() {
  const queryClient = useQueryClient();
  const { token, isLoading: authLoading, isLoggedIn } = useAuth();
  const { theme } = useTheme();
  const colors = Colors[theme];

  const [amount, setAmount] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [search, setSearch] = useState("");

  // ✅ 1) Fetch "me" to know current balance + id (for validations)
  const { data: meData } = useQuery<MeResponse>({
    queryKey: ["me"],
    enabled: !!token,
    queryFn: async () => {
      const { api } = await import("@/src/api/client");
      const res = await api.get<MeResponse>("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
  });

  const myId = meData?.data?.id ?? "";
  const myBalance = Number(meData?.data?.balance ?? 0);

  // ✅ 2) Fetch users list (needs token)
  const {
    data,
    isLoading: usersLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery<UsersResponse>({
    queryKey: ["users", token],
    enabled: !!token,
    queryFn: () => getAllUsers(token as string),
  });

  const users: User[] = useMemo(() => {
    const raw: User[] = Array.isArray(data)
      ? data
      : Array.isArray((data as any)?.data)
      ? ((data as any).data as User[])
      : [];

    // Optional: exclude myself from list (prevents transferring to self)
    const withoutMe = myId ? raw.filter((u) => u.id !== myId) : raw;

    const q = search.trim().toLowerCase();
    if (!q) return withoutMe;

    return withoutMe.filter((u) =>
      String(u.username ?? "")
        .toLowerCase()
        .includes(q)
    );
  }, [data, search, myId]);

  // ✅ 3) Transfer Mutation
  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      if (!token) throw new Error("Missing token");
      if (!selectedUser) throw new Error("Missing user");

      const amt = Number(amount);

      if (!Number.isFinite(amt) || amt <= 0) {
        throw new Error("Invalid amount");
      }

      // ✅ can't transfer to yourself (extra safety)
      if (myId && selectedUser.id === myId) {
        throw new Error("You can't transfer to yourself");
      }

      // ✅ can't transfer more than current balance
      if (amt > myBalance) {
        throw new Error("Insufficient balance");
      }

      return transferMoney(token, selectedUser.id, amt);
    },
    onSuccess: async () => {
      Alert.alert("Success", "Money transferred successfully");
      setAmount("");
      setSelectedUser(null);

      // ✅ refresh key data after transfer
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["me"] }),
        queryClient.invalidateQueries({ queryKey: ["my-transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["users"] }),
      ]);
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Transfer failed. Please try again.";
      Alert.alert("Error", msg);
    },
  });

  const handleTransfer = () => {
    if (!selectedUser) {
      Alert.alert("Missing user", "Please select a user");
      return;
    }

    const amt = Number(amount);

    if (!Number.isFinite(amt) || amt <= 0) {
      Alert.alert("Invalid amount", "Enter a valid amount greater than 0");
      return;
    }

    if (myId && selectedUser.id === myId) {
      Alert.alert("Invalid", "You can't transfer to yourself");
      return;
    }

    if (amt > myBalance) {
      Alert.alert("Insufficient funds", "You can't transfer more than balance");
      return;
    }

    mutate();
  };

  const styles = createStyles(colors);

  if (authLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading auth...</Text>
      </View>
    );
  }

  if (!isLoggedIn) {
    return (
      <View style={[styles.container, styles.centerContent, { padding: 24 }]}>
        <Text style={styles.errorTitle}>You are not logged in</Text>
        <Text style={styles.errorSubtext}>Please login to transfer money.</Text>
      </View>
    );
  }

  if (usersLoading && !data) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading users...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.container, styles.centerContent, { padding: 24 }]}>
        <Text style={styles.errorTitle}>Failed to load users</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>
            {isFetching ? "Refreshing..." : "Try Again"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Transfer Money</Text>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>
            $
            {myBalance.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>
      </View>

      <View style={styles.form}>
        {/* Amount */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Amount</Text>
          <TextInput
            placeholder="Enter amount"
            placeholderTextColor={colors.textSecondary}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        {/* Search users */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Search User</Text>
          <TextInput
            placeholder="Search user..."
            placeholderTextColor={colors.textSecondary}
            value={search}
            onChangeText={setSearch}
            style={styles.input}
          />
        </View>

        <Text style={styles.sectionTitle}>Select User</Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const active = selectedUser?.id === item.id;
          const imageUrl = item.imagePath
            ? `${BASE_URL}/${item.imagePath}`
            : "";

          return (
            <TouchableOpacity
              onPress={() => setSelectedUser(item)}
              style={[
                styles.userCard,
                active && styles.userCardActive,
                { backgroundColor: active ? colors.primary : colors.card },
              ]}
            >
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.avatar} />
              ) : (
                <View
                  style={[
                    styles.avatarPlaceholder,
                    active && { backgroundColor: colors.primaryDark },
                  ]}
                >
                  <Text
                    style={[styles.avatarText, active && { color: "white" }]}
                  >
                    {String(item.username ?? "?")
                      .charAt(0)
                      .toUpperCase()}
                  </Text>
                </View>
              )}

              <Text style={[styles.username, active && { color: "white" }]}>
                {item.username}
              </Text>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No users found.</Text>
          </View>
        }
      />

      {/* Submit */}
      <View style={styles.footer}>
        <TouchableOpacity
          onPress={handleTransfer}
          disabled={isPending || !selectedUser || !amount}
          style={[
            styles.submitButton,
            (isPending || !selectedUser || !amount) &&
              styles.submitButtonDisabled,
            { backgroundColor: colors.primary },
          ]}
        >
          <Text style={styles.submitButtonText}>
            {isPending ? "Transferring..." : "Transfer Money"}
          </Text>
        </TouchableOpacity>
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
    centerContent: {
      justifyContent: "center",
      alignItems: "center",
    },
    header: {
      padding: 20,
      paddingBottom: 16,
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 28,
      fontWeight: "800",
      color: colors.text,
      marginBottom: 16,
    },
    balanceCard: {
      backgroundColor: colors.primary,
      padding: 20,
      borderRadius: 16,
      shadowColor: colors.primary,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    balanceLabel: {
      fontSize: 14,
      color: "rgba(255, 255, 255, 0.9)",
      marginBottom: 4,
      fontWeight: "600",
    },
    balanceAmount: {
      fontSize: 32,
      fontWeight: "800",
      color: "white",
    },
    form: {
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    inputGroup: {
      marginBottom: 16,
    },
    inputLabel: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 8,
    },
    input: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      fontSize: 16,
      color: colors.text,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
      marginTop: 8,
      marginBottom: 12,
    },
    list: {
      flex: 1,
    },
    listContent: {
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    userCard: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
      borderRadius: 16,
      marginBottom: 12,
      borderWidth: 2,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    userCardActive: {
      borderColor: colors.primary,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.border,
    },
    avatarPlaceholder: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },
    avatarText: {
      fontWeight: "700",
      fontSize: 18,
      color: colors.text,
    },
    username: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
      marginLeft: 12,
    },
    emptyState: {
      paddingVertical: 40,
      alignItems: "center",
    },
    emptyText: {
      color: colors.textSecondary,
      fontSize: 16,
    },
    footer: {
      padding: 20,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.background,
    },
    submitButton: {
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
    submitButtonDisabled: {
      opacity: 0.5,
    },
    submitButtonText: {
      color: "white",
      fontWeight: "700",
      fontSize: 16,
    },
    loadingText: {
      marginTop: 12,
      color: colors.textSecondary,
      fontSize: 16,
    },
    errorTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 8,
    },
    errorSubtext: {
      color: colors.textSecondary,
      fontSize: 16,
    },
    retryButton: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 12,
      alignItems: "center",
      marginTop: 16,
      minWidth: 120,
    },
    retryButtonText: {
      color: "white",
      fontWeight: "700",
      fontSize: 16,
    },
  });
