import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { ThemedText } from "../../components/ui/ThemedText";
import { ThemedView } from "../../components/ui/ThemedView";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { useTheme } from "../../contexts/ThemeContext";
import { authApi } from "../../services/api";

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { isDark, colors } = useTheme();
  const { t } = useLanguage();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    username?: string;
    password?: string;
  }>({});

  const passwordRef = useRef<TextInput>(null);

  const validate = () => {
    const newErrors: { username?: string; password?: string } = {};

    if (!username) {
      newErrors.username = t("auth.invalidUsername");
    }

    if (!password) {
      newErrors.password = t("auth.passwordTooShort");
    } else if (password.length < 6) {
      newErrors.password = t("auth.passwordTooShort");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await authApi.login({ username, password });

      if (response.success && response.data) {
        await login(response.data.user);
        router.replace("/(tabs)");
      } else {
        Alert.alert("Error", response.message || t("auth.loginError"));
      }
    } catch (error: any) {
      console.error("Login error:", error);
      Alert.alert(
        "Login Failed",
        error.response?.data?.message || t("auth.loginError"),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView
        className="flex-1"
        lightClassName="bg-white"
        darkClassName="bg-neutral-900"
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            className="flex-1"
            contentContainerClassName="px-6 pt-12"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="mb-8">
              <View className="w-20 h-20 rounded-2xl bg-primary-600 items-center justify-center mb-6">
                <Text className="text-5xl">📚</Text>
              </View>

              <ThemedText
                className="text-3xl font-bold mb-2"
                lightClassName="text-neutral-900"
                darkClassName="text-white"
              >
                {t("auth.welcomeBack")}
              </ThemedText>

              <ThemedText
                className="text-base"
                lightClassName="text-neutral-600"
                darkClassName="text-neutral-400"
              >
                {t("auth.signInSubtitle")}
              </ThemedText>
            </View>

            <View className="gap-4 mb-6">
              <Input
                label={t("auth.username")}
                placeholder={t("auth.enterUsername")}
                value={username}
                onChangeText={(text) => {
                  setUsername(text);
                  if (errors.username)
                    setErrors({ ...errors, username: undefined });
                }}
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.username}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                submitBehavior="submit"
              />

              <Input
                label={t("auth.password")}
                placeholder={t("auth.enterPassword")}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password)
                    setErrors({ ...errors, password: undefined });
                }}
                ref={passwordRef}
                secureTextEntry={!showPassword}
                error={errors.password}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                submitBehavior="blurAndSubmit"
                rightIcon={
                  <Ionicons
                    name={!showPassword ? "eye-off" : "eye"}
                    size={24}
                    color={colors.text.tertiary}
                  />
                }
                onRightIconPress={() => setShowPassword(!showPassword)}
              />

              <TouchableOpacity className="self-end">
                <Text className="text-primary-600 font-medium">
                  {t("auth.forgotPassword")}
                </Text>
              </TouchableOpacity>
            </View>

            <Button
              title={t("auth.signIn")}
              variant="primary"
              fullWidth
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
            />

            <View className="flex-row items-center my-6">
              <View
                className={`flex-1 h-px ${isDark ? "bg-neutral-700" : "bg-neutral-300"}`}
              />
              <ThemedText
                className="mx-4 text-sm"
                lightClassName="text-neutral-500"
                darkClassName="text-neutral-500"
              >
                {t("auth.or")}
              </ThemedText>
              <View
                className={`flex-1 h-px ${isDark ? "bg-neutral-700" : "bg-neutral-300"}`}
              />
            </View>

            <View className="flex-row justify-center items-center mb-8">
              <ThemedText
                className="text-base mr-2"
                lightClassName="text-neutral-600"
                darkClassName="text-neutral-400"
              >
                {t("auth.dontHaveAccount")}
              </ThemedText>
              <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
                <Text className="text-primary-600 font-semibold text-base">
                  {t("auth.signUp")}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ThemedView>
    </SafeAreaView>
  );
}
