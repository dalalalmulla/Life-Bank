import { api } from "./client";

/* ---------- LOGIN ---------- */
export type LoginRequest = {
  username: string;
  password: string;
};

export type LoginResponse = {
  token?: string;
  accessToken?: string;
  data?: any;
};

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const res = await api.post("/api/auth/login", payload);
  return res.data;
}

/* ---------- REGISTER ---------- */
export async function register(formData: FormData) {
  const res = await api.post("/api/auth/register", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}
