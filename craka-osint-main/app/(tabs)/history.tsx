import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useHistory } from "@/context/HistoryContext";
import { useColors } from "@/hooks/useColors";

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { history, clearHistory, savedResults, toggleSaved } = useHistory();
  const [tab, setTab] = useState<"all" | "saved">("all");

  const data = tab === "saved" ? savedResults : history;

  function handleClear() {
    Alert.alert("Clear History", "Delete all search history?", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: clearHistory },
    ]);
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tab switch */}
      <View
        style={[
          styles.tabRow,
          {
            marginTop: Platform.OS === "web" ? 67 : 0,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => setTab("all")}
          style={[styles.tabBtn, tab === "all" && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
        >
          <Text
            style={[
              styles.tabText,
              {
                color: tab === "all" ? colors.primary : colors.mutedForeground,
                fontFamily: tab === "all" ? "Inter_600SemiBold" : "Inter_400Regular",
              },
            ]}
          >
            All ({history.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setTab("saved")}
          style={[styles.tabBtn, tab === "saved" && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
        >
          <Text
            style={[
              styles.tabText,
              {
                color: tab === "saved" ? colors.primary : colors.mutedForeground,
                fontFamily: tab === "saved" ? "Inter_600SemiBold" : "Inter_400Regular",
              },
            ]}
          >
            Saved ({savedResults.length})
          </Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        {history.length > 0 && tab === "all" && (
          <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
            <Feather name="trash-2" size={16} color={colors.destructive} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name={tab === "saved" ? "bookmark" : "clock"} size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              {tab === "saved" ? "No saved results" : "No search history"}
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {tab === "saved" ? "Bookmark results from searches" : "Your searches will appear here"}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.statusDot, { backgroundColor: item.success ? colors.primary : colors.destructive }]} />
              <Text style={[styles.moduleLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                {item.moduleLabel}
              </Text>
              <View style={{ flex: 1 }} />
              <TouchableOpacity onPress={() => toggleSaved(item.id)} style={styles.saveBtn}>
                <Feather
                  name="bookmark"
                  size={15}
                  color={savedResults.some((s) => s.id === item.id) ? colors.primary : colors.mutedForeground}
                />
              </TouchableOpacity>
            </View>
            <Text style={[styles.query, { color: colors.accent, fontFamily: "Inter_500Medium" }]} numberOfLines={1}>
              {item.query}
            </Text>
            <View style={styles.cardFooter}>
              <Text style={[styles.meta, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                {formatDate(item.timestamp)}
              </Text>
              <Text style={[styles.credits, { color: colors.warning, fontFamily: "Inter_400Regular" }]}>
                -{item.creditsUsed} cr
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  tabBtn: {
    paddingVertical: 14,
    paddingHorizontal: 4,
    marginRight: 20,
  },
  tabText: { fontSize: 14 },
  clearBtn: {
    padding: 10,
  },
  list: {
    padding: 16,
    gap: 10,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 80,
    gap: 10,
  },
  emptyTitle: { fontSize: 17, marginTop: 8 },
  emptyText: { fontSize: 14, textAlign: "center" },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 6,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  moduleLabel: { fontSize: 14 },
  saveBtn: { padding: 4 },
  query: { fontSize: 13 },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  meta: { fontSize: 11 },
  credits: { fontSize: 11 },
});
