import { useSyncExternalStore } from "react";
import { create } from "zustand";

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];
export type ResolvedTheme = Exclude<Theme, "system">;

// той самий ключ читає інлайн-скрипт в index.html, щоб тема стояла ще до першого рендеру
const THEME_STORAGE_KEY = "theme";

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function isTheme(value: unknown): value is Theme {
  return THEMES.includes(value as Theme);
}

function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (isTheme(stored)) return stored;
  } catch {
    // localStorage може бути заблокований (приватний режим, налаштування браузера)
  }
  return "system";
}

function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme !== "system") return theme;
  return darkQuery.matches ? "dark" : "light";
}

// клас .dark на <html> вмикає темну палітру в index.css і варіант dark: у Tailwind
function applyTheme(theme: Theme) {
  const resolved = resolveTheme(theme);
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

type ThemeState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

export const useThemeStore = create<ThemeState>()((set) => ({
  theme: readStoredTheme(),
  setTheme: (theme) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // не збереглося — тема діятиме до перезавантаження
    }
    applyTheme(theme);
    set({ theme });
  },
}));

applyTheme(useThemeStore.getState().theme);

// у режимі «як у системі» стежимо, коли користувач перемкне тему ОС
darkQuery.addEventListener("change", () => {
  const { theme } = useThemeStore.getState();
  if (theme === "system") applyTheme(theme);
});

function subscribeToSystemTheme(onChange: () => void) {
  darkQuery.addEventListener("change", onChange);
  return () => darkQuery.removeEventListener("change", onChange);
}

/** Тема, що фактично діє зараз: «system» розкрито в light або dark. */
export function useResolvedTheme(): ResolvedTheme {
  const theme = useThemeStore((state) => state.theme);
  const systemDark = useSyncExternalStore(
    subscribeToSystemTheme,
    () => darkQuery.matches,
  );
  if (theme !== "system") return theme;
  return systemDark ? "dark" : "light";
}
