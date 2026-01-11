import axios from "axios";

export const BASE_URL = "https://bank-app-be-eapi-btf5b.ondigitalocean.app";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});
