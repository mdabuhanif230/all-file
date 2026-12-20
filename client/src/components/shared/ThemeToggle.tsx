"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "pixelmart" | "pixelmart-light";
const STORAGE_KEY = "pixelmart:theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("pixelmart");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      const nextTheme: Theme = stored === "pixelmart-light" ? "pixelmart-light" : "pixelmart";
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the saved theme after hydration
      setTheme(nextTheme);
      document.documentElement.dataset.theme = nextTheme;
    } catch (error) {
      console.error("Could not load PixelMart theme preference.", error);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "pixelmart" ? "pixelmart-light" : "pixelmart";
    document.documentElement.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch (error) {
      console.error("Could not save PixelMart theme preference.", error);
    }
    setTheme(nextTheme);
  };

  const isLight = theme === "pixelmart-light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="btn btn-ghost btn-sm btn-circle border border-line text-mute hover:text-ink"
      aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
      title={`Switch to ${isLight ? "dark" : "light"} mode`}
    >
      {isLight ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}
