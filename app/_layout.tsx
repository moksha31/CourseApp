import * as Sentry from "@sentry/react-native";
import Constants from "expo-constants";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { AuthProvider } from "../contexts/AuthContext";
import { LanguageProvider } from "../contexts/LanguageContext";
import { ThemeProvider } from "../contexts/ThemeContext";
import "../global.css";
import "../services/i18n";
import { NotificationService } from "../services/notifications";

// Initialize Sentry
Sentry.init({
  dsn:
    Constants.expoConfig?.extra?.sentryDsn ||
    process.env.EXPO_PUBLIC_SENTRY_DSN,
  debug: __DEV__,
  tracesSampleRate: 1.0,
  _experiments: {
    profilesSampleRate: 1.0,
  },
  integrations: [Sentry.reactNativeTracingIntegration()],
});

function RootLayout() {
  useEffect(() => {
    NotificationService.initialize();
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="course/[id]"
              options={{ presentation: "modal" }}
            />
            <Stack.Screen name="viewer/[id]" />
          </Stack>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default Sentry.wrap(RootLayout);
