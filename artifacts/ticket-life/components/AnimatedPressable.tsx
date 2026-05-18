import * as Haptics from 'expo-haptics';
import React from 'react';
import { Platform, Pressable, PressableProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

interface Props extends PressableProps {
  children: React.ReactNode;
  scale?: number;
  haptic?: boolean;
}

const AnimatedPressableRaw = Animated.createAnimatedComponent(Pressable);

export default function AnimatedPressable({
  children,
  style,
  onPress,
  scale = 0.95,
  haptic = true,
  ...rest
}: Props) {
  const pressed = useSharedValue(0);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(1 - pressed.value * (1 - scale), { damping: 15, stiffness: 300 }) }],
  }));

  return (
    <AnimatedPressableRaw
      style={[animStyle, style as any]}
      onPressIn={() => {
        pressed.value = 1;
        if (haptic && Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }}
      onPressOut={() => {
        pressed.value = 0;
      }}
      onPress={onPress}
      {...rest}
    >
      {children}
    </AnimatedPressableRaw>
  );
}
