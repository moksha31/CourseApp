import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export function ThemeSwitcher() {
  const { themeMode, setThemeMode, isDark, colors } = useTheme();
  const { t } = useLanguage();
  
  const modes: Array<{ value: 'light' | 'dark'; label: string; icon: string }> = [
    { value: 'light', label: t('theme.light'), icon: '☀️' },
    { value: 'dark', label: t('theme.dark'), icon: '🌙' },
  ];
  
  return (
    <View 
      className={`p-4 rounded-lg`}
      style={{ backgroundColor: isDark ? colors.background.tertiary : colors.background.secondary }}
    >
      <Text className={`text-sm font-semibold mb-3`} style={{ color: colors.text.secondary }}>
        {t("profile.theme")}
      </Text>
      
      <View className="flex-row gap-2">
        {modes.map((mode) => (
          <TouchableOpacity
            key={mode.value}
            onPress={() => setThemeMode(mode.value)}
            className={`
              flex-1 py-3 rounded-lg items-center
              ${themeMode === mode.value
                ? isDark 
                  ? 'bg-primary-600' 
                  : 'bg-primary-600'
                : isDark
                  ? 'bg-neutral-700'
                  : 'bg-white border border-neutral-300'
              }
            `}
          >
            <Text className="text-2xl mb-1">{mode.icon}</Text>
            <Text
              className={`text-xs font-medium
                ${themeMode === mode.value
                  ? 'text-white'
                  : isDark
                    ? 'text-neutral-400'
                    : 'text-neutral-600'
                }
              `}
            >
              {mode.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}