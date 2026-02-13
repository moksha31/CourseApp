import { useTheme } from '@/contexts/ThemeContext';
import React, { forwardRef } from 'react';
import { Text, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
}

export const Input = forwardRef<TextInput, InputProps>(({ label, error, icon, rightIcon, onRightIconPress, ...props }, ref) => {
  const { isDark, colors } = useTheme();
  
  return (
    <View className="w-full">
      {label && (
        <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
          {label}
        </Text>
      )}
      
      <View className="relative">
        {icon && (
          <View className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
            {icon}
          </View>
        )}
        
        <TextInput
          ref={ref}
          className={`
            h-12 px-4 rounded-lg border
            ${icon ? 'pl-10' : 'pl-4'}
            ${rightIcon ? 'pr-10' : 'pr-4'}
            ${error 
              ? 'border-error' 
              : isDark 
                ? 'border-neutral-700 bg-neutral-800 text-white' 
                : 'border-neutral-300 bg-white text-neutral-900'
            }
            focus:border-primary-600
          `}
          placeholderTextColor={colors.text.tertiary}
          {...props}
        />

        {rightIcon && (
          <View className="absolute right-3 top-1/2 -translate-y-1/2 z-10">
            {onRightIconPress ? (
              <TouchableOpacity onPress={onRightIconPress}>
                {rightIcon}
              </TouchableOpacity>
            ) : (
              rightIcon
            )}
          </View>
        )}
      </View>
      
      {error && (
        <Text className="text-sm text-error mt-1">{error}</Text>
      )}
    </View>
  );
});

Input.displayName = 'Input';