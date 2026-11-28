import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import AppButton from "@/components/AppButton";
import ApplicationForm from "@/components/ApplicationForm";
import EmptyState from "@/components/EmptyState";
import { useApplications } from "@/context/ApplicationsContext";
import { useTheme } from "@/context/ThemeContext";

type EditProps = {
  id: string;
};

// Split in two so the record is looked up only after storage has finished
// loading. The form reads its defaultValues once, so it must never be drawn
// before the application it is editing exists.
const EditLoaded = ({ id }: EditProps) => {
  const router = useRouter();
  const { getApplication } = useApplications();

  // A snapshot taken once. If the list were read on every render, deleting the
  // record would flip this screen to "not found" while it slides away.
  const [application] = useState(() => getApplication(id));

  if (application === undefined) {
    return (
      <View style={styles.missing}>
        <EmptyState
          title="Application not found"
          message="It may have been deleted. Go back to the list to see what is saved."
        />
        <AppButton
          label="Back to the list"
          variant="outline"
          onPress={() => router.replace("/")}
        />
      </View>
    );
  }

  return <ApplicationForm key={application.id} application={application} />;
};

const EditApplicationScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isLoading } = useApplications();
  const { colours } = useTheme();

  if (isLoading) {
    return (
      <View style={[styles.centred, { backgroundColor: colours.background }]}>
        <ActivityIndicator size="large" color={colours.accent} />
      </View>
    );
  }

  return <EditLoaded id={id} />;
};

const styles = StyleSheet.create({
  centred: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  missing: {
    padding: 16,
    gap: 8,
  },
});

export default EditApplicationScreen;
