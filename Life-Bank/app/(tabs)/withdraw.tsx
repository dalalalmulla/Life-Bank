import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { BASE_URL, api } from "@/src/api/client";
import { withdrawMoney } from "@/src/api/transactions";
import { useAuth } from "@/src/context/AuthContext";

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

async function fetchMe(token: string) {
  const res = await api.get<MeResponse>("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export default function WithdrawScreen() {
  const queryClient = useQueryClient();
  const { token, isLoggedIn } = useAuth();

  const [amount, setAmount] = useState("");

  const {
    data: me,
    isLoading: meLoading,
    isError: meError,
    refetch: refetchMe,
    isFetching: meFetching,
    error: meErrObj,
  } = useQuery({
    queryKey: ["me", token],
    queryFn: () => fetchMe(token as string),
    enabled: !!token,
  });

  const balance = useMemo(() => Number(me?.data?.balance ?? 0), [me]);

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      const value = Number(amount);

      if (!Number.isFinite(value) || value <= 0) {
        throw new Error("Enter a valid amount > 0");
      }

      if (value > balance) {
        throw new Error(
          "Insufficient funds. Amount is more than your balance."
        );
      }

      return withdrawMoney(token as string, value);
    },
    onSuccess: async () => {
      Alert.alert("Success", "Withdrawal successful");
      setAmount("");

      await queryClient.invalidateQueries({ queryKey: ["me"] });
      await queryClient.invalidateQueries({ queryKey: ["my-transactions"] });
      await queryClient.invalidateQueries({
        queryKey: ["my-transactions", token],
      });

      refetchMe();
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message || err?.message || "Withdraw failed";
      Alert.alert("Error", msg);
    },
  });

  if (!isLoggedIn) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: "900", marginBottom: 6 }}>
          You are not logged in
        </Text>
        <Text style={{ opacity: 0.7 }}>Please login first.</Text>
      </View>
    );
  }

  if (meLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <Text style={{ marginTop: 8 }}>Loading...</Text>
      </View>
    );
  }

  if (meError || !me?.data) {
    const msg =
      (meErrObj as any)?.response?.data?.message ||
      (meErrObj as any)?.message ||
      "Failed to load balance";

    return (
      <View style={{ flex: 1, justifyContent: "center", padding: 20, gap: 12 }}>
        <Text style={{ fontSize: 18, fontWeight: "900" }}>
          Failed to load balance
        </Text>
        <Text style={{ opacity: 0.75 }}>{msg}</Text>

        <TouchableOpacity
          onPress={() => refetchMe()}
          style={{
            backgroundColor: "black",
            padding: 14,
            borderRadius: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontWeight: "900" }}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const imageUrl = me.data.imagePath
    ? `${BASE_URL}/${me.data.imagePath}`
    : null;

  const formattedBalance = balance.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f6f7f9" }}>
      {/* Header like Home */}
      <View
        style={{
          backgroundColor: "#2563eb",
          borderRadius: 18,
          padding: 16,
          marginBottom: 14,
          overflow: "hidden",
        }}
      >
        <Text style={{ color: "white", fontSize: 22, fontWeight: "900" }}>
          Withdraw
        </Text>
        <Text style={{ color: "white", opacity: 0.9, marginTop: 6 }}>
          Remove money from your balance safely
        </Text>

        <Image
          source={require("../../assets/images/icon.png")}
          resizeMode="contain"
          style={{
            width: "100%",
            height: 90,
            marginTop: 10,
            opacity: 0.25,
          }}
        />
      </View>

      {/* Profile card */}
      <View
        style={{
          backgroundColor: "white",
          borderRadius: 16,
          padding: 14,
          borderWidth: 1,
          borderColor: "#e5e7eb",
          marginBottom: 14,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={{
                width: 54,
                height: 54,
                borderRadius: 27,
                marginRight: 12,
                backgroundColor: "#f3f4f6",
              }}
            />
          ) : (
            <View
              style={{
                width: 54,
                height: 54,
                borderRadius: 27,
                marginRight: 12,
                backgroundColor: "#e5e7eb",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text style={{ fontWeight: "900" }}>
                {(me.data.username || "?").charAt(0).toUpperCase()}
              </Text>
            </View>
          )}

          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: "900" }}>
              {me.data.username}
            </Text>
            <Text style={{ opacity: 0.7, marginTop: 2 }}>
              Balance: ${formattedBalance}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => refetchMe()}
            disabled={meFetching}
            style={{
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#e5e7eb",
              backgroundColor: "white",
            }}
          >
            <Text style={{ fontWeight: "900" }}>
              {meFetching ? "..." : "↻"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Amount input */}
      <Text style={{ fontSize: 16, fontWeight: "900", marginBottom: 8 }}>
        Amount
      </Text>
      <TextInput
        placeholder="Enter amount"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        editable={!isPending}
        style={{
          backgroundColor: "white",
          borderWidth: 1,
          borderColor: "#e5e7eb",
          borderRadius: 14,
          padding: 12,
          marginBottom: 10,
        }}
      />

      <Text style={{ opacity: 0.7, marginBottom: 14 }}>
        You can’t withdraw more than your balance.
      </Text>

      {/* Submit */}
      <TouchableOpacity
        onPress={() => mutate()}
        disabled={isPending}
        style={{
          backgroundColor: isPending ? "#444" : "black",
          padding: 16,
          borderRadius: 14,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "900" }}>
          {isPending ? "Withdrawing..." : "Withdraw"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
