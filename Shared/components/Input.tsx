import React, { useState, useCallback, forwardRef } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Pressable,
  TextInputProps,
  ViewStyle,
  Platform,
} from 'react-native';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  required?: boolean;
}

// NOTE: Update COLORS from your theme before using.
const COLORS = {
  primary: '#6750A4',
  onSurface: '#1C1B1F',
  onSurfaceVariant: '#49454F',
  outline: '#79747E',
  outlineVariant: '#CAC4D0',
  surface: '#FFFBFE',
  surfaceVariant: '#E7E0EC',
  error: '#B3261E',
  errorContainer: '#F9DEDC',
};

export const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      onRightIconPress,
      containerStyle,
      required,
      onFocus,
      onBlur,
      ...textInputProps
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);

    const handleFocus = useCallback(
      (e: any) => {
        setIsFocused(true);
        onFocus?.(e);
      },
      [onFocus]
    );

    const handleBlur = useCallback(
      (e: any) => {
        setIsFocused(false);
        onBlur?.(e);
      },
      [onBlur]
    );

    const borderColor = error
      ? COLORS.error
      : isFocused
      ? COLORS.primary
      : COLORS.outlineVariant;

    const labelColor = error
      ? COLORS.error
      : isFocused
      ? COLORS.primary
      : COLORS.onSurfaceVariant;

    return (
      <View style={[styles.container, containerStyle]}>
        {label && (
          <Text style={[styles.label, { color: labelColor }]}>
            {label}
            {required && <Text style={styles.required}> *</Text>}
          </Text>
        )}

        <View
          style={[
            styles.inputContainer,
            {
              borderColor,
              borderWidth: isFocused ? 2 : 1,
              backgroundColor: error ? COLORS.errorContainer + '20' : COLORS.surface,
            },
          ]}
        >
          {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

          <TextInput
            ref={ref}
            style={[
              styles.input,
              { color: COLORS.onSurface },
              leftIcon ? styles.inputWithLeftIcon : undefined,
              rightIcon ? styles.inputWithRightIcon : undefined,
              textInputProps.multiline ? styles.multilineInput : undefined,
            ]}
            placeholderTextColor={COLORS.onSurfaceVariant + '80'}
            onFocus={handleFocus}
            onBlur={handleBlur}
            selectionColor={COLORS.primary}
            cursorColor={COLORS.primary}
            {...textInputProps}
          />

          {rightIcon && (
            <Pressable
              onPress={onRightIconPress}
              style={styles.rightIcon}
              hitSlop={8}
            >
              {rightIcon}
            </Pressable>
          )}
        </View>

        {(error || helperText) && (
          <Text
            style={[
              styles.helperText,
              { color: error ? COLORS.error : COLORS.onSurfaceVariant },
            ]}
          >
            {error || helperText}
          </Text>
        )}
      </View>
    );
  }
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
    letterSpacing: 0.1,
  },
  required: {
    color: '#B3261E',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    letterSpacing: 0.25,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  inputWithLeftIcon: {
    paddingLeft: 8,
  },
  inputWithRightIcon: {
    paddingRight: 8,
  },
  leftIcon: {
    paddingLeft: 14,
  },
  rightIcon: {
    paddingRight: 14,
  },
  helperText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
    letterSpacing: 0.4,
  },
});
