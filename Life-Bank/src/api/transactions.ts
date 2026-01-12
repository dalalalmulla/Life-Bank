
import { api } from "@/src/api/client";

export type Transaction = {
  id: string;
  type: string;
  amount: number;
  createdAt: string;
};

type TransactionsResponse =
  | Transaction[]
  | { success?: boolean; message?: string; data?: Transaction[] };

export async function getMyTransactions(token: string) {
  const res = await api.get<TransactionsResponse>("/api/transactions/my", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
}

export async function depositMoney(token: string, amount: number) {
  const res = await api.post(
    "/api/transactions/deposit",
    { amount },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
}

export async function withdrawMoney(token: string, amount: number) {
  const res = await api.post(
    "/api/transactions/withdraw",
    { amount },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
}

/** ✅ Ticket: Transfer Money */
export async function transferMoney(
  token: string,
  toUserId: string,
  amount: number
) {
  const res = await api.post(
    "/api/transactions/transfer",
    { toUserId, amount },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
  return res.data;
}
