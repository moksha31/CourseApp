import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Text, TouchableOpacity, View } from 'react-native';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { ThemedText } from './ui/ThemedText';

interface AvatarPickerProps {
  onImageSelected: (uri: string) => void;
  currentImage?: string;
  uploading?: boolean;
}

export function AvatarPicker({ onImageSelected, currentImage, uploading }: AvatarPickerProps) {
  const { isDark } = useTheme();
  const { t } = useLanguage();
  const [localImage, setLocalImage] = useState<string | null>(null);

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        t('common.permissionRequired'),
        t('profile.photoLibraryPermission')
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setLocalImage(uri);
      onImageSelected(uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        t('common.permissionRequired'),
        t('profile.cameraPermission')
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setLocalImage(uri);
      onImageSelected(uri);
    }
  };

  const showOptions = () => {
    Alert.alert(
      t('profile.choosePicture'),
      t('profile.selectOption'),
      [
        {
          text: t('profile.camera'),
          onPress: takePhoto,
        },
        {
          text: t('profile.gallery'),
          onPress: pickImage,
        },
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
      ]
    );
  };

  const displayImage = localImage || currentImage;

  return (
    <View className="items-center mb-6">
      <TouchableOpacity
        onPress={showOptions}
        disabled={uploading}
        className="relative"
      >
        <View
          className={`w-32 h-32 rounded-full items-center justify-center ${
            isDark ? 'bg-neutral-800' : 'bg-neutral-200'
          }`}
        >
          {displayImage ? (
            <Image
              source={{ uri: displayImage }}
              className="w-full h-full rounded-full"
              resizeMode="cover"
            />
          ) : (
            <Text className="text-6xl">👤</Text>
          )}

          {/* Loading Overlay */}
          {uploading && (
            <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
              <ActivityIndicator color="#ffffff" />
            </View>
          )}
        </View>

        {/* Edit Badge */}
        <View className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-primary-600 items-center justify-center border-4 border-white">
          <Text className="text-white text-lg">📷</Text>
        </View>
      </TouchableOpacity>

      <ThemedText
        className="text-sm mt-3"
        lightClassName="text-neutral-600"
        darkClassName="text-neutral-400"
      >
        {uploading ? t('profile.uploading') : t('profile.tapToChange')}
      </ThemedText>
    </View>
  );
}