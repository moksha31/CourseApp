import { AvatarPicker } from "@/components/AvatarPicker";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { Button } from "@/components/ui/Button";
import { ThemedText } from "@/components/ui/ThemedText";
import { ThemedView } from "@/components/ui/ThemedView";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { uploadToCloudinary } from "@/services/cloudinary";
import {
  clearAllData,
  getBookmarks,
  getEnrolledCourses,
} from "@/services/storage";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuth();
  const { isDark, colors } = useTheme();
  const { t } = useLanguage();

  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [enrolledCount, setEnrolledCount] = useState(0);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentAvatar, setCurrentAvatar] = useState<string | null>(
    user?.avatar?.url || null,
  );

  useEffect(() => {
    if (user?.avatar?.url) {
      setCurrentAvatar(user.avatar.url);
    }
  }, [user?.avatar?.url]);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, []),
  );

  const loadStats = async () => {
    const [bookmarks, enrolled] = await Promise.all([
      getBookmarks(),
      getEnrolledCourses(),
    ]);
    setBookmarkCount(bookmarks.length);
    setEnrolledCount(enrolled.length);
  };

  const handleAvatarSelected = async (uri: string) => {
    try {
      setUploadingAvatar(true);
      const avatarUrl = await uploadToCloudinary(uri);
      setCurrentAvatar(avatarUrl);
      await updateUser({ avatar: { url: avatarUrl, localPath: "" } });
      Alert.alert(t("common.save"), t("profile.profileUpdated"));
    } catch (error) {
      console.error("Error updating avatar:", error);
      Alert.alert(t("common.error"), t("errors.unknownError"));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(t("auth.logout"), "Are you sure you want to logout?", [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("auth.logout"),
        style: "destructive",
        onPress: async () => {
          await clearAllData();
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  if (!user) {
    return (
      <ThemedView
        className="flex-1 items-center justify-center"
        lightClassName="bg-neutral-50"
        darkClassName="bg-neutral-900"
      >
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </ThemedView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView
        className="flex-1"
        lightClassName="bg-neutral-50"
        darkClassName="bg-neutral-900"
      >
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-4 pt-4 pb-6">
            <View className="flex-row justify-between items-center mb-6">
              <ThemedText
                className="text-3xl font-bold"
                lightClassName="text-neutral-900"
                darkClassName="text-white"
              >
                {t("profile.title")}
              </ThemedText>
              <TouchableOpacity
                onPress={() => setEditMode(!editMode)}
                className={`w-10 h-10 rounded-full items-center justify-center`}
                style={{
                  backgroundColor: isDark
                    ? colors.background.tertiary
                    : colors.card,
                }}
              >
                <Ionicons
                  name={editMode ? "close" : "create-outline"}
                  size={20}
                  color={colors.text.primary}
                />
              </TouchableOpacity>
            </View>
            {editMode ? (
              <AvatarPicker
                onImageSelected={handleAvatarSelected}
                currentImage={currentAvatar || undefined}
                uploading={uploadingAvatar}
              />
            ) : (
              <View className="items-center mb-6">
                {currentAvatar ? (
                  <Image
                    source={{ uri: currentAvatar }}
                    className="w-32 h-32 rounded-full"
                    style={{
                      borderWidth: 4,
                      borderColor: colors.border.DEFAULT,
                    }}
                  />
                ) : (
                  <View
                    className={`w-32 h-32 rounded-full items-center justify-center ${
                      isDark ? "bg-neutral-800" : "bg-neutral-200"
                    }`}
                    style={{
                      borderWidth: 4,
                      borderColor: colors.border.DEFAULT,
                    }}
                  >
                    <Ionicons
                      name="person"
                      size={64}
                      color={
                        isDark ? colors.text.inverse : colors.text.tertiary
                      }
                    />
                  </View>
                )}
              </View>
            )}
            <View className="items-center mb-6">
              <ThemedText
                className="text-2xl font-bold mb-1"
                lightClassName="text-neutral-900"
                darkClassName="text-white"
              >
                {user.username}
              </ThemedText>
              <ThemedText
                className="text-base"
                lightClassName="text-neutral-600"
                darkClassName="text-neutral-400"
              >
                {user.email}
              </ThemedText>
            </View>
            <View
              className={`rounded-xl p-4 mb-6 ${
                isDark ? "bg-neutral-800" : "bg-white"
              }`}
            >
              <View className="flex-row justify-around">
                <View className="items-center flex-1">
                  <ThemedText
                    className="text-2xl font-bold mb-1"
                    lightClassName="text-primary-600"
                    darkClassName="text-primary-400"
                  >
                    {enrolledCount}
                  </ThemedText>
                  <ThemedText
                    className="text-xs text-center"
                    lightClassName="text-neutral-600"
                    darkClassName="text-neutral-400"
                  >
                    {t("profile.coursesEnrolled")}
                  </ThemedText>
                </View>
                <View
                  className={`w-px ${
                    isDark ? "bg-neutral-700" : "bg-neutral-200"
                  }`}
                />

                <View className="items-center flex-1">
                  <ThemedText
                    className="text-2xl font-bold mb-1"
                    lightClassName="text-primary-600"
                    darkClassName="text-primary-400"
                  >
                    {bookmarkCount}
                  </ThemedText>
                  <ThemedText
                    className="text-xs text-center"
                    lightClassName="text-neutral-600"
                    darkClassName="text-neutral-400"
                  >
                    {t("profile.totalBookmarks")}
                  </ThemedText>
                </View>
                <View
                  className={`w-px ${
                    isDark ? "bg-neutral-700" : "bg-neutral-200"
                  }`}
                />

                <View className="items-center flex-1">
                  <ThemedText
                    className="text-2xl font-bold mb-1"
                    lightClassName="text-primary-600"
                    darkClassName="text-primary-400"
                  >
                    0
                  </ThemedText>
                  <ThemedText
                    className="text-xs text-center"
                    lightClassName="text-neutral-600"
                    darkClassName="text-neutral-400"
                  >
                    {t("profile.coursesCompleted")}
                  </ThemedText>
                </View>
              </View>
            </View>
          </View>
          <View className="px-4 pb-6">
            <ThemedText
              className="text-sm font-semibold mb-3 px-2"
              lightClassName="text-neutral-500"
              darkClassName="text-neutral-500"
            >
              {t("profile.settings").toUpperCase()}
            </ThemedText>

            <View className="mb-4">
              <ThemeSwitcher />
            </View>

            <View className="mb-4">
              <LanguageSwitcher />
            </View>

            <View
              className={`rounded-xl overflow-hidden ${
                isDark ? "bg-neutral-800" : "bg-white"
              }`}
            >
              <TouchableOpacity
                className={`flex-row items-center justify-between p-4 ${
                  isDark
                    ? "border-b border-neutral-700"
                    : "border-b border-neutral-200"
                }`}
                activeOpacity={0.7}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="notifications-outline"
                    size={24}
                    color={colors.text.secondary}
                  />
                  <ThemedText
                    className="ml-3 text-base"
                    lightClassName="text-neutral-900"
                    darkClassName="text-white"
                  >
                    {t("profile.notifications")}
                  </ThemedText>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.text.tertiary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                className={`flex-row items-center justify-between p-4 ${
                  isDark
                    ? "border-b border-neutral-700"
                    : "border-b border-neutral-200"
                }`}
                activeOpacity={0.7}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="information-circle-outline"
                    size={24}
                    color={colors.text.secondary}
                  />
                  <ThemedText
                    className="ml-3 text-base"
                    lightClassName="text-neutral-900"
                    darkClassName="text-white"
                  >
                    {t("profile.about")}
                  </ThemedText>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.text.tertiary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-row items-center justify-between p-4"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={24}
                    color={colors.text.secondary}
                  />
                  <ThemedText
                    className="ml-3 text-base"
                    lightClassName="text-neutral-900"
                    darkClassName="text-white"
                  >
                    {t("profile.privacyPolicy")}
                  </ThemedText>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.text.tertiary}
                />
              </TouchableOpacity>
            </View>

            <View className="mt-4">
              <Button
                title={t("auth.logout")}
                variant="outline"
                fullWidth
                onPress={handleLogout}
              />
            </View>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
