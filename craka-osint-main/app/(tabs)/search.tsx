import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModuleCard } from "@/components/ModuleCard";
import { useColors } from "@/hooks/useColors";
import { OSINT_MODULES, OsintModule } from "@/services/osint";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "identity", label: "Identity" },
  { id: "financial", label: "Financial" },
  { id: "vehicle", label: "Vehicle" },
  { id: "telecom", label: "Telecom" },
];

function getCategory(module: OsintModule): string {
  const identity = ["aadhaar", "pan", "rashan", "email", "telegram", "photo", "v4", "v2", "number"];
  const financial = ["gst", "upi", "upi2", "ifsc", "gas"];
  const vehicle = ["vehicle", "fastag", "challan", "v3"];
  const telecom = ["mobile"];
  if (identity.includes(module.id)) return "identity";
  if (financial.includes(module.id)) return "financial";
  if (vehicle.includes(module.id)) return "vehicle";
  if (telecom.includes(module.id)) return "telecom";
  return "all";
}

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered = useMemo(() => {
    return OSINT_MODULES.filter((m) => {
      const matchesQuery =
        !query ||
        m.label.toLowerCase().includes(query.toLowerCase()) ||
        m.description.toLowerCase().includes(query.toLowerCase());
      const matchesCategory =
        activeCategory === "all" || getCategory(m) === activeCategory;
      return matchesQuery && matchesCategory;
    });
  }, [query, activeCategory]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search bar */}
      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: colors.muted,
            borderColor: colors.border,
            marginTop: Platform.OS === "web" ? 67 : 0,
          },
        ]}
      >
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search modules..."
          placeholderTextColor={colors.mutedForeground}
          style={[styles.searchInput, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <Feather name="x" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category chips */}
      <View style={styles.categories}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            onPress={() => setActiveCategory(cat.id)}
            style={[
              styles.chip,
              {
                backgroundColor:
                  activeCategory === cat.id ? colors.primary : colors.muted,
                borderColor:
                  activeCategory === cat.id ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    activeCategory === cat.id
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                  fontFamily: "Inter_500Medium",
                },
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) },
        ]}
        numColumns={2}
        columnWrapperStyle={{ gap: 10, marginBottom: 10 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="search" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              No modules found
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={{ flex: 1 }}>
            <ModuleCard
              module={item}
              onPress={() =>
                router.push({ pathname: "/lookup/[module]", params: { module: item.id } })
              }
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 12,
    paddingHorizontal: 14,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    height: "100%",
  },
  categories: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    letterSpacing: 0.3,
  },
  list: {
    paddingHorizontal: 16,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: { fontSize: 15 },
});
