import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModuleCard } from "@/components/ModuleCard";
import { useAuth } from "@/context/AuthContext";
import { useCredits } from "@/context/CreditsContext";
import { useHistory } from "@/context/HistoryContext";
import { useColors } from "@/hooks/useColors";
import { OSINT_MODULES } from "@/services/osint";

const FEATURED_IDS = ["mobile", "email", "pan", "vehicle", "aadhaar", "upi"];

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { credits } = useCredits();
  const { history } = useHistory();

  const featured = useMemo(
    () => OSINT_MODULES.filter((m) => FEATURED_IDS.includes(m.id)),
    []
  );

  const recentSearches = history.slice(0, 5);
  const totalSearches = history.length;
  const successRate =
    history.length > 0
      ? Math.round((history.filter((h) => h.success).length / history.length) * 100)
      : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100),
          paddingTop: Platform.OS === "web" ? 67 : 0,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Welcome back,
          </Text>
          <Text style={[styles.username, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {user?.username ?? "Operator"}
          </Text>
        </View>
        {user?.role === "admin" && (
          <TouchableOpacity
            onPress={() => router.push("/admin")}
            style={[styles.adminBadge, { backgroundColor: colors.neonPurple + "20", borderColor: colors.neonPurple + "40" }]}
          >
            <Feather name="shield" size={12} color={colors.neonPurple} />
            <Text style={[styles.adminText, { color: colors.neonPurple, fontFamily: "Inter_600SemiBold" }]}>
              ADMIN
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.primary + "40" }]}>
          <Feather name="zap" size={18} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
            {user?.role === "admin" ? "∞" : credits}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Credits
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.accent + "40" }]}>
          <Feather name="activity" size={18} color={colors.accent} />
          <Text style={[styles.statValue, { color: colors.accent, fontFamily: "Inter_700Bold" }]}>
            {totalSearches}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Searches
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.neonPurple + "40" }]}>
          <Feather name="check-circle" size={18} color={colors.neonPurple} />
          <Text style={[styles.statValue, { color: colors.neonPurple, fontFamily: "Inter_700Bold" }]}>
            {successRate}%
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Success
          </Text>
        </View>
      </View>

      {/* Quick Access */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Quick Access
          </Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/search")}>
            <Text style={[styles.seeAll, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
              All Modules
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.grid}>
          {featured.map((module, index) => (
            <View key={module.id} style={styles.gridItem}>
              <ModuleCard
                module={module}
                onPress={() => router.push({ pathname: "/lookup/[module]", params: { module: module.id } })}
              />
            </View>
          ))}
        </View>
      </View>

      {/* Recent Activity */}
      {recentSearches.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              Recent Activity
            </Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/history")}>
              <Text style={[styles.seeAll, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
                View All
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.recentList}>
            {recentSearches.map((entry) => (
              <View
                key={entry.id}
                style={[styles.recentItem, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.recentDot, { backgroundColor: entry.success ? colors.primary : colors.destructive }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.recentModule, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                    {entry.moduleLabel}
                  </Text>
                  <Text style={[styles.recentQuery, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
                    {entry.query}
                  </Text>
                </View>
                <Text style={[styles.recentTime, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                  {new Date(entry.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* All Modules Grid */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold", marginBottom: 12 }]}>
          All Modules
        </Text>
        <View style={styles.moduleList}>
          {OSINT_MODULES.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              compact
              onPress={() => router.push({ pathname: "/lookup/[module]", params: { module: module.id } })}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 0 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 20,
  },
  greeting: { fontSize: 13 },
  username: { fontSize: 22, marginTop: 2 },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  adminText: { fontSize: 11, letterSpacing: 1 },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  statValue: { fontSize: 22 },
  statLabel: { fontSize: 11 },
  section: { marginBottom: 24 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16 },
  seeAll: { fontSize: 13 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  gridItem: { width: "30%", flexGrow: 1 },
  recentList: { gap: 8 },
  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 10,
  },
  recentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  recentModule: { fontSize: 13, marginBottom: 2 },
  recentQuery: { fontSize: 12 },
  recentTime: { fontSize: 11 },
  moduleList: { gap: 8 },
});
