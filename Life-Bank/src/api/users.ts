import { api } from "@/src/api/client";

export type User = {
  id: string;
  username: string;
  imagePath?: string;
  balance?: number;
};

type UsersResponse =
  | User[]
  | {
      success?: boolean;
      message?: string;
      data?: User[];
    };

export async function getAllUsers(token: string) {
  const res = await api.get<UsersResponse>("/api/auth/users", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  console.log("users res: ", res.data)

  

  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data.data)) return res.data.data;
  return [];
}
