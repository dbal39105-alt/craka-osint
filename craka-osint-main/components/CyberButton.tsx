import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface CyberButtonProps {
  label: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
  fullWidth?: boolean;
}

export function CyberButton({
  label,
  onPress,
  isLoading,
  disabled,
  variant = "primary",
  fullWidth = true,
}: CyberButtonProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bg =
    variant === "primary"
      ? colors.primary
      : variant === "danger"
      ? colors.destructive
      : colors.muted;

  const fg =
    variant === "primary"
      ? colors.primaryForeground
      : variant === "danger"
      ? "#fff"
      : colors.foreground;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || isLoading}
      onPressIn={() => { scale.value = withSpring(0.96); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      style={fullWidth ? { width: "100%" } : undefined}
    >
      <Animated.View
        style={[
          styles.btn,
          { backgroundColor: bg, opacity: disabled || isLoading ? 0.6 : 1 },
          animStyle,
        ]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={fg} />
        ) : (
          <Text style={[styles.label, { color: fg, fontFamily: "Inter_700Bold" }]}>
            {label}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 50,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  label: {
    fontSize: 15,
    letterSpacing: 0.5,
  },
});
