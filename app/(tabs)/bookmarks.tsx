import { ThemedText } from "@/components/ui/ThemedText";
import { ThemedView } from "@/components/ui/ThemedView";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { getBookmarks, toggleBookmark } from "@/services/storage";
import { Course, CourseWithInstructor, Instructor } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import axios from "axios";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BookmarksScreen() {
  const router = useRouter();
  const { isDark } = useTheme();
  const { t } = useLanguage();

  const [bookmarkedCourses, setBookmarkedCourses] = useState<
    CourseWithInstructor[]
  >([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarkedCourses = useCallback(async () => {
    try {
      setLoading(true);
      const bookmarkIds = await getBookmarks();

      if (bookmarkIds.length === 0) {
        setBookmarkedCourses([]);
        setLoading(false);
        return;
      }

      const [coursesRes, instructorsRes] = await Promise.all([
        axios.get("https://api.freeapi.app/api/v1/public/randomproducts", {
          params: { page: 1, limit: 50 },
          timeout: 10000,
        }),
        axios.get("https://api.freeapi.app/api/v1/public/randomusers", {
          params: { page: 1, limit: 20 },
          timeout: 10000,
        }),
      ]);

      const coursesData: Course[] = coursesRes.data.data.data || [];
      const instructorsData: Instructor[] = instructorsRes.data.data.data || [];
      const bookmarked = coursesData
        .filter((course) => bookmarkIds.includes(course.id))
        .map((course, index) => ({
          ...course,
          instructor: instructorsData[index % instructorsData.length],
          isBookmarked: true,
        }));

      setBookmarkedCourses(bookmarked);
    } catch (err) {
      console.error("Error fetching bookmarks:", err);
      Alert.alert(t("common.error"), t("errors.networkError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      fetchBookmarkedCourses();
    }, [fetchBookmarkedCourses]),
  );

  const handleRemoveBookmark = useCallback(
    async (courseId: number) => {
      try {
        await toggleBookmark(courseId);
        setBookmarkedCourses((prev) =>
          prev.filter((course) => course.id !== courseId),
        );
      } catch (err) {
        console.error("Error removing bookmark:", err);
        Alert.alert(t("common.error"), t("errors.unknownError"));
      }
    },
    [t],
  );

  const handleCoursePress = useCallback(
    (course: CourseWithInstructor) => {
      router.push({
        pathname: "/course/[id]",
        params: {
          id: course.id.toString(),
          courseData: JSON.stringify(course),
        },
      });
    },
    [router],
  );

  const renderCourseItem = useCallback(
    ({ item }: { item: CourseWithInstructor }) => (
      <TouchableOpacity
        onPress={() => handleCoursePress(item)}
        activeOpacity={0.7}
        className={`mb-4 rounded-xl overflow-hidden ${
          isDark ? "bg-neutral-800" : "bg-white"
        }`}
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
        <Image
          source={require('../../assets/images/courseImage.jpg')}
          className="w-full h-48"
          resizeMode="cover"
        />

        <TouchableOpacity
          onPress={() => handleRemoveBookmark(item.id)}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 items-center justify-center"
          activeOpacity={0.8}
        >
          <Ionicons name="bookmark" size={20} color="#fbbf24" />
        </TouchableOpacity>

        <View className="p-4">
          {item.instructor && (
            <View className="flex-row items-center mb-2">
              <Image
                source={{ uri: item.instructor.picture.medium }}
                className="w-6 h-6 rounded-full mr-2"
              />
              <ThemedText
                className="text-xs"
                lightClassName="text-neutral-600"
                darkClassName="text-neutral-400"
              >
                {item.instructor.name.title} {item.instructor.name.first}{" "}
                {item.instructor.name.last}
              </ThemedText>
            </View>
          )}

          <ThemedText
            className="text-lg font-bold mb-2"
            lightClassName="text-neutral-900"
            darkClassName="text-white"
            numberOfLines={2}
          >
            {item.title}
          </ThemedText>

          <ThemedText
            className="text-sm mb-3"
            lightClassName="text-neutral-600"
            darkClassName="text-neutral-400"
            numberOfLines={3}
          >
            {item.description}
          </ThemedText>

          <View className="flex-row justify-between items-center">
            <ThemedText
              className="text-xl font-bold"
              lightClassName="text-primary-600"
              darkClassName="text-primary-400"
            >
              ${item.price}
            </ThemedText>
          </View>
        </View>
      </TouchableOpacity>
    ),
    [isDark, handleCoursePress, handleRemoveBookmark],
  );

  if (loading) {
    return (
      <ThemedView
        className="flex-1 items-center justify-center"
        lightClassName="bg-neutral-50"
        darkClassName="bg-neutral-900"
      >
        <ActivityIndicator size="large" color="#0284c7" />
        <ThemedText className="mt-4">{t("common.loading")}</ThemedText>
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
        <View className="px-4 pt-4 pb-2">
          <ThemedText
            className="text-3xl font-bold mb-2"
            lightClassName="text-neutral-900"
            darkClassName="text-white"
          >
            {t("bookmarks.title")}
          </ThemedText>
          <ThemedText
            className="text-sm"
            lightClassName="text-neutral-600"
            darkClassName="text-neutral-400"
          >
            {bookmarkedCourses.length}{" "}
            {bookmarkedCourses.length === 1 ? "course" : "courses"}
          </ThemedText>
        </View>

        {bookmarkedCourses.length === 0 ? (
          <View className="flex-1 items-center justify-center px-8">
            <Ionicons
              name="bookmark-outline"
              size={80}
              color={isDark ? "#737373" : "#a3a3a3"}
            />
            <ThemedText className="text-xl font-bold mt-4 mb-2 text-center">
              {t("bookmarks.noBookmarks")}
            </ThemedText>
            <ThemedText
              className="text-center mb-6"
              lightClassName="text-neutral-600"
              darkClassName="text-neutral-400"
            >
              {t("bookmarks.browseBookmark")}
            </ThemedText>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)")}
              className="bg-primary-600 px-6 py-3 rounded-lg"
            >
              <ThemedText className="text-white font-semibold text-center">
                {t("courses.allCourses")}
              </ThemedText>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={bookmarkedCourses}
            renderItem={renderCourseItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerClassName="px-4 pb-4"
          />
        )}
      </ThemedView>
    </SafeAreaView>
  );
}
