import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface ResultDisplayProps {
  result: unknown;
  onSave?: () => void;
  isSaved?: boolean;
}

function renderValue(value: unknown, depth = 0): React.ReactNode {
  if (value === null || value === undefined) {
    return <Text style={{ color: "#5a7090", fontFamily: "Inter_400Regular" }}>null</Text>;
  }
  if (typeof value === "boolean") {
    return (
      <Text style={{ color: value ? "#00ff88" : "#ff4040", fontFamily: "Inter_600SemiBold" }}>
        {value.toString()}
      </Text>
    );
  }
  if (typeof value === "number") {
    return <Text style={{ color: "#ffb800", fontFamily: "Inter_500Medium" }}>{value}</Text>;
  }
  if (typeof value === "string") {
    if (value.startsWith("http")) {
      return <Text style={{ color: "#00d4ff", fontFamily: "Inter_400Regular" }}>{value}</Text>;
    }
    return <Text style={{ color: "#e2e8f0", fontFamily: "Inter_400Regular" }}>{value}</Text>;
  }
  if (Array.isArray(value)) {
    return (
      <View style={{ paddingLeft: depth > 0 ? 12 : 0 }}>
        {value.map((item, i) => (
          <View key={i} style={{ flexDirection: "row", marginBottom: 4 }}>
            <Text style={{ color: "#5a7090", fontFamily: "Inter_400Regular" }}>[{i}] </Text>
            {renderValue(item, depth + 1)}
          </View>
        ))}
      </View>
    );
  }
  if (typeof value === "object") {
    return (
      <View style={{ paddingLeft: depth > 0 ? 12 : 0 }}>
        {Object.entries(value as Record<string, unknown>).map(([k, v]) => (
          <View key={k} style={styles.row}>
            <Text style={styles.key}>{k}:</Text>
            <View style={{ flex: 1 }}>{renderValue(v, depth + 1)}</View>
          </View>
        ))}
      </View>
    );
  }
  return <Text style={{ color: "#e2e8f0", fontFamily: "Inter_400Regular" }}>{String(value)}</Text>;
}

export function ResultDisplay({ result, onSave, isSaved }: ResultDisplayProps) {
  const colors = useColors();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const text = JSON.stringify(result, null, 2);
    await Clipboard.setStringAsync(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleShare() {
    Alert.alert("Share", "Copy the results and share them manually.");
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.toolbar}>
        <Text style={[styles.title, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
          Result
        </Text>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={handleCopy}
            style={[styles.actionBtn, { backgroundColor: colors.muted }]}
          >
            <Feather name={copied ? "check" : "copy"} size={14} color={copied ? colors.primary : colors.mutedForeground} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onSave}
            style={[styles.actionBtn, { backgroundColor: colors.muted }]}
          >
            <Feather
              name={isSaved ? "bookmark" : "bookmark"}
              size={14}
              color={isSaved ? colors.primary : colors.mutedForeground}
            />
          </TouchableOpacity>
          {Platform.OS !== "web" && (
            <TouchableOpacity
              onPress={handleShare}
              style={[styles.actionBtn, { backgroundColor: colors.muted }]}
            >
              <Feather name="share-2" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderValue(result)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    maxHeight: 400,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#1a2535",
  },
  title: {
    fontSize: 13,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 14,
  },
  row: {
    flexDirection: "row",
    marginBottom: 6,
    gap: 8,
    flexWrap: "wrap",
  },
  key: {
    color: "#00d4ff",
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
});
