import React, { useCallback } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type ButtonVariant = 'primary' | 'secondary' | 'outlined' | 'ghost' | 'destructive';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: ViewStyle;
  testID?: string;
}

// NOTE: This component requires theme colors to be injected.
// Copy to your project and update colors from your theme.

const COLORS = {
  primary: '#6750A4',
  onPrimary: '#FFFFFF',
  secondary: '#625B71',
  onSecondary: '#FFFFFF',
  outline: '#79747E',
  surface: '#FFFBFE',
  onSurface: '#1C1B1F',
  error: '#B3261E',
  onError: '#FFFFFF',
  disabled: '#1C1B1F1F',
  onDisabled: '#1C1B1F61',
};

const SIZE_CONFIG: Record<ButtonSize, { height: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { height: 32, paddingHorizontal: 12, fontSize: 13 },
  md: { height: 44, paddingHorizontal: 20, fontSize: 15 },
  lg: { height: 52, paddingHorizontal: 28, fontSize: 17 },
};

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  testID,
}) => {
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    if (!isDisabled) {
      scale.value = withSpring(0.97, { damping: 15, stiffness: 200 });
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
  }, [isDisabled]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  }, []);

  const sizeConfig = SIZE_CONFIG[size];
  const containerStyle = getContainerStyle(variant, isDisabled);
  const textColor = getTextColor(variant, isDisabled);

  return (
    <AnimatedPressable
      testID={testID}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={[
        styles.container,
        containerStyle,
        {
          height: sizeConfig.height,
          paddingHorizontal: sizeConfig.paddingHorizontal,
        },
        fullWidth && styles.fullWidth,
        animatedStyle,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator
          testID="loading-indicator"
          color={textColor}
          size="small"
        />
      ) : (
        <>
          {icon && iconPosition === 'left' && icon}
          <Text
            style={[
              styles.label,
              { color: textColor, fontSize: sizeConfig.fontSize },
              icon ? (iconPosition === 'left' ? styles.labelWithIconLeft : styles.labelWithIconRight) : undefined,
            ]}
          >
            {label}
          </Text>
          {icon && iconPosition === 'right' && icon}
        </>
      )}
    </AnimatedPressable>
  );
};

function getContainerStyle(variant: ButtonVariant, disabled: boolean): ViewStyle {
  if (disabled) {
    return variant === 'outlined' || variant === 'ghost'
      ? { backgroundColor: 'transparent', borderWidth: 1, borderColor: COLORS.disabled }
      : { backgroundColor: COLORS.disabled };
  }

  switch (variant) {
    case 'primary':
      return { backgroundColor: COLORS.primary };
    case 'secondary':
      return { backgroundColor: COLORS.secondary };
    case 'outlined':
      return { backgroundColor: 'transparent', borderWidth: 1, borderColor: COLORS.outline };
    case 'ghost':
      return { backgroundColor: 'transparent' };
    case 'destructive':
      return { backgroundColor: COLORS.error };
  }
}

function getTextColor(variant: ButtonVariant, disabled: boolean): string {
  if (disabled) return COLORS.onDisabled;

  switch (variant) {
    case 'primary': return COLORS.onPrimary;
    case 'secondary': return COLORS.onSecondary;
    case 'outlined': return COLORS.primary;
    case 'ghost': return COLORS.primary;
    case 'destructive': return COLORS.onError;
  }
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    gap: 8,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  labelWithIconLeft: {
    marginLeft: 4,
  },
  labelWithIconRight: {
    marginRight: 4,
  },
});
