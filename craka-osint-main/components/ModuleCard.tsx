import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";
import { OsintModule } from "@/services/osint";

interface ModuleCardProps {
  module: OsintModule;
  onPress: () => void;
  compact?: boolean;
}

export function ModuleCard({ module, onPress, compact = false }: ModuleCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  function handlePress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  }

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={() => {
        scale.value = withSpring(0.95);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
    >
      <Animated.View
        style={[
          styles.card,
          compact ? styles.cardCompact : styles.cardFull,
          {
            backgroundColor: colors.card,
            borderColor: module.color + "33",
            borderWidth: 1,
          },
          animStyle,
        ]}
      >
        <View
          style={[
            styles.iconBox,
            compact ? styles.iconBoxCompact : styles.iconBoxFull,
            { backgroundColor: module.color + "20" },
          ]}
        >
          <Feather name={module.icon as any} size={compact ? 16 : 22} color={module.color} />
        </View>
        <Text
          style={[
            styles.label,
            compact ? styles.labelCompact : styles.labelFull,
            { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
          ]}
          numberOfLines={1}
        >
          {module.label}
        </Text>
        {!compact && (
          <Text
            style={[styles.credits, { color: module.color, fontFamily: "Inter_500Medium" }]}
          >
            {module.creditsRequired} cr
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cardFull: {
    padding: 16,
    gap: 10,
    flex: 1,
    minHeight: 110,
  },
  cardCompact: {
    padding: 10,
    gap: 6,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 52,
  },
  iconBox: {
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBoxFull: {
    width: 48,
    height: 48,
  },
  iconBoxCompact: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  label: {
    fontSize: 13,
    textAlign: "center",
  },
  labelCompact: {
    fontSize: 13,
    textAlign: "left",
    flex: 1,
  },
  labelFull: {
    fontSize: 13,
    textAlign: "center",
  },
  credits: {
    fontSize: 11,
  },
});
