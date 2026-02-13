import React from 'react';
import { Text, TextProps } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

interface ThemedTextProps extends TextProps {
  lightClassName?: string;
  darkClassName?: string;
}

export function ThemedText({ 
  lightClassName = 'text-neutral-900', 
  darkClassName = 'text-neutral-100', 
  className = '',
  children,
  ...props 
}: ThemedTextProps) {
  const { isDark } = useTheme();
  
  return (
    <Text
      className={`
        ${className}
        ${isDark ? darkClassName : lightClassName}
      `}
      {...props}
    >
      {children}
    </Text>
  );
}