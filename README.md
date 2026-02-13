# CourseApp 📚

A modern, cross-platform mobile learning application built with React Native and Expo. Browse courses, bookmark favorites, manage your profile, and enjoy a seamless learning experience with full localization support (English & Hindi) and dark mode.

## ✨ Features

- **Course Browsing**: Explore a wide variety of courses with detailed information
- **Search & Filter**: Find courses quickly with real-time search functionality
- **Bookmarks**: Save your favorite courses for easy access
- **Profile Management**: Upload custom avatars and manage your account
- **Localization**: Full support for English and Hindi languages
- **Dark Mode**: Beautiful dark theme with seamless switching
- **Offline Support**: Bookmarks and enrolled courses persist locally
- **Push Notifications**: Get notified about bookmarks and course updates
- **WebView Integration**: Rich course content display with native-web communication

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for macOS) or Android Studio (for Android development)
- Cloudinary account (for image uploads)

## 🚀 Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd CourseApp
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
EXPO_PUBLIC_API_BASE_URL=https://api.freeapi.app/api/v1
EXPO_PUBLIC_API_TIMEOUT=10000
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

### 4. Start the Development Server

```bash
npm start
```

This will start the Expo development server. You can then:

- Press `i` to open iOS Simulator
- Press `a` to open Android Emulator
- Scan the QR code with Expo Go app on your physical device

### 5. Run on Specific Platforms

**iOS:**

```bash
npm run ios
```

**Android:**

```bash
npm run android
```

## 🏗️ Architecture & Key Decisions

### Project Structure

```
CourseApp/
├── app/                    # Expo Router screens
│   ├── (auth)/            # Authentication screens
│   ├── (tabs)/            # Main tab navigation screens
│   ├── course/            # Course detail screens
│   └── viewer/            # Course content viewer
├── components/            # Reusable UI components
│   └── ui/               # Base UI components (Button, Input, etc.)
├── contexts/             # React Context providers
│   ├── AuthContext.tsx   # Authentication state
│   ├── ThemeContext.tsx  # Theme management
│   └── LanguageContext.tsx # Localization
├── services/             # API and service layer
│   ├── api.ts           # API client
│   ├── cloudinary.ts    # Image upload service
│   ├── notifications.ts # Push notifications
│   └── storage.ts       # AsyncStorage utilities
├── constants/            # App constants and configuration
│   ├── theme.ts         # Theme tokens and colors
│   └── config.ts        # App configuration
├── locales/             # Translation files
│   ├── en.json          # English translations
│   └── hi.json          # Hindi translations
└── types/               # TypeScript type definitions
```

### Key Architectural Decisions

1. **Expo Router for Navigation**
   - File-based routing for intuitive navigation structure
   - Type-safe navigation with TypeScript
   - Automatic deep linking support

2. **Context API for State Management**
   - Lightweight solution for authentication, theme, and language state
   - No external state management library needed
   - Easy to understand and maintain

3. **NativeWind for Styling**
   - Tailwind CSS utility classes for React Native
   - Consistent styling across the app
   - Dark mode support with class-based theming

4. **Centralized Theme System**
   - All colors defined in `constants/theme.ts`
   - Dynamic theme switching without hardcoded values
   - Consistent design tokens across the app

5. **AsyncStorage for Persistence**
   - Bookmarks and enrolled courses stored locally
   - Authentication tokens securely stored
   - Offline-first approach for key features

6. **Cloudinary for Image Management**
   - Profile picture uploads
   - Optimized image delivery
   - Easy integration with React Native

7. **i18next for Localization**
   - Support for multiple languages (English & Hindi)
   - Easy to add more languages
   - Type-safe translation keys

## 🔧 Environment Variables

| Variable                               | Description              | Required | Default      |
| -------------------------------------- | ------------------------ | -------- | ------------ |
| `EXPO_PUBLIC_API_BASE_URL`             | Backend API base URL     | Yes      | Empty string |
| `EXPO_PUBLIC_API_TIMEOUT`              | API request timeout (ms) | Yes      | 10000        |
| `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME`    | Cloudinary cloud name    | Yes      | -            |
| `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Cloudinary upload preset | Yes      | -            |

### Setting up Cloudinary

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. Go to Settings → Upload → Upload presets
3. Create a new unsigned upload preset
4. Copy your cloud name and preset name to `.env`

## ⚠️ Known Issues & Limitations

### API Image Issues

1. **Course Thumbnail Images (404 Errors)**
   - The course thumbnail images from the public API return 404 errors
   - **Workaround**: App uses a static placeholder image (`assets/images/courseImage.jpg`) for all courses
   - This ensures consistent UI without broken images

2. **Profile Images (404 Errors)**
   - Profile images from the API are unavailable
   - **Workaround**: When images fail to load, a white/gray placeholder is shown
   - Uploading a custom profile image via Cloudinary works correctly

3. **Authentication Token Issue**
   - The API registration endpoint returns a success message but no authentication token
   - API indicates "verification code sent successfully" but no code is received
   - **Workaround**: App treats successful registration response as authentication success
   - User data is stored locally without token-based authentication

### Other Limitations

- **No Real Course Content**: Course content is generated HTML for demonstration
- **Limited Offline Support**: Only bookmarks and basic data cached locally

## 📱 Building the App

### Development Build

To create a development build APK for Android:

```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login to Expo account
eas login

# Configure the project
eas build:configure

# Build for Android
eas build --platform android --profile development
```

### Production Build

For a production-ready APK:

```bash
eas build --platform android --profile production
```

### Local Build (Android)

If you prefer to build locally:

```bash
# Generate Android build
npx expo prebuild && cd android && ./gradlew assembleRelease

# APK will be located at:
# android/app/build/outputs/apk/release/app-release.apk
```

## Demo Videos

**IPhone 13 mini(Simulator)**

[Link](https://drive.google.com/file/d/1N2e5IRJeJ_8qfDHDJ0lTn0TNmBUAPCZm/view?usp=sharing)

**Samsung Galaxy F62(Real Device)**

[Link](https://drive.google.com/file/d/1wCbGj3Q_EdvvHZOJU6zCTjO2ZM7i4gFK/view?usp=drive_link)

## Build APK

Unzip apk/app-release.apk.zip and install apk/app-release.apk on your device

## 🎨 Screenshots

![alt text](<Simulator Screenshot - iPhone 13 mini - 2026-02-13 at 10.22.50.png>)
![alt text](<Simulator Screenshot - iPhone 13 mini - 2026-02-13 at 10.22.45.png>)
![alt text](<Simulator Screenshot - iPhone 13 mini - 2026-02-13 at 10.19.54.png>)
![alt text](<Simulator Screenshot - iPhone 13 mini - 2026-02-13 at 10.22.22.png>)
![alt text](<Simulator Screenshot - iPhone 13 mini - 2026-02-13 at 10.22.35.png>)
![alt text](<Simulator Screenshot - iPhone 13 mini - 2026-02-13 at 10.20.43.png>)
![alt text](<Simulator Screenshot - iPhone 13 mini - 2026-02-13 at 10.21.58.png>)
![alt text](<Simulator Screenshot - iPhone 13 mini - 2026-02-13 at 10.19.20.png>)

### Main Screens

**Courses Screen (Light & Dark)**

- Browse all available courses
- Search functionality
- Bookmark courses

**Course Detail**

- View course information
- See instructor details
- Enroll in courses

**Bookmarks**

- View saved courses
- Quick access to favorites
- Remove bookmarks

**Profile**

- User information
- Upload custom avatar
- Theme and language settings
- View enrolled courses and bookmarks count

**Authentication**

- Login screen
- Registration with validation
- Password visibility toggle

### Features Showcase

- **Localization**: Switch between English and Hindi
- **Dark Mode**: Beautiful dark theme throughout the app
- **Course Viewer**: WebView integration for rich content
- **Notifications**: Bookmark milestone notifications

## 📦 Dependencies

### Core

- React Native 0.81.5
- Expo SDK 54
- Expo Router 6.0

### UI & Styling

- NativeWind 4.2
- Tailwind CSS 3.3
- Expo Vector Icons

### State & Storage

- React Context API
- AsyncStorage
- Expo Secure Store

### Networking

- Axios
- React Native NetInfo

### Features

- Expo Image Picker
- Expo Notifications
- React Native WebView
- i18next for localization

## 📄 License

This project is for educational and demonstration purposes.

## 👨‍💻 Developer Notes

### Code Quality

- TypeScript for type safety
- ESLint for code quality
- Consistent code formatting
- Component-based architecture

### Performance Optimizations

- React.memo for expensive components
- useCallback for event handlers
- FlatList virtualization for long lists
- Image caching enabled

### Accessibility

- Semantic HTML in WebView content
- Proper contrast ratios
- Touch target sizes
- Screen reader support

---

**Built with ❤️ using React Native & Expo**
