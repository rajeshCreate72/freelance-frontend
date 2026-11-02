"use client";

import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

const THEME_STORAGE_KEY = "theme";
const THEME_CHANGE_EVENT = "freelance-theme-change";

function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The current page can still change theme when storage is unavailable.
  }

  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function useTheme() {
  const [theme, setCurrentTheme] = useState<Theme>("dark");

  useEffect(() => {
    const syncTheme = () => setCurrentTheme(getTheme());

    syncTheme();
    window.addEventListener(THEME_CHANGE_EVENT, syncTheme);

    return () => window.removeEventListener(THEME_CHANGE_EVENT, syncTheme);
  }, []);

  return {
    theme,
    setTheme: applyTheme,
  };
}
