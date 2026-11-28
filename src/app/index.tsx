import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppButton from "@/components/AppButton";
import ApplicationRow from "@/components/ApplicationRow";
import EmptyState from "@/components/EmptyState";
import FilterBar from "@/components/FilterBar";
import SummaryBar from "@/components/SummaryBar";
import type { StatusFilter } from "@/constants/statuses";
import { useApplications } from "@/context/ApplicationsContext";
import { useTheme } from "@/context/ThemeContext";
import { sortNewestFirst } from "@/utils/applications";

const HomeScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colours } = useTheme();
  const { applications, isLoading } = useApplications();
  const [filter, setFilter] = useState<StatusFilter>("All");

  if (isLoading) {
    return (
      <View style={[styles.centred, { backgroundColor: colours.background }]}>
        <ActivityIndicator size="large" color={colours.accent} />
      </View>
    );
  }

  const visible = sortNewestFirst(
    filter === "All"
      ? applications
      : applications.filter((item) => item.status === filter),
  );

  // Two different empty screens: nothing saved yet, or a filter that matches
  // nothing. Each one tells the person what to do next.
  const emptyState =
    applications.length === 0 ? (
      <EmptyState
        title="No applications yet"
        message="Applications you add show up here, newest first. Tap Add application to record your first one."
      />
    ) : (
      <EmptyState
        title={`No ${filter} applications`}
        message={`None of your applications are marked ${filter} right now. Choose another filter to see the rest.`}
      />
    );

  return (
    <View style={[styles.screen, { backgroundColor: colours.background }]}>
      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <SummaryBar applications={applications} />
            <FilterBar value={filter} onChange={setFilter} />
          </View>
        }
        ListEmptyComponent={emptyState}
        renderItem={({ item }) => (
          <ApplicationRow
            application={item}
            onPress={() =>
              router.push({
                pathname: "/application/[id]",
                params: { id: item.id },
              })
            }
          />
        )}
      />

      {/* Outside the list so Add stays reachable however long it gets. */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: colours.card,
            borderTopColor: colours.border,
            paddingBottom: insets.bottom + 12,
          },
        ]}
      >
        <AppButton
          label="Add application"
          onPress={() => router.push("/application/new")}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centred: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    padding: 16,
    gap: 12,
  },
  header: {
    gap: 12,
    marginBottom: 4,
  },
  footer: {
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
});

export default HomeScreen;
