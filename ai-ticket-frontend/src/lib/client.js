import { useEffect, useState } from "react";

const base = (
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.DEV ? "http://localhost:3000/api" : "/api")
).replace(/\/+$/, "");

export function currentSession() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
}

export function saveSession(session) {
  if (session) {
    localStorage.setItem("token", session.token);
    localStorage.setItem("user", JSON.stringify(session.user || {}));
  } else {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
}

export async function request(path, body, signal) {
  const headers = {};
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = "Bearer " + token;
  if (body) headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers,
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(
      "Can’t reach the server. Check your connection and try again.",
    );
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(
      data?.error ||
        data?.message ||
        "The server couldn’t complete this request. Please try again.",
    );
  }
  return data;
}

// Keep the current list visible while refreshing it after a successful edit.
export function useResource(path) {
  const [result, setResult] = useState({});
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    request(path, undefined, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ path, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ path, error: error.message });
      });
    return () => controller.abort();
  }, [path, revision]);
  return {
    ...(result.path === path ? result : {}),
    reload: () => setRevision((value) => value + 1),
  };
}
