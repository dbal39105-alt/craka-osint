import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CyberButton } from "@/components/CyberButton";
import { CyberInput } from "@/components/CyberInput";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import {
  addModule,
  deleteModule,
  deleteUser,
  FirestoreModule,
  getAllModules,
  getAllUsers,
  grantCreditsToUser,
  seedModulesIfEmpty,
  updateModule,
} from "@/services/adminService";

type AdminTab = "users" | "modules" | "analytics";

const MODULE_COLORS = [
  "#00ff88", "#00d4ff", "#bf5fff", "#ffb800", "#ff6b35", "#ff4040",
];

const MODULE_ICONS = [
  "smartphone", "mail", "credit-card", "file-text", "send", "dollar-sign",
  "users", "zap", "truck", "search", "briefcase", "tag",
  "alert-triangle", "activity", "phone", "database", "image", "camera",
];

interface EditModuleState {
  id: string;
  label: string;
  endpoint: string;
  paramKey: string;
  creditsRequired: string;
  description: string;
  placeholder: string;
  color: string;
  icon: string;
  enabled: boolean;
}

function emptyModule(): EditModuleState {
  return {
    id: "",
    label: "",
    endpoint: "https://api.b77bf911.workers.dev/",
    paramKey: "",
    creditsRequired: "5",
    description: "",
    placeholder: "Enter query",
    color: "#00ff88",
    icon: "search",
    enabled: true,
  };
}

export default function AdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState<AdminTab>("modules");
  const [modules, setModules] = useState<FirestoreModule[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [editingModule, setEditingModule] = useState<EditModuleState | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      router.replace("/(tabs)");
      return;
    }
    loadData();
  }, [isAdmin]);

  async function loadData() {
    setLoading(true);
    try {
      await seedModulesIfEmpty();
      const [mods, usrs] = await Promise.all([getAllModules(), getAllUsers()]);
      setModules(mods.sort((a, b) => a.label.localeCompare(b.label)));
      setUsers(usrs);
    } finally {
      setLoading(false);
    }
  }

  function openAddModule() {
    setEditingModule(emptyModule());
    setShowModuleModal(true);
  }

  function openEditModule(mod: FirestoreModule) {
    setEditingModule({
      id: mod.id,
      label: mod.label,
      endpoint: mod.endpoint,
      paramKey: mod.paramKey,
      creditsRequired: String(mod.creditsRequired),
      description: mod.description,
      placeholder: mod.placeholder,
      color: mod.color,
      icon: mod.icon,
      enabled: mod.enabled,
    });
    setShowModuleModal(true);
  }

  async function handleSaveModule() {
    if (!editingModule) return;
    if (!editingModule.label.trim() || !editingModule.endpoint.trim() || !editingModule.paramKey.trim()) {
      Alert.alert("Error", "Label, Endpoint and Param Key are required");
      return;
    }
    setSaving(true);
    try {
      const id = editingModule.id || editingModule.label.toLowerCase().replace(/\s+/g, "_");
      const isNew = !modules.find((m) => m.id === editingModule.id);
      const data: FirestoreModule = {
        id,
        label: editingModule.label.trim(),
        endpoint: editingModule.endpoint.trim(),
        paramKey: editingModule.paramKey.trim(),
        creditsRequired: parseInt(editingModule.creditsRequired, 10) || 5,
        description: editingModule.description.trim(),
        placeholder: editingModule.placeholder.trim(),
        color: editingModule.color,
        icon: editingModule.icon,
        enabled: editingModule.enabled,
      };
      if (isNew) {
        await addModule(data);
      } else {
        await updateModule(id, data);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowModuleModal(false);
      await loadData();
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleModule(mod: FirestoreModule) {
    await updateModule(mod.id, { enabled: !mod.enabled });
    setModules((prev) => prev.map((m) => (m.id === mod.id ? { ...m, enabled: !m.enabled } : m)));
  }

  async function handleDeleteModule(mod: FirestoreModule) {
    Alert.alert("Delete Module", `Remove "${mod.label}" module?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteModule(mod.id);
          setModules((prev) => prev.filter((m) => m.id !== mod.id));
        },
      },
    ]);
  }

  async function handleGrantCredits(uid: string, username: string) {
    Alert.alert("Grant Credits", `Add 100 credits to ${username}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Grant",
        onPress: async () => {
          await grantCreditsToUser(uid, 100);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert("Done", `+100 credits added to ${username}`);
          loadData();
        },
      },
    ]);
  }

  async function handleDeleteUser(uid: string, username: string) {
    Alert.alert("Delete User", `Remove ${username} from system?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteUser(uid);
          setUsers((prev) => prev.filter((u) => u.uid !== uid));
        },
      },
    ]);
  }

  if (!isAdmin) return null;

  const enabledCount = modules.filter((m) => m.enabled).length;
  const regularUsers = users.filter((u) => u.role !== "admin");

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8),
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <View style={[styles.adminBadge, { backgroundColor: colors.neonPurple + "20" }]}>
          <Feather name="shield" size={14} color={colors.neonPurple} />
          <Text style={[styles.adminTitle, { color: colors.neonPurple, fontFamily: "Inter_700Bold" }]}>
            ADMIN PANEL
          </Text>
        </View>
        <TouchableOpacity onPress={loadData} style={styles.refreshBtn}>
          <Feather name="refresh-cw" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      {/* Tab Bar */}
      <View style={[styles.tabBar, { borderBottomColor: colors.border }]}>
        {(["modules", "users", "analytics"] as AdminTab[]).map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTab(t)}
            style={[
              styles.tabBtn,
              tab === t && { borderBottomColor: colors.neonPurple, borderBottomWidth: 2 },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color: tab === t ? colors.neonPurple : colors.mutedForeground,
                  fontFamily: tab === t ? "Inter_600SemiBold" : "Inter_400Regular",
                },
              ]}
            >
              {t === "modules"
                ? `Modules (${modules.length})`
                : t === "users"
                ? `Users (${regularUsers.length})`
                : "Analytics"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* MODULES TAB */}
      {tab === "modules" && (
        <>
          <View style={styles.addRow}>
            <Text style={[styles.addHint, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {enabledCount} active · {modules.length - enabledCount} disabled
            </Text>
            <TouchableOpacity
              onPress={openAddModule}
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="plus" size={16} color={colors.primaryForeground} />
              <Text style={[styles.addBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
                Add Module
              </Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={modules}
            keyExtractor={(item) => item.id}
            contentContainerStyle={[
              styles.list,
              { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40) },
            ]}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.moduleCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: item.enabled ? item.color + "40" : colors.border,
                    opacity: item.enabled ? 1 : 0.6,
                  },
                ]}
              >
                <View style={[styles.moduleIcon, { backgroundColor: item.color + "20" }]}>
                  <Feather name={item.icon as any} size={18} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.moduleTop}>
                    <Text style={[styles.moduleName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                      {item.label}
                    </Text>
                    <View style={[styles.creditPill, { backgroundColor: item.color + "20" }]}>
                      <Text style={[styles.creditText, { color: item.color, fontFamily: "Inter_500Medium" }]}>
                        {item.creditsRequired} cr
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.moduleEndpoint, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
                    {item.endpoint}?{item.paramKey}=...
                  </Text>
                </View>
                <View style={styles.moduleActions}>
                  <TouchableOpacity
                    onPress={() => handleToggleModule(item)}
                    style={[styles.iconBtn, { backgroundColor: item.enabled ? colors.primary + "20" : colors.muted }]}
                  >
                    <Feather name={item.enabled ? "toggle-right" : "toggle-left"} size={16} color={item.enabled ? colors.primary : colors.mutedForeground} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => openEditModule(item)}
                    style={[styles.iconBtn, { backgroundColor: colors.accent + "20" }]}
                  >
                    <Feather name="edit-2" size={15} color={colors.accent} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteModule(item)}
                    style={[styles.iconBtn, { backgroundColor: colors.destructive + "20" }]}
                  >
                    <Feather name="trash-2" size={15} color={colors.destructive} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </>
      )}

      {/* USERS TAB */}
      {tab === "users" && (
        <FlatList
          data={regularUsers}
          keyExtractor={(item) => item.uid}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40) },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="users" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                No users yet
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.userAvatar, { backgroundColor: colors.primary + "20" }]}>
                <Text style={[styles.avatarText, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
                  {(item.username ?? "?")[0].toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.userName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                  {item.username}
                </Text>
                <Text style={[styles.userEmail, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                  {item.email}
                </Text>
                <Text style={[styles.userCredits, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
                  {item.credits ?? 0} credits
                </Text>
              </View>
              <View style={styles.userActions}>
                <TouchableOpacity
                  onPress={() => handleGrantCredits(item.uid, item.username)}
                  style={[styles.iconBtn, { backgroundColor: colors.primary + "20" }]}
                >
                  <Feather name="plus" size={15} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteUser(item.uid, item.username)}
                  style={[styles.iconBtn, { backgroundColor: colors.destructive + "20" }]}
                >
                  <Feather name="trash-2" size={15} color={colors.destructive} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* ANALYTICS TAB */}
      {tab === "analytics" && (
        <ScrollView
          contentContainerStyle={[
            styles.analyticsContent,
            { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40) },
          ]}
        >
          {[
            { label: "Total Modules", value: modules.length, icon: "grid", color: colors.accent },
            { label: "Active Modules", value: enabledCount, icon: "zap", color: colors.primary },
            { label: "Total Users", value: users.length, icon: "users", color: colors.neonPurple },
            { label: "Admin: " + (user?.email ?? ""), value: "", icon: "shield", color: colors.neonOrange },
          ].map((stat) => (
            <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: stat.color + "40" }]}>
              <View style={[styles.statIcon, { backgroundColor: stat.color + "20" }]}>
                <Feather name={stat.icon as any} size={22} color={stat.color} />
              </View>
              <View>
                {stat.value !== "" && (
                  <Text style={[styles.statValue, { color: stat.color, fontFamily: "Inter_700Bold" }]}>
                    {stat.value}
                  </Text>
                )}
                <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                  {stat.label}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* MODULE EDIT MODAL */}
      <Modal
        visible={showModuleModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowModuleModal(false)}
      >
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowModuleModal(false)}>
              <Feather name="x" size={22} color={colors.foreground} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              {editingModule?.id && modules.find((m) => m.id === editingModule.id)
                ? "Edit Module"
                : "Add New Module"}
            </Text>
            <View style={{ width: 22 }} />
          </View>
          {editingModule && (
            <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
              <CyberInput
                label="Module Label"
                value={editingModule.label}
                onChangeText={(v) => setEditingModule((e) => e && { ...e, label: v })}
                placeholder="e.g. Mobile Lookup"
                icon="tag"
              />
              <CyberInput
                label="API Endpoint URL"
                value={editingModule.endpoint}
                onChangeText={(v) => setEditingModule((e) => e && { ...e, endpoint: v })}
                placeholder="https://api.example.com/lookup"
                icon="link"
              />
              <CyberInput
                label="Query Param Key"
                value={editingModule.paramKey}
                onChangeText={(v) => setEditingModule((e) => e && { ...e, paramKey: v })}
                placeholder="e.g. number, id, address"
                icon="key"
              />
              <CyberInput
                label="Credits Required"
                value={editingModule.creditsRequired}
                onChangeText={(v) => setEditingModule((e) => e && { ...e, creditsRequired: v })}
                placeholder="5"
                keyboardType="numeric"
                icon="zap"
              />
              <CyberInput
                label="Input Placeholder"
                value={editingModule.placeholder}
                onChangeText={(v) => setEditingModule((e) => e && { ...e, placeholder: v })}
                placeholder="Enter query..."
                icon="edit-2"
              />
              <CyberInput
                label="Description"
                value={editingModule.description}
                onChangeText={(v) => setEditingModule((e) => e && { ...e, description: v })}
                placeholder="Short description"
                icon="info"
              />

              {/* Color picker */}
              <View style={styles.pickerSection}>
                <Text style={[styles.pickerLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                  COLOR
                </Text>
                <View style={styles.colorRow}>
                  {MODULE_COLORS.map((c) => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => setEditingModule((e) => e && { ...e, color: c })}
                      style={[
                        styles.colorDot,
                        { backgroundColor: c },
                        editingModule.color === c && styles.colorDotSelected,
                      ]}
                    />
                  ))}
                </View>
              </View>

              {/* Icon picker */}
              <View style={styles.pickerSection}>
                <Text style={[styles.pickerLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                  ICON
                </Text>
                <View style={styles.iconRow}>
                  {MODULE_ICONS.map((ic) => (
                    <TouchableOpacity
                      key={ic}
                      onPress={() => setEditingModule((e) => e && { ...e, icon: ic })}
                      style={[
                        styles.iconPill,
                        {
                          backgroundColor:
                            editingModule.icon === ic ? colors.primary + "25" : colors.muted,
                          borderColor:
                            editingModule.icon === ic ? colors.primary : "transparent",
                          borderWidth: 1,
                        },
                      ]}
                    >
                      <Feather
                        name={ic as any}
                        size={16}
                        color={editingModule.icon === ic ? colors.primary : colors.mutedForeground}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Enabled toggle */}
              <TouchableOpacity
                onPress={() => setEditingModule((e) => e && { ...e, enabled: !e.enabled })}
                style={[styles.toggleRow, { backgroundColor: colors.muted, borderColor: colors.border }]}
              >
                <Text style={[styles.toggleLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                  Module Enabled
                </Text>
                <Feather
                  name={editingModule.enabled ? "toggle-right" : "toggle-left"}
                  size={28}
                  color={editingModule.enabled ? colors.primary : colors.mutedForeground}
                />
              </TouchableOpacity>

              <CyberButton label="SAVE MODULE" onPress={handleSaveModule} isLoading={saving} />
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4 },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  adminTitle: { fontSize: 13, letterSpacing: 1 },
  refreshBtn: { padding: 4 },
  tabBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  tabBtn: {
    paddingVertical: 12,
    paddingHorizontal: 4,
    marginRight: 16,
  },
  tabText: { fontSize: 13 },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addHint: { fontSize: 13 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { fontSize: 13 },
  list: { paddingHorizontal: 16, paddingTop: 4 },
  moduleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  moduleIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  moduleTop: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 3 },
  moduleName: { fontSize: 14 },
  creditPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  creditText: { fontSize: 11 },
  moduleEndpoint: { fontSize: 11 },
  moduleActions: { flexDirection: "row", gap: 6 },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  userAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 18 },
  userName: { fontSize: 14 },
  userEmail: { fontSize: 12, marginBottom: 2 },
  userCredits: { fontSize: 12 },
  userActions: { flexDirection: "row", gap: 8 },
  analyticsContent: { padding: 16, gap: 12 },
  statCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 26 },
  statLabel: { fontSize: 13 },
  empty: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 15 },
  modal: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 17 },
  modalContent: { padding: 20, gap: 16, paddingBottom: 60 },
  pickerSection: { gap: 8 },
  pickerLabel: { fontSize: 11, letterSpacing: 0.8, textTransform: "uppercase" },
  colorRow: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  colorDot: { width: 32, height: 32, borderRadius: 16 },
  colorDotSelected: {
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#fff",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  iconRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  iconPill: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
  },
  toggleLabel: { fontSize: 15 },
});
