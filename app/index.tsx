import { useEffect, useRef } from "react";
import { View, Text, Animated, Easing } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { ThemedView } from "../components/ui/ThemedView";
import { ThemedText } from "@/components/ui/ThemedText";
import { useLanguage } from "@/contexts/LanguageContext";

export default function SplashScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const { isDark } = useTheme();
  const { t } = useLanguage();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        if (isAuthenticated) {
          router.replace("/(tabs)");
        } else {
          router.replace("/(auth)/login");
        }
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [isLoading, isAuthenticated]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <ThemedView
      className={`flex-1 items-center justify-center`}
      lightClassName="bg-white"
      darkClassName="bg-neutral-900"
    >
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        }}
        className="items-center mb-8"
      >
        <ThemedView
          className={`w-28 h-28 rounded-3xl items-center justify-center mb-6 shadow-lg `}
          lightClassName="bg-primary-600"
          darkClassName="bg-primary-600"
        >
          <ThemedText className="text-6xl">📚</ThemedText>
        </ThemedView>

        <ThemedText
          lightClassName="text-neutral-900"
          darkClassName="text-white"
          className={`text-4xl font-bold mb-2`}
        >
          CourseApp
        </ThemedText>

        <ThemedText
          darkClassName="text-neutral-400"
          lightClassName="text-neutral-600"
          className={`text-lg`}
        >
          {t('common.splashSubtitle')}
        </ThemedText>
      </Animated.View>

      <Animated.View
        style={{
          transform: [{ rotate: spin }],
        }}
      >
        <View className="w-12 h-12 rounded-full border-4 border-primary-200 border-t-primary-600" />
      </Animated.View>
    </ThemedView>
  );
}
