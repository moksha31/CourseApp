import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKeys, User } from '../types';

// Secure storage for sensitive data (auth token) - ONLY STRINGS
export const saveAuthToken = async (token: string): Promise<void> => {
  if (typeof token !== 'string') {
    throw new Error('Token must be a string');
  }
  await SecureStore.setItemAsync(StorageKeys.AUTH_TOKEN, token);
};

export const getAuthToken = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync(StorageKeys.AUTH_TOKEN);
};

export const removeAuthToken = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(StorageKeys.AUTH_TOKEN);
};

// Async storage for non-sensitive data (USER DATA MUST BE JSON STRING)
export const saveUserData = async (user: User): Promise<void> => {
  await AsyncStorage.setItem(StorageKeys.USER_DATA, JSON.stringify(user));
};

export const getUserData = async (): Promise<User | null> => {
  const data = await AsyncStorage.getItem(StorageKeys.USER_DATA);
  return data ? JSON.parse(data) : null;
};

export const removeUserData = async (): Promise<void> => {
  await AsyncStorage.removeItem(StorageKeys.USER_DATA);
};

// Bookmarks management
export const getBookmarks = async (): Promise<number[]> => {
  const data = await AsyncStorage.getItem(StorageKeys.BOOKMARKS);
  return data ? JSON.parse(data) : [];
};

export const saveBookmarks = async (bookmarks: number[]): Promise<void> => {
  await AsyncStorage.setItem(StorageKeys.BOOKMARKS, JSON.stringify(bookmarks));
};

export const toggleBookmark = async (courseId: number): Promise<boolean> => {
  const bookmarks = await getBookmarks();
  const index = bookmarks.indexOf(courseId);
  
  if (index > -1) {
    bookmarks.splice(index, 1);
    await saveBookmarks(bookmarks);
    return false;
  } else {
    bookmarks.push(courseId);
    await saveBookmarks(bookmarks);
    return true;
  }
};

// ✅ ADDED: Enrolled courses management
export const getEnrolledCourses = async (): Promise<number[]> => {
  const data = await AsyncStorage.getItem(StorageKeys.ENROLLED_COURSES);
  return data ? JSON.parse(data) : [];
};

export const saveEnrolledCourses = async (courses: number[]): Promise<void> => {
  await AsyncStorage.setItem(StorageKeys.ENROLLED_COURSES, JSON.stringify(courses));
};

export const enrollInCourse = async (courseId: number): Promise<boolean> => {
  const enrolled = await getEnrolledCourses();
  if (!enrolled.includes(courseId)) {
    enrolled.push(courseId);
    await saveEnrolledCourses(enrolled);
    return true;
  }
  return false;
};

export const isEnrolledInCourse = async (courseId: number): Promise<boolean> => {
  const enrolled = await getEnrolledCourses();
  return enrolled.includes(courseId);
};

// Last opened timestamp
export const updateLastOpened = async (): Promise<void> => {
  await AsyncStorage.setItem(StorageKeys.LAST_OPENED, new Date().toISOString());
};

export const getLastOpened = async (): Promise<Date | null> => {
  const data = await AsyncStorage.getItem(StorageKeys.LAST_OPENED);
  return data ? new Date(data) : null;
};

// Clear all data
export const clearAllData = async (): Promise<void> => {
  await removeUserData();
  await AsyncStorage.clear();
};