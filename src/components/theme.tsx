"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("yas-theme", onChange);
  return () => window.removeEventListener("yas-theme", onChange);
}

function currentTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function useTheme() {
  return useSyncExternalStore(subscribe, currentTheme, () => "dark");
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  return (
    <button
      type="button"
      className={`inline-flex h-8 items-center rounded-[6px] border border-line px-2.5 text-[13px] font-medium text-muted transition-[color,background-color,border-color] duration-150 hover:text-ink ${className}`}
      style={{ transitionTimingFunction: "var(--ease)" }}
      onClick={() => {
        const next = theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem("yas-theme", next);
        } catch {
          /* storage can be blocked */
        }
        window.dispatchEvent(new Event("yas-theme"));
      }}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
    >
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
