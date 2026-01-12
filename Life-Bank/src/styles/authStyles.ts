import { StyleSheet } from "react-native";

export const authStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },

  title: {
    fontSize: 24,
    marginBottom: 20,
    fontWeight: "600",
  },

  input: {
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
    borderRadius: 10,
  },

  button: {
    backgroundColor: "black",
    padding: 15,
    alignItems: "center",
    borderRadius: 10,
    marginTop: 8,
  },

  buttonDisabled: {
    backgroundColor: "#444",
  },

  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },

  link: {
    marginTop: 12,
    textAlign: "center",
    fontSize: 14,
    opacity: 0.8,
  },

  imageBtn: {
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
    alignItems: "center",
    borderRadius: 10,
    opacity: 1,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: "center",
    marginBottom: 16,
  },
});
