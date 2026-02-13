import { ThemedText } from "@/components/ui/ThemedText";
import { ThemedView } from "@/components/ui/ThemedView";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { NotificationService } from "@/services/notifications";
import { getBookmarks, toggleBookmark } from "@/services/storage";
import { Course, CourseWithInstructor, Instructor } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import axios from "axios";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CourseCard = React.memo(
  ({
    course,
    isDark,
    onPress,
    onBookmarkToggle,
    colors,
  }: {
    course: CourseWithInstructor;
    isDark: boolean;
    onPress: () => void;
    onBookmarkToggle: () => void;
    colors: any;
  }) => {
    return (
      <TouchableOpacity
        onPress={onPress}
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
          source={require("../../assets/images/courseImage.jpg")}
          className="w-full h-48"
          resizeMode="cover"
        />

        <TouchableOpacity
          onPress={onBookmarkToggle}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 items-center justify-center"
          activeOpacity={0.8}
        >
          <Ionicons
            name={course.isBookmarked ? "bookmark" : "bookmark-outline"}
            size={20}
            color={
              course.isBookmarked ? colors.warning.DEFAULT : colors.text.inverse
            }
          />
        </TouchableOpacity>

        <View className="p-4">
          {course.instructor && (
            <View className="flex-row items-center mb-2">
              <Image
                source={{ uri: course.instructor.picture.medium }}
                className="w-6 h-6 rounded-full mr-2"
              />
              <ThemedText
                className="text-xs"
                lightClassName="text-neutral-600"
                darkClassName="text-neutral-400"
              >
                {course.instructor.name.title} {course.instructor.name.first}{" "}
                {course.instructor.name.last}
              </ThemedText>
            </View>
          )}

          <ThemedText
            className="text-lg font-bold mb-2"
            lightClassName="text-neutral-900"
            darkClassName="text-white"
            numberOfLines={2}
          >
            {course.title}
          </ThemedText>

          <ThemedText
            className="text-sm mb-3"
            lightClassName="text-neutral-600"
            darkClassName="text-neutral-400"
            numberOfLines={3}
          >
            {course.description}
          </ThemedText>

          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center">
              <ThemedText
                className="text-xl font-bold"
                lightClassName="text-primary-600"
                darkClassName="text-primary-400"
              >
                ${course.price}
              </ThemedText>
            </View>

            {course.category && (
              <View
                className={`px-3 py-1 rounded-full ${
                  isDark ? "bg-neutral-700" : "bg-neutral-100"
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
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  },
);

export default function CoursesScreen() {
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const { t } = useLanguage();

  const [courses, setCourses] = useState<CourseWithInstructor[]>([]);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchData = useCallback(
    async (pageNumber = 1, showLoading = true) => {
      try {
        if (showLoading && pageNumber === 1) setLoading(true);
        setError(null);

        const [coursesRes, instructorsRes, savedBookmarks] = await Promise.all([
          axios.get("https://api.freeapi.app/api/v1/public/randomproducts", {
            params: { page: pageNumber, limit: 10 },
            timeout: 10000,
          }),
          axios.get("https://api.freeapi.app/api/v1/public/randomusers", {
            params: { page: 1, limit: 10 },
            timeout: 10000,
          }),
          getBookmarks(),
        ]);

        const coursesData: Course[] = coursesRes.data.data.data || [];
        const instructorsData: Instructor[] =
          instructorsRes.data.data.data || [];

        const coursesWithInstructors: CourseWithInstructor[] = coursesData.map(
          (course, index) => ({
            ...course,
            instructor: instructorsData[index % instructorsData.length],
            isBookmarked: savedBookmarks.includes(course.id),
          }),
        );

        setHasMore(coursesData.length > 0);

        setCourses((prev) =>
          pageNumber === 1
            ? coursesWithInstructors
            : [...prev, ...coursesWithInstructors],
        );

        setBookmarks(savedBookmarks);
      } catch (err: any) {
        setError(t("errors.unknownError"));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [t],
  );

  useFocusEffect(
    useCallback(() => {
      fetchData(1);
    }, []),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setPage(1);
    setHasMore(true);
    fetchData(1, false);
  }, [fetchData]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchData(nextPage, false);
    }
  }, [page, loading, hasMore, fetchData]);

  const handleBookmarkToggle = useCallback(
    async (courseId: number) => {
      try {
        const isBookmarked = await toggleBookmark(courseId);

        setCourses((prev) =>
          prev.map((course) =>
            course.id === courseId ? { ...course, isBookmarked } : course,
          ),
        );

        if (isBookmarked) {
          setBookmarks((prev) => [...prev, courseId]);

          const newBookmarkCount = bookmarks.length + 1;
          if (newBookmarkCount % 5 === 0) {
            await NotificationService.showBookmarkNotification(
              newBookmarkCount,
            );
          }
        } else {
          setBookmarks((prev) => prev.filter((id) => id !== courseId));
        }
      } catch (err) {
        console.error("Error toggling bookmark:", err);
        Alert.alert(t("common.error"), t("errors.unknownError"));
      }
    },
    [bookmarks, t],
  );

  const filteredCourses = useMemo(() => {
    if (!searchQuery.trim()) return courses;

    const query = searchQuery.toLowerCase();

    return courses.filter((course) => {
      const instructorName = course.instructor
        ? `${course.instructor.name.title} ${course.instructor.name.first} ${course.instructor.name.last}`.toLowerCase()
        : "";

      return (
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        instructorName.includes(query) ||
        course.category?.toLowerCase().includes(query)
      );
    });
  }, [courses, searchQuery]);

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
      <CourseCard
        course={item}
        isDark={isDark}
        onPress={() => handleCoursePress(item)}
        onBookmarkToggle={() => handleBookmarkToggle(item.id)}
        colors={colors}
      />
    ),
    [isDark, handleCoursePress, handleBookmarkToggle, colors],
  );

  const keyExtractor = useCallback(
    (item: CourseWithInstructor) => item.id.toString(),
    [],
  );

  if (loading) {
    return (
      <ThemedView
        className="flex-1 items-center justify-center"
        lightClassName="bg-neutral-50"
        darkClassName="bg-neutral-900"
      >
        <ActivityIndicator size="large" color={colors.primary[600]} />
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
            className="text-3xl font-bold mb-4"
            lightClassName="text-neutral-900"
            darkClassName="text-white"
          >
            {t("courses.title")}
          </ThemedText>

          <View
            className={`flex-row items-center px-4 py-3 rounded-lg mb-2 ${
              isDark ? "bg-neutral-800" : "bg-white"
            }`}
          >
            <Ionicons name="search" size={20} color={colors.text.tertiary} />
            <TextInput
              className={`flex-1 ml-3 text-base ${
                isDark ? "text-white" : "text-neutral-900"
              }`}
              placeholder={t("courses.searchCourses")}
              placeholderTextColor={colors.text.tertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={colors.text.tertiary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {error ? (
          <View className="flex-1 items-center justify-center px-4">
            <Ionicons
              name="cloud-offline-outline"
              size={64}
              color={colors.text.tertiary}
            />
            <ThemedText className="text-lg font-semibold mt-4 mb-2">
              {t("common.error")}
            </ThemedText>
            <ThemedText
              className="text-center mb-4"
              lightClassName="text-neutral-600"
              darkClassName="text-neutral-400"
            >
              {error}
            </ThemedText>
            <TouchableOpacity
              onPress={() => fetchData()}
              className="bg-primary-600 px-6 py-3 rounded-lg"
            >
              <ThemedText className="text-white font-semibold">
                {t("errors.tryAgain")}
              </ThemedText>
            </TouchableOpacity>
          </View>
        ) : filteredCourses.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <Ionicons
              name="search-outline"
              size={64}
              color={colors.text.tertiary}
            />
            <ThemedText className="text-lg font-semibold mt-4">
              {t("common.noResults")}
            </ThemedText>
          </View>
        ) : (
          <FlatList
            data={filteredCourses}
            renderItem={renderCourseItem}
            keyExtractor={keyExtractor}
            contentContainerClassName="px-4 pb-4"
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary[600]}
                colors={[colors.primary[600]]}
              />
            }
            removeClippedSubviews={true}
            maxToRenderPerBatch={10}
            windowSize={10}
            initialNumToRender={5}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              hasMore && !searchQuery ? (
                <ActivityIndicator style={{ marginVertical: 16 }} />
              ) : null
            }
          />
        )}
      </ThemedView>
    </SafeAreaView>
  );
}
