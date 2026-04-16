import React, { useCallback } from 'react';
import { View, StyleSheet, Pressable, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type CardVariant = 'elevated' | 'filled' | 'outlined';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  onPress?: () => void;
  style?: ViewStyle;
  padding?: number;
  testID?: string;
}

// NOTE: Update COLORS from your theme before using.
const COLORS = {
  surface: '#FFFBFE',
  surfaceVariant: '#E7E0EC',
  outline: '#79747E',
  outlineVariant: '#CAC4D0',
  shadow: '#000000',
};

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  onPress,
  style,
  padding = 16,
  testID,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    if (onPress) {
      scale.value = withSpring(0.98, { damping: 15, stiffness: 200 });
    }
  }, [onPress]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  }, []);

  const variantStyle = getVariantStyle(variant);

  const Container = onPress ? AnimatedPressable : Animated.View;

  return (
    <Container
      testID={testID}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        variantStyle,
        { padding },
        animatedStyle,
        style,
      ]}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      {children}
    </Container>
  );
};

function getVariantStyle(variant: CardVariant): ViewStyle {
  switch (variant) {
    case 'elevated':
      return {
        backgroundColor: COLORS.surface,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
      };
    case 'filled':
      return {
        backgroundColor: COLORS.surfaceVariant,
      };
    case 'outlined':
      return {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.outlineVariant,
      };
  }
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: 'hidden',
  },
});
