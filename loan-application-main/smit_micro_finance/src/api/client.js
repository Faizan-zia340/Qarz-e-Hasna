const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const token = localStorage.getItem("token");
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = data.errors?.[0]?.msg || data.message || "Something went wrong";
    throw new Error(message);
  }

  return data;
}

export const authApi = {
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  me: () => request("/auth/me", { auth: true }),
};

export const loanApi = {
  submit: (payload) => request("/loans", { method: "POST", body: payload, auth: true }),
  myApplications: () => request("/loans/my", { auth: true }),
  all: () => request("/loans", { auth: true }),
  updateStatus: (id, status) =>
    request(`/loans/${id}/status`, { method: "PUT", body: { status }, auth: true }),
  detail: (id) => request(`/loans/${id}`, { auth: true }),
  markPaid: (id, amount, note) =>
    request(`/loans/${id}/repayments`, { method: "POST", body: { amount, note }, auth: true }),
};
