import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  TouchableOpacityProps,
} from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  ...props
}: ButtonProps) {
  const { isDark } = useTheme();
  
  const baseClasses = 'rounded-lg items-center justify-center flex-row';
  
  const variantClasses = {
    primary: isDark 
      ? 'bg-primary-600 active:bg-primary-700' 
      : 'bg-primary-600 active:bg-primary-700',
    secondary: isDark
      ? 'bg-neutral-700 active:bg-neutral-600'
      : 'bg-neutral-200 active:bg-neutral-300',
    outline: isDark
      ? 'border-2 border-primary-500 bg-transparent active:bg-primary-900'
      : 'border-2 border-primary-600 bg-transparent active:bg-primary-50',
    ghost: isDark
      ? 'bg-transparent active:bg-neutral-800'
      : 'bg-transparent active:bg-neutral-100',
  };
  
  const sizeClasses = {
    sm: 'px-3 py-2 h-9',
    md: 'px-4 py-3 h-12',
    lg: 'px-6 py-4 h-14',
  };
  
  const textVariantClasses = {
    primary: 'text-white',
    secondary: isDark ? 'text-white' : 'text-neutral-900',
    outline: isDark ? 'text-primary-400' : 'text-primary-600',
    ghost: isDark ? 'text-primary-400' : 'text-primary-600',
  };
  
  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };
  
  const disabledClasses = disabled || loading ? 'opacity-50' : '';
  const widthClasses = fullWidth ? 'w-full' : '';
  
  return (
    <TouchableOpacity
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${disabledClasses}
        ${widthClasses}
      `}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? '#ffffff' : (isDark ? '#7dd3fc' : '#0284c7')}
          size="small"
        />
      ) : (
        <Text
          className={`
            font-semibold
            ${textVariantClasses[variant]}
            ${textSizeClasses[size]}
          `}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}