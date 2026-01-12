import { useQuery } from "@tanstack/react-query";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { BASE_URL } from "@/src/api/client";
import { getAllUsers, User } from "@/src/api/users";
import { useAuth } from "@/src/context/AuthContext";

type UsersResponseShape =
  | User[]
  | {
      success?: boolean;
      message?: string;
      data?: User[];
    };

function normalizeUsers(payload: UsersResponseShape | undefined): User[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  return [];
}

export default function UsersScreen() {
  const { token, isLoggedIn } = useAuth();

  const { data, isLoading, isError, refetch, isFetching, error } = useQuery({
    queryKey: ["users", token],
    queryFn: () => getAllUsers(token as string),
    enabled: !!token,
  });

  const users = useMemo(() => normalizeUsers(data), [data]);

  if (!isLoggedIn) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: "800", marginBottom: 6 }}>
          You are not logged in
        </Text>
        <Text style={{ opacity: 0.7 }}>Please login to view users.</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <Text style={{ marginTop: 8 }}>Loading users...</Text>
      </View>
    );
  }

  if (isError) {
    const msg =
      (error as any)?.response?.data?.message ||
      (error as any)?.message ||
      "Failed to load users. Please try again.";

    return (
      <View style={{ flex: 1, justifyContent: "center", padding: 20, gap: 12 }}>
        <Text style={{ fontSize: 18, fontWeight: "900" }}>
          Failed to load users
        </Text>
        <Text style={{ opacity: 0.75 }}>{msg}</Text>

        <TouchableOpacity
          onPress={() => refetch()}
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

  const renderHeader = () => (
    <View style={{ marginBottom: 14 }}>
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
          Users
        </Text>
        <Text style={{ color: "white", opacity: 0.9, marginTop: 6 }}>
          Select someone to transfer money later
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

      <Text style={{ fontSize: 16, fontWeight: "800" }}>
        All bank users ({users.length})
      </Text>
      <Text style={{ opacity: 0.7, marginTop: 2 }}>
        Scroll to view everyone
      </Text>
    </View>
  );

  const renderItem = ({ item }: { item: User }) => {
    const imageUrl = item.imagePath ? `${BASE_URL}/${item.imagePath}` : null;
    const initial = (item.username || "?").charAt(0).toUpperCase();

    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          padding: 12,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: "#e5e7eb",
          marginBottom: 10,
          backgroundColor: "white",
        }}
      >
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              marginRight: 12,
              backgroundColor: "#f3f4f6",
            }}
          />
        ) : (
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              marginRight: 12,
              backgroundColor: "#e5e7eb",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={{ fontWeight: "900" }}>{initial}</Text>
          </View>
        )}

        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: "900" }}>
            {item.username}
          </Text>
          <Text style={{ opacity: 0.65, marginTop: 2 }}>ID: {item.id}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f6f7f9" }}>
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={refetch} />
        }
        ListEmptyComponent={
          <View style={{ paddingTop: 30 }}>
            <Text style={{ fontSize: 16, fontWeight: "800" }}>
              No users found.
            </Text>
            <Text style={{ opacity: 0.7, marginTop: 4 }}>
              Try refresh or check the server.
            </Text>
          </View>
        }
      />
    </View>
  );
}
