import React from 'react';
import { View, ViewProps } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

interface ThemedViewProps extends ViewProps {
  lightClassName?: string;
  darkClassName?: string;
}

export function ThemedView({ 
  lightClassName = '', 
  darkClassName = '', 
  className = '',
  children,
  ...props 
}: ThemedViewProps) {
  const { isDark } = useTheme();
  
  return (
    <View
      className={`
        ${className}
        ${isDark ? darkClassName : lightClassName}
      `}
      {...props}
    >
      {children}
    </View>
  );
}