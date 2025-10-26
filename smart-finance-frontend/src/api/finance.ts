import api from "./api";

export const getTransactions = async (token: string) => {
  return await api.get("transactions", {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const getBalance = async (token: string) => {
  return await api.get("balance", {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const getSummary = async (token: string) => {
  return await api.get("summary", {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const addTransaction = async (
  data: { type: string; amount: number; description: string },
  token: string
) => {
  return await api.post("transaction", data, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const updateTransaction = async (
  id: number,
  data: { type: string; amount: number; description: string },
  token: string
) => {
  return await api.put(`transaction/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const deleteTransaction = async (id: number, token: string) => {
  return await api.delete(`transaction/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};
