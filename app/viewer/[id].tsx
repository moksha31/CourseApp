import { Button } from "@/components/ui/Button";
import { ThemedText } from "@/components/ui/ThemedText";
import { ThemedView } from "@/components/ui/ThemedView";
import { useTheme } from "@/contexts/ThemeContext";
import { CourseWithInstructor } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

export default function CourseViewerScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { isDark, colors } = useTheme();
  const webViewRef = useRef<WebView>(null);

  const course: CourseWithInstructor = params.courseData
    ? JSON.parse(params.courseData as string)
    : null;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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

  const generateCourseHTML = () => {
    const localImage =
      Platform.OS === "android"
        ? "file:///android_asset/" +
          Image.resolveAssetSource(
            require("../../assets/images/courseImage.jpg"),
          )
            .uri.split("/")
            .pop()
        : Image.resolveAssetSource(
            require("../../assets/images/courseImage.jpg"),
          ).uri;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${course.title}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: ${colors.background.primary};
      color: ${colors.text.primary};
      padding: 20px;
      line-height: 1.6;
    }
    
    .header {
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 2px solid ${colors.border.light};
    }
    
    .course-image {
      width: 100%;
      height: 200px;
      object-fit: cover;
      border-radius: 12px;
      margin-bottom: 20px;
    }
    
    h1 {
      font-size: 28px;
      margin-bottom: 10px;
      color: ${colors.text.primary};
    }
    
    .instructor {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
    }
    
    .instructor-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
    }
    
    .instructor-info {
      display: flex;
      flex-direction: column;
    }
    
    .instructor-label {
      font-size: 12px;
      color: ${colors.text.tertiary};
    }
    
    .instructor-name {
      font-size: 16px;
      font-weight: 600;
    }
    
    .price {
      font-size: 32px;
      font-weight: bold;
      color: ${colors.primary[600]};
      margin-bottom: 20px;
    }
    
    .section {
      margin-bottom: 30px;
    }
    
    .section-title {
      font-size: 22px;
      font-weight: 600;
      margin-bottom: 15px;
      color: ${colors.text.primary};
    }
    
    .description {
      font-size: 16px;
      color: ${colors.text.secondary};
      margin-bottom: 20px;
    }
    
    .lessons {
      list-style: none;
    }
    
    .lesson-item {
      background-color: ${colors.background.secondary};
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 10px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .lesson-icon {
      width: 40px;
      height: 40px;
      background-color: ${colors.primary[600]};
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
    }
    
    .lesson-content {
      flex: 1;
    }
    
    .lesson-title {
      font-weight: 600;
      margin-bottom: 4px;
    }
    
    .lesson-duration {
      font-size: 14px;
      color: ${colors.text.tertiary};
    }
    
    .features {
      display: grid;
      gap: 10px;
    }
    
    .feature-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background-color: ${colors.background.secondary};
      border-radius: 8px;
    }
    
    .check-icon {
      color: ${colors.success.DEFAULT};
      font-size: 20px;
    }
    
    .message-from-app {
      background-color: ${colors.background.secondary};
      padding: 15px;
      border-radius: 8px;
      margin-top: 20px;
      border-left: 4px solid ${colors.primary[600]};
    }
    
    .message-from-app strong {
      color: ${colors.primary[600]};
    }
  </style>
</head>
<body>
  <div class="header">
    <img src="${localImage}" alt="${course.title}" class="course-image" />
    <h1>${course.title}</h1>
    
    ${
      course.instructor
        ? `
    <div class="instructor">
      <img src="${course.instructor.picture.medium}" alt="${course.instructor.name.title}{" "}
                    ${course.instructor.name.first} ${course.instructor.name.last}" class="instructor-avatar" />
      <div class="instructor-info">
        <span class="instructor-label">Instructor</span>
        <span class="instructor-name">${course.instructor.name.title} ${course.instructor.name.first} ${course.instructor.name.last}</span>
      </div>
    </div>
    `
        : ""
    }
    
    <div class="price">$${course.price}</div>
  </div>
  
  <div class="section">
    <h2 class="section-title">About This Course</h2>
    <p class="description">${course.description}</p>
  </div>
  
  <div class="section">
    <h2 class="section-title">What You'll Learn</h2>
    <div class="features">
      <div class="feature-item">
        <span class="check-icon">✓</span>
        <span>Master the fundamentals and core concepts</span>
      </div>
      <div class="feature-item">
        <span class="check-icon">✓</span>
        <span>Build real-world projects from scratch</span>
      </div>
      <div class="feature-item">
        <span class="check-icon">✓</span>
        <span>Get lifetime access to course materials</span>
      </div>
      <div class="feature-item">
        <span class="check-icon">✓</span>
        <span>Receive a certificate of completion</span>
      </div>
    </div>
  </div>
  
  <div class="section">
    <h2 class="section-title">Course Content</h2>
    <ul class="lessons">
      <li class="lesson-item">
        <div class="lesson-icon">1</div>
        <div class="lesson-content">
          <div class="lesson-title">Introduction & Getting Started</div>
          <div class="lesson-duration">15 minutes</div>
        </div>
      </li>
      <li class="lesson-item">
        <div class="lesson-icon">2</div>
        <div class="lesson-content">
          <div class="lesson-title">Core Concepts and Fundamentals</div>
          <div class="lesson-duration">45 minutes</div>
        </div>
      </li>
      <li class="lesson-item">
        <div class="lesson-icon">3</div>
        <div class="lesson-content">
          <div class="lesson-title">Hands-on Practice Sessions</div>
          <div class="lesson-duration">60 minutes</div>
        </div>
      </li>
      <li class="lesson-item">
        <div class="lesson-icon">4</div>
        <div class="lesson-content">
          <div class="lesson-title">Building Your First Project</div>
          <div class="lesson-duration">90 minutes</div>
        </div>
      </li>
      <li class="lesson-item">
        <div class="lesson-icon">5</div>
        <div class="lesson-content">
          <div class="lesson-title">Advanced Techniques</div>
          <div class="lesson-duration">75 minutes</div>
        </div>
      </li>
      <li class="lesson-item">
        <div class="lesson-icon">6</div>
        <div class="lesson-content">
          <div class="lesson-title">Final Project & Certification</div>
          <div class="lesson-duration">120 minutes</div>
        </div>
      </li>
    </ul>
  </div>
  
  <div class="message-from-app">
    <strong>Message from the app:</strong> This course content is being displayed in a WebView component. Communication between the native app and WebView is enabled via headers and JavaScript injection.
  </div>
  
  <script>
    // Example of receiving messages from React Native
    window.addEventListener('message', function(event) {
      console.log('Message from React Native:', event.data);
    });
    
    // Example of sending messages to React Native
    function sendMessageToApp(message) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(message));
      }
    }
    
    // Send course loaded message
    sendMessageToApp({ type: 'COURSE_LOADED', courseId: ${course.id} });
  </script>
</body>
</html>
    `;
  };

  const handleError = () => {
    setError(true);
    setLoading(false);
    Alert.alert(
      "Failed to Load Content",
      "Unable to load course content. Please check your internet connection and try again.",
      [
        { text: "Cancel", style: "cancel", onPress: () => router.back() },
        { text: "Retry", onPress: () => handleRetry() },
      ],
    );
  };

  const handleRetry = () => {
    setError(false);
    setLoading(true);
    webViewRef.current?.reload();
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log("Message from WebView:", data);
      if (data.type === "COURSE_LOADED") {
        console.log("Course loaded in WebView:", data.courseId);
      }
    } catch (error) {
      console.error("Error parsing WebView message:", error);
    }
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
            isDark
              ? "bg-neutral-900 border-b border-neutral-800"
              : "bg-white border-b border-neutral-200"
          }`}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            <Ionicons name="close" size={24} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        {error ? (
          <View className="flex-1 items-center justify-center px-6">
            <Ionicons
              name="alert-circle-outline"
              size={80}
              color={colors.text.tertiary}
            />
            <ThemedText className="text-xl font-bold mt-4 mb-2 text-center">
              Failed to Load
            </ThemedText>
            <ThemedText
              className="text-center mb-6"
              lightClassName="text-neutral-600"
              darkClassName="text-neutral-400"
            >
              Unable to load course content. Please check your connection.
            </ThemedText>
            <Button title="Retry" variant="primary" onPress={handleRetry} />
          </View>
        ) : (
          <>
            <WebView
              ref={webViewRef}
              source={{ html: generateCourseHTML() }}
              onLoadStart={() => setLoading(true)}
              onLoadEnd={() => setLoading(false)}
              onError={handleError}
              onHttpError={handleError}
              onMessage={handleMessage}
              style={{
                flex: 1,
                backgroundColor: colors.background.primary,
              }}
              injectedJavaScriptBeforeContentLoaded={`
                window.courseId = ${course.id};
                window.courseName = "${course.title}";
                window.isDarkMode = ${isDark};
              `}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              cacheEnabled={true}
              cacheMode="LOAD_CACHE_ELSE_NETWORK"
              originWhitelist={["*"]}
              allowFileAccess={true}
              allowFileAccessFromFileURLs={true}
              allowUniversalAccessFromFileURLs={true}
            />
            {loading && (
              <View
                className="absolute inset-0 items-center justify-center"
                style={{
                  backgroundColor: isDark
                    ? "rgba(23, 23, 23, 0.8)"
                    : "rgba(255, 255, 255, 0.8)",
                }}
              >
                <ActivityIndicator size="large" color={colors.primary[600]} />
                <ThemedText className="mt-4">Loading course...</ThemedText>
              </View>
            )}
          </>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}
