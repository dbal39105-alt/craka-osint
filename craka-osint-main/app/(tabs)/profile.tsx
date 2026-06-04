import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CyberButton } from "@/components/CyberButton";
import { useAuth } from "@/context/AuthContext";
import { useCredits } from "@/context/CreditsContext";
import { useHistory } from "@/context/HistoryContext";
import { useColors } from "@/hooks/useColors";

const CREDIT_PACKAGES = [
  { id: "starter", label: "Starter", credits: 50, price: "Free (Demo)" },
  { id: "basic", label: "Basic Pack", credits: 200, price: "₹99" },
  { id: "pro", label: "Pro Pack", credits: 500, price: "₹199" },
  { id: "elite", label: "Elite Pack", credits: 1000, price: "₹349" },
];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, isAdmin } = useAuth();
  const { credits, addCredits } = useCredits();
  const { history, clearHistory } = useHistory();
  const [addingCredits, setAddingCredits] = useState<string | null>(null);

  async function handleLogout() {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/auth/login");
        },
      },
    ]);
  }

  async function handleAddCredits(pkg: typeof CREDIT_PACKAGES[0]) {
    setAddingCredits(pkg.id);
    try {
      await addCredits(pkg.credits);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Credits Added", `${pkg.credits} credits added to your account!`);
    } finally {
      setAddingCredits(null);
    }
  }

  const successCount = history.filter((h) => h.success).length;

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
      {/* Profile card */}
      <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
          <Text style={[styles.avatarText, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
            {user?.username?.[0]?.toUpperCase() ?? "O"}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {user?.username}
          </Text>
          <Text style={[styles.email, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {user?.email}
          </Text>
          {isAdmin && (
            <View style={[styles.roleBadge, { backgroundColor: colors.neonPurple + "20" }]}>
              <Text style={[styles.roleText, { color: colors.neonPurple, fontFamily: "Inter_600SemiBold" }]}>
                ADMIN
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Credits */}
      <View style={[styles.creditsCard, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
        <View>
          <Text style={[styles.creditsLabel, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
            CREDIT BALANCE
          </Text>
          <Text style={[styles.creditsValue, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
            {isAdmin ? "Unlimited" : credits}
          </Text>
        </View>
        <Feather name="zap" size={32} color={colors.primary + "80"} />
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          { label: "Total Searches", value: history.length, icon: "search", color: colors.accent },
          { label: "Successful", value: successCount, icon: "check-circle", color: colors.primary },
          { label: "Saved", value: 0, icon: "bookmark", color: colors.neonPurple },
        ].map((stat) => (
          <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name={stat.icon as any} size={16} color={stat.color} />
            <Text style={[styles.statValue, { color: stat.color, fontFamily: "Inter_700Bold" }]}>
              {stat.value}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Buy Credits */}
      {!isAdmin && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Add Credits
          </Text>
          <View style={styles.packagesGrid}>
            {CREDIT_PACKAGES.map((pkg) => (
              <TouchableOpacity
                key={pkg.id}
                onPress={() => handleAddCredits(pkg)}
                disabled={addingCredits === pkg.id}
                style={[
                  styles.packageCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: pkg.id === "pro" ? colors.primary + "60" : colors.border,
                    borderWidth: pkg.id === "pro" ? 1.5 : 1,
                  },
                ]}
              >
                {pkg.id === "pro" && (
                  <View style={[styles.popularBadge, { backgroundColor: colors.primary }]}>
                    <Text style={[styles.popularText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
                      POPULAR
                    </Text>
                  </View>
                )}
                <Text style={[styles.pkgLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                  {pkg.label}
                </Text>
                <Text style={[styles.pkgCredits, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
                  {pkg.credits} cr
                </Text>
                <Text style={[styles.pkgPrice, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                  {pkg.price}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Settings */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          Settings
        </Text>
        <View style={[styles.settingsList, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {isAdmin && (
            <TouchableOpacity
              onPress={() => router.push("/admin")}
              style={[styles.settingRow, { borderBottomColor: colors.border }]}
            >
              <Feather name="shield" size={18} color={colors.neonPurple} />
              <Text style={[styles.settingLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                Admin Panel
              </Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => Alert.alert("Clear History", "Delete all search history?", [
              { text: "Cancel", style: "cancel" },
              { text: "Clear", style: "destructive", onPress: clearHistory },
            ])}
            style={[styles.settingRow, { borderBottomColor: colors.border }]}
          >
            <Feather name="trash-2" size={18} color={colors.mutedForeground} />
            <Text style={[styles.settingLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
              Clear History
            </Text>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingRow}>
            <Feather name="info" size={18} color={colors.mutedForeground} />
            <Text style={[styles.settingLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
              App Version
            </Text>
            <Text style={[styles.settingMeta, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              1.0.0
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <CyberButton label="LOGOUT" onPress={handleLogout} variant="danger" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 20 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 22 },
  name: { fontSize: 17, marginBottom: 2 },
  email: { fontSize: 13 },
  roleBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  roleText: { fontSize: 10, letterSpacing: 1 },
  creditsCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
  },
  creditsLabel: { fontSize: 11, letterSpacing: 1, marginBottom: 4 },
  creditsValue: { fontSize: 36 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: { fontSize: 18 },
  statLabel: { fontSize: 10, textAlign: "center" },
  section: { gap: 12 },
  sectionTitle: { fontSize: 16 },
  packagesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  packageCard: {
    width: "47%",
    padding: 14,
    borderRadius: 12,
    gap: 4,
    position: "relative",
    overflow: "hidden",
  },
  popularBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderBottomLeftRadius: 8,
  },
  popularText: { fontSize: 9, letterSpacing: 0.5 },
  pkgLabel: { fontSize: 13, marginTop: 8 },
  pkgCredits: { fontSize: 22 },
  pkgPrice: { fontSize: 12 },
  settingsList: { borderRadius: 12, borderWidth: 1, overflow: "hidden" },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderBottomWidth: 1,
  },
  settingLabel: { flex: 1, fontSize: 15 },
  settingMeta: { fontSize: 13 },
});
