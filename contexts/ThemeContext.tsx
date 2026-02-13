import { getThemeColors } from "@/constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setBackgroundColorAsync } from "expo-system-ui";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

type ThemeMode = "light" | "dark";
type ActiveTheme = "light" | "dark";

interface ThemeContextType {
  theme: ActiveTheme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
  colors: ReturnType<typeof getThemeColors>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = "app_theme_mode";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>("light");

  // Determine active theme based on mode
  const activeTheme: ActiveTheme = themeMode;

  const isDark = activeTheme === "dark";

  // Load saved theme preference
  useEffect(() => {
    loadThemePreference();
  }, []);

  // Update system UI when theme changes
  useEffect(() => {
    setBackgroundColorAsync(isDark ? "#171717" : "#ffffff");
  }, [isDark]);

  const loadThemePreference = async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (saved && ["light", "dark"].includes(saved)) {
        setThemeModeState(saved as ThemeMode);
      }
    } catch (error) {
      console.error("Error loading theme preference:", error);
    }
  };

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      setThemeModeState(mode);
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (error) {
      console.error("Error saving theme preference:", error);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: activeTheme,
        themeMode,
        setThemeMode,
        isDark,
        colors: getThemeColors(isDark),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
