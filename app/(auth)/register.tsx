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

export default function RegisterScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { isDark, colors } = useTheme();
  const { t } = useLanguage();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    username?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  // Validation
  const validate = () => {
    const newErrors: {
      username?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!username) {
      newErrors.username = t("auth.invalidUsername");
    }

    if (!email) {
      newErrors.email = t("auth.invalidEmail");
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = t("auth.invalidEmail");
    }

    if (!password) {
      newErrors.password = t("auth.passwordTooShort");
    } else if (password.length < 6) {
      newErrors.password = t("auth.passwordTooShort");
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = t("auth.passwordsDontMatch");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle registration
  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await authApi.register({
        username,
        email,
        password,
      });

      if (response.success && response.data) {
        await login(response.data.user);

        Alert.alert("Success", t("auth.registerSuccess"), [
          {
            text: "OK",
            onPress: () => router.replace("/(tabs)"),
          },
        ]);
      } else {
        Alert.alert("Error", response.message || t("auth.registerError"));
      }
    } catch (error: any) {
      console.error("Register error:", error);
      Alert.alert(
        "Registration Failed",
        error.response?.data?.message || t("auth.registerError"),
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
            <View className="mb-6">
              <ThemedText
                className="text-3xl font-bold mb-2"
                lightClassName="text-neutral-900"
                darkClassName="text-white"
              >
                {t("auth.createAccount")}
              </ThemedText>

              <ThemedText
                className="text-base"
                lightClassName="text-neutral-600"
                darkClassName="text-neutral-400"
              >
                {t("auth.signUpSubtitle")}
              </ThemedText>
            </View>
            <View className="gap-4 mb-6">
              <Input
                label={t("auth.username")}
                placeholder={t("auth.enterUsername")}
                value={username}
                onChangeText={(text) => {
                  setUsername(text.toLowerCase());
                  if (errors.username)
                    setErrors({ ...errors, username: undefined });
                }}
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.username}
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                submitBehavior="submit"
              />
              <Input
                label={t("auth.email")}
                placeholder={t("auth.enterEmail")}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errors.email) setErrors({ ...errors, email: undefined });
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.email}
                ref={emailRef}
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
                secureTextEntry={!showPassword}
                error={errors.password}
                ref={passwordRef}
                returnKeyType="next"
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                submitBehavior="submit"
                rightIcon={
                  <Ionicons
                    name={!showPassword ? "eye-off" : "eye"}
                    size={24}
                    color={colors.text.tertiary}
                  />
                }
                onRightIconPress={() => setShowPassword(!showPassword)}
              />

              <Input
                label={t("auth.confirmPassword")}
                placeholder={t("auth.confirmPasswordPlaceholder")}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (errors.confirmPassword)
                    setErrors({ ...errors, confirmPassword: undefined });
                }}
                secureTextEntry={!showConfirmPassword}
                error={errors.confirmPassword}
                ref={confirmPasswordRef}
                returnKeyType="done"
                onSubmitEditing={handleRegister}
                submitBehavior="blurAndSubmit"
                rightIcon={
                  <Ionicons
                    name={!showConfirmPassword ? "eye-off" : "eye"}
                    size={24}
                    color={colors.text.tertiary}
                  />
                }
                onRightIconPress={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              />
            </View>
            <Button
              title={t("auth.signUp")}
              variant="primary"
              fullWidth
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
            />
            <ThemedText
              className="text-xs text-center mt-4 mb-6"
              lightClassName="text-neutral-500"
              darkClassName="text-neutral-500"
            >
              {t("auth.terms")}
            </ThemedText>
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
                {t("auth.alreadyHaveAccount")}
              </ThemedText>
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-primary-600 font-semibold text-base">
                  {t("auth.signIn")}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ThemedView>
    </SafeAreaView>
  );
}
