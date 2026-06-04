import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CyberButton } from "@/components/CyberButton";
import { CyberInput } from "@/components/CyberInput";
import { ResultDisplay } from "@/components/ResultDisplay";
import { useCredits } from "@/context/CreditsContext";
import { useHistory } from "@/context/HistoryContext";
import { useColors } from "@/hooks/useColors";
import { OSINT_MODULES, performOsintLookup } from "@/services/osint";

export default function LookupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { module: moduleId } = useLocalSearchParams<{ module: string }>();
  const { credits, deductCredits, refundCredits } = useCredits();
  const { addEntry, toggleSaved, savedResults } = useHistory();

  const module = OSINT_MODULES.find((m) => m.id === moduleId);

  const [query, setQuery] = useState("");
  const [result, setResult] = useState<unknown>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);

  if (!module) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={40} color={colors.destructive} />
        <Text style={[{ color: colors.foreground, fontFamily: "Inter_500Medium", fontSize: 16 }]}>
          Module not found
        </Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: colors.primary }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  async function handleSearch() {
    if (!query.trim()) {
      setError("Please enter a search query");
      return;
    }
    setError("");
    setResult(null);
    setIsLoading(true);

    const ok = await deductCredits(module!.creditsRequired);
    if (!ok) {
      setError(`Insufficient credits. You need ${module!.creditsRequired} credits.`);
      setIsLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    try {
      const data = await performOsintLookup(module!, query.trim());
      setResult(data);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      setCurrentEntryId(id);
      await addEntry({
        moduleId: module!.id,
        moduleLabel: module!.label,
        query: query.trim(),
        result: data,
        success: true,
        creditsUsed: module!.creditsRequired,
      });
    } catch (err: any) {
      await refundCredits(module!.creditsRequired);
      const message = err.message || "Lookup failed";
      setError(message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      await addEntry({
        moduleId: module!.id,
        moduleLabel: module!.label,
        query: query.trim(),
        result: null,
        success: false,
        creditsUsed: 0,
      });
    } finally {
      setIsLoading(false);
    }
  }

  const isSaved = currentEntryId ? savedResults.some((s) => s.id === currentEntryId) : false;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Platform.OS === "web" ? 67 : 16,
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Module Info */}
        <View style={[styles.moduleInfo, { backgroundColor: module.color + "15", borderColor: module.color + "30" }]}>
          <View style={[styles.moduleIcon, { backgroundColor: module.color + "25" }]}>
            <Feather name={module.icon as any} size={24} color={module.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.moduleName, { color: module.color, fontFamily: "Inter_700Bold" }]}>
              {module.label} Lookup
            </Text>
            <Text style={[styles.moduleDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {module.description}
            </Text>
          </View>
          <View style={[styles.creditBadge, { backgroundColor: module.color + "20" }]}>
            <Feather name="zap" size={11} color={module.color} />
            <Text style={[styles.creditText, { color: module.color, fontFamily: "Inter_600SemiBold" }]}>
              {module.creditsRequired}
            </Text>
          </View>
        </View>

        {/* Input */}
        <View style={[styles.inputSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <CyberInput
            value={query}
            onChangeText={setQuery}
            placeholder={module.placeholder}
            icon="search"
          />
          {error ? (
            <View style={[styles.errorBox, { backgroundColor: colors.destructive + "15" }]}>
              <Feather name="alert-triangle" size={13} color={colors.destructive} />
              <Text style={[styles.errorText, { color: colors.destructive, fontFamily: "Inter_400Regular" }]}>
                {error}
              </Text>
            </View>
          ) : null}
          <CyberButton label="SEARCH" onPress={handleSearch} isLoading={isLoading} />
          <View style={styles.creditHint}>
            <Feather name="info" size={12} color={colors.mutedForeground} />
            <Text style={[styles.creditHintText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              This search costs {module.creditsRequired} credits. Balance: {credits}
            </Text>
          </View>
        </View>

        {/* Loading */}
        {isLoading && (
          <View style={[styles.loadingBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ActivityIndicator color={module.color} size="large" />
            <Text style={[styles.loadingText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Scanning database...
            </Text>
          </View>
        )}

        {/* Result */}
        {result !== null && !isLoading && (
          <ResultDisplay
            result={result}
            onSave={() => currentEntryId && toggleSaved(currentEntryId)}
            isSaved={isSaved}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  moduleInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  moduleIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  moduleName: { fontSize: 16, marginBottom: 2 },
  moduleDesc: { fontSize: 13 },
  creditBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  creditText: { fontSize: 13 },
  inputSection: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 8,
  },
  errorText: { fontSize: 13, flex: 1 },
  creditHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  creditHintText: { fontSize: 12 },
  loadingBox: {
    alignItems: "center",
    gap: 12,
    padding: 32,
    borderRadius: 14,
    borderWidth: 1,
  },
  loadingText: { fontSize: 14 },
});
