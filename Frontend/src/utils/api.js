// utils/api.js
const API_URL = "http://localhost:2000"; // your backend URL

export const apiRequest = async (
  endpoint,
  method = "POST",
  body = null,
  token = null,
  isFormData = false
) => {
  const headers = { From: "user" };

  // Only attach token if it exists
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Only add JSON content type if not uploading files
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body: body ? (isFormData ? body : JSON.stringify(body)) : null,
    });

    const data = await res.json();
    return { ok: res.ok, data };
  } catch (error) {
    console.error("❌ Fetch failed:", error);
    return { ok: false, data: { msg: "Network error" } };
  }
};
