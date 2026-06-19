// Thin fetch wrapper around the MedinaMap Spring Boot API.
// Attaches the JWT access token and transparently retries once after a
// refresh (the refresh token lives in an HttpOnly cookie set by the backend).

const BASE_URL = "/api";

let accessToken = localStorage.getItem("mm_accessToken") || null;

export function setAccessToken(token) {
  accessToken = token;
  if (token) localStorage.setItem("mm_accessToken", token);
  else localStorage.removeItem("mm_accessToken");
}

export function getAccessToken() {
  return accessToken;
}

async function tryRefresh() {
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) return false;
  const data = await res.json();
  const token = data.accessToken || data.AccessToken;
  if (!token) return false;
  setAccessToken(token);
  return true;
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function request(path, { method = "GET", body, params, isForm = false, retry = true } = {}) {
  const url = new URL(BASE_URL + path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      if (Array.isArray(value)) value.forEach((v) => url.searchParams.append(key, v));
      else url.searchParams.set(key, value);
    });
  }

  const headers = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (body && !isForm) headers["Content-Type"] = "application/json";

  const res = await fetch(url, {
    method,
    headers,
    credentials: "include",
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  if ((res.status === 401 || res.status === 403) && accessToken && retry) {
    if (await tryRefresh()) {
      return request(path, { method, body, params, isForm, retry: false });
    }
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const text = await res.text();
      if (text) message = text.slice(0, 300);
    } catch {
      /* keep default message */
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return null;
  const contentType = res.headers.get("content-type") || "";
  return contentType.includes("application/json") ? res.json() : res.text();
}
