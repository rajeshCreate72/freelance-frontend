"use client";

import { useSyncExternalStore } from "react";
import type { UserRole } from "@/types/shared/auth";

const AUTH_CHANGE_EVENT = "auth-change";

// Subscribe to changes made in this tab and in other tabs.
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

// Read the access token from this browser's shared localStorage.
function getSnapshot() {
  return localStorage.getItem("token");
}

// During server rendering, there is no browser localStorage.
function getServerSnapshot() {
  return null;
}

function getRoleSnapshot(): UserRole | null {
  const role = localStorage.getItem("role");
  return role === "client" || role === "freelancer" ? role : null;
}

// Call this after changing or removing auth values in localStorage.
export function notifyAuthChanged() {
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

// Components using this hook receive updates when the token changes.
export function useAuthToken() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useAuthRole() {
  return useSyncExternalStore(subscribe, getRoleSnapshot, getServerSnapshot);
}
