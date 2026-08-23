const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5050";

function getToken() {
  return localStorage.getItem("auth_token");
}

async function request(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`);
  }
  return data;
}

export const api = {
  getNonce: (walletAddress: string) =>
    request("/auth/nonce", {
      method: "POST",
      body: JSON.stringify({ walletAddress }),
    }),

  verifySignature: (walletAddress: string, signature: string) =>
    request("/auth/verify", {
      method: "POST",
      body: JSON.stringify({ walletAddress, signature }),
    }),

  me: () => request("/auth/me"),

  getOrders: (status?: string) =>
    request(`/orders${status ? `?status=${status}` : ""}`),

  createOrder: (order: {
    type: "buy" | "sell";
    amount: string;
    price: string;
    nonce: number;
    deadline: number;
    signature: string;
  }) =>
    request("/orders", {
      method: "POST",
      body: JSON.stringify(order),
    }),

  cancelOrder: (id: string) =>
    request(`/orders/${id}`, { method: "DELETE" }),

  saveToken: (token: string) => localStorage.setItem("auth_token", token),
  clearToken: () => localStorage.removeItem("auth_token"),
  getToken,
};