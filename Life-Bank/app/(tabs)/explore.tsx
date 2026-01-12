import React from "react";
import { Image, Text, View } from "react-native";

export default function ExploreScreen() {
  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f6f7f9" }}>
      {/* Header */}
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
          Explore
        </Text>
        <Text style={{ color: "white", opacity: 0.9, marginTop: 6 }}>
          Quick actions and tips to manage your money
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

      {/* Cards */}
      <View style={{ gap: 12 }}>
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 14,
            borderWidth: 1,
            borderColor: "#e5e7eb",
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: "900", marginBottom: 6 }}>
            Tip
          </Text>
          <Text style={{ opacity: 0.8 }}>
            Try depositing a small amount first to test your transactions list.
          </Text>
        </View>

        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 14,
            borderWidth: 1,
            borderColor: "#e5e7eb",
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: "900", marginBottom: 6 }}>
            Reminder
          </Text>
          <Text style={{ opacity: 0.8 }}>
            Withdrawals cannot be more than your current balance.
          </Text>
        </View>

        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 14,
            borderWidth: 1,
            borderColor: "#e5e7eb",
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: "900", marginBottom: 6 }}>
            Next
          </Text>
          <Text style={{ opacity: 0.8 }}>
            Use the Users tab to pick someone, then transfer money to them.
          </Text>
        </View>
      </View>
    </View>
  );
}
