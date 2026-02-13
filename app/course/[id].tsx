import { Button } from "@/components/ui/Button";
import { ThemedText } from "@/components/ui/ThemedText";
import { ThemedView } from "@/components/ui/ThemedView";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { enrollInCourse, getBookmarks, isEnrolledInCourse, toggleBookmark } from "@/services/storage";
import { CourseWithInstructor } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, Image, ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CourseDetailsScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { isDark } = useTheme();
  const { t } = useLanguage();

  const course: CourseWithInstructor = params.courseData
    ? JSON.parse(params.courseData as string)
    : null;

  const [isBookmarked, setIsBookmarked] = useState(course?.isBookmarked || false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    checkEnrollmentStatus();
  }, []);

  useFocusEffect(
  useCallback(() => {
    const reloadBookmarkStatus = async () => {
      if (course) {
        const bookmarks = await getBookmarks();
        setIsBookmarked(bookmarks.includes(course.id));
      }
    };
    reloadBookmarkStatus();
  }, [course?.id])
);

  const checkEnrollmentStatus = async () => {
    if (course) {
      const enrolled = await isEnrolledInCourse(course.id);
      setIsEnrolled(enrolled);
      setLoading(false);
    }
  };

  if (!course) {
    return (
      <ThemedView
        className="flex-1 items-center justify-center"
        lightClassName="bg-neutral-50"
        darkClassName="bg-neutral-900"
      >
        <ThemedText>Course not found</ThemedText>
      </ThemedView>
    );
  }

  const handleBookmarkToggle = async () => {
    try {
      const bookmarked = await toggleBookmark(course.id);
      setIsBookmarked(bookmarked);
      
      // Show feedback
      Alert.alert(
        bookmarked ? "Bookmarked" : "Removed",
        bookmarked ? "Course added to bookmarks" : "Course removed from bookmarks"
      );
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      Alert.alert(t("common.error"), t("errors.unknownError"));
    }
  };

  const handleEnroll = async () => {
    try {
      const enrolled = await enrollInCourse(course.id);
      if (enrolled) {
        setIsEnrolled(true);
        Alert.alert(
          t("courses.enrolled"),
          t("courses.enrollmentSuccess"),
          [
            {
              text: "View Course",
              onPress: () => {
                router.push({
                  pathname: "/viewer/[id]",
                  params: {
                    id: course.id.toString(),
                    courseData: JSON.stringify(course),
                  },
                });
              },
            },
            { text: "OK", style: "cancel" },
          ]
        );
      }
    } catch (error) {
      console.error("Error enrolling:", error);
      Alert.alert(t("common.error"), "Failed to enroll in course");
    }
  };

  const handleViewCourse = () => {
    router.push({
      pathname: "/viewer/[id]",
      params: {
        id: course.id.toString(),
        courseData: JSON.stringify(course),
      },
    });
  };

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView
        className="flex-1"
        lightClassName="bg-neutral-50"
        darkClassName="bg-neutral-900"
      >
        <View
          className={`flex-row items-center justify-between px-4 py-3 ${
            isDark ? "bg-neutral-900" : "bg-white"
          }`}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={isDark ? "#ffffff" : "#171717"}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleBookmarkToggle}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            <Ionicons
              name={isBookmarked ? "bookmark" : "bookmark-outline"}
              size={24}
              color={isBookmarked ? "#fbbf24" : isDark ? "#ffffff" : "#171717"}
            />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <Image
            source={require('../../assets/images/courseImage.jpg')}
            className="w-full h-64"
            resizeMode="cover"
          />
          <View className="p-6">
            {course.category && (
              <View className="flex-row mb-3">
                <View
                  className={`px-3 py-1 rounded-full ${
                    isDark ? "bg-neutral-800" : "bg-neutral-100"
                  }`}
                >
                  <ThemedText
                    className="text-xs font-medium"
                    lightClassName="text-neutral-700"
                    darkClassName="text-neutral-300"
                  >
                    {course.category}
                  </ThemedText>
                </View>
              </View>
            )}
            <ThemedText
              className="text-3xl font-bold mb-4"
              lightClassName="text-neutral-900"
              darkClassName="text-white"
            >
              {course.title}
            </ThemedText>
            {course.instructor && (
              <View className="flex-row items-center mb-6">
                <Image
                  source={{ uri: course.instructor.picture.medium }}
                  className="w-12 h-12 rounded-full mr-3"
                />
                <View>
                  <ThemedText
                    className="text-xs mb-1"
                    lightClassName="text-neutral-500"
                    darkClassName="text-neutral-500"
                  >
                    {t("courses.instructor")}
                  </ThemedText>
                  <ThemedText
                    className="text-base font-semibold"
                    lightClassName="text-neutral-900"
                    darkClassName="text-white"
                  >
                    {course.instructor.name.title} {course.instructor.name.first}{" "}
                    {course.instructor.name.last}
                  </ThemedText>
                </View>
              </View>
            )}
            <View className="flex-row items-center mb-6">
              <ThemedText
                className="text-4xl font-bold"
                lightClassName="text-primary-600"
                darkClassName="text-primary-400"
              >
                ${course.price}
              </ThemedText>
            </View>
            <View className="mb-6">
              <ThemedText
                className="text-lg font-semibold mb-3"
                lightClassName="text-neutral-900"
                darkClassName="text-white"
              >
                {t("courses.description")}
              </ThemedText>
              <ThemedText
                className="text-base leading-6"
                lightClassName="text-neutral-600"
                darkClassName="text-neutral-400"
              >
                {course.description}
              </ThemedText>
            </View>
            <View
              className={`rounded-xl p-4 mb-6 ${
                isDark ? "bg-neutral-800" : "bg-white"
              }`}
            >
              <ThemedText
                className="text-lg font-semibold mb-3"
                lightClassName="text-neutral-900"
                darkClassName="text-white"
              >
                What you'll learn
              </ThemedText>
              {[
                "Master the fundamentals",
                "Build real-world projects",
                "Get lifetime access",
                "Certificate of completion",
              ].map((item, index) => (
                <View key={index} className="flex-row items-center mb-2">
                  <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
                  <ThemedText
                    className="ml-3 flex-1"
                    lightClassName="text-neutral-700"
                    darkClassName="text-neutral-300"
                  >
                    {item}
                  </ThemedText>
                </View>
              ))}
            </View>
            <View className="mb-6">
              {isEnrolled ? (
                <Button
                  title={t("courses.viewCourse")}
                  variant="primary"
                  fullWidth
                  onPress={handleViewCourse}
                />
              ) : (
                <Button
                  title={t("courses.enroll")}
                  variant="primary"
                  fullWidth
                  onPress={handleEnroll}
                  loading={loading}
                  disabled={loading}
                />
              )}
            </View>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}