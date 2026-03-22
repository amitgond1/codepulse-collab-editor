const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const defaultApiUrl = `${window.location.protocol}//${window.location.hostname}:4000/api`;

const normalizeApiUrl = (value) => {
  const base = (value || defaultApiUrl).replace(/\/$/, "");
  if (base.endsWith("/api")) {
    return base;
  }
  return `${base}/api`;
};

const API_URL = normalizeApiUrl(rawApiUrl);

const parseResponse = async (response) => {
  const json = await response.json();
  if (!response.ok || !json.success) {
    throw new Error(json.message || "Request failed");
  }
  return json.data;
};

export const createRoomRequest = async (language = "javascript") => {
  const response = await fetch(`${API_URL}/rooms`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language })
  });

  return parseResponse(response);
};

export const getRoomRequest = async (roomId) => {
  const response = await fetch(`${API_URL}/rooms/${roomId}`);
  return parseResponse(response);
};
