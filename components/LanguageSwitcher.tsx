import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

export function LanguageSwitcher() {
  const { currentLanguage, availableLanguages, changeLanguage, t } = useLanguage();
  const { isDark } = useTheme();

  return (
    <View className={`p-4 rounded-lg ${isDark ? 'bg-neutral-800' : 'bg-neutral-100'}`}>
      <Text className={`text-sm font-semibold mb-3 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
        {t('profile.language')}
      </Text>

      <View className="gap-2">
        {availableLanguages.map((language) => (
          <TouchableOpacity
            key={language.code}
            onPress={() => changeLanguage(language.code)}
            className={`
              p-3 rounded-lg flex-row justify-between items-center
              ${currentLanguage === language.code
                ? isDark
                  ? 'bg-primary-600'
                  : 'bg-primary-600'
                : isDark
                  ? 'bg-neutral-700'
                  : 'bg-white border border-neutral-300'
              }
            `}
          >
            <View>
              <Text
                className={`font-medium
                  ${currentLanguage === language.code
                    ? 'text-white'
                    : isDark
                      ? 'text-neutral-200'
                      : 'text-neutral-900'
                  }
                `}
              >
                {language.nativeName}
              </Text>
              <Text
                className={`text-xs
                  ${currentLanguage === language.code
                    ? 'text-white opacity-80'
                    : isDark
                      ? 'text-neutral-400'
                      : 'text-neutral-600'
                  }
                `}
              >
                {language.name}
              </Text>
            </View>

            {currentLanguage === language.code && (
              <Text className="text-white text-lg">✓</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}