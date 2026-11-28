import { Pressable, StyleSheet, Text, View } from "react-native";

import StatusBadge from "@/components/StatusBadge";
import { useTheme } from "@/context/ThemeContext";
import type { Application } from "@/schemas/applicationSchema";

type Props = {
  application: Application;
  onPress: () => void;
};

const ApplicationRow = ({ application, onPress }: Props) => {
  const { colours, statusColours } = useTheme();
  const { company, jobTitle, status, dateApplied } = application;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${company}, ${jobTitle}, ${status}, applied ${dateApplied}`}
      accessibilityHint="Opens this application for editing"
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colours.card,
          borderColor: colours.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={[styles.bar, { backgroundColor: statusColours[status] }]} />
      <View style={styles.body}>
        <Text numberOfLines={1} style={[styles.company, { color: colours.text }]}>
          {company}
        </Text>
        <Text numberOfLines={1} style={[styles.title, { color: colours.muted }]}>
          {jobTitle}
        </Text>
        <View style={styles.meta}>
          <StatusBadge status={status} />
          <Text style={[styles.date, { color: colours.muted }]}>
            Applied on {dateApplied}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  bar: {
    width: 5,
  },
  body: {
    flex: 1,
    padding: 14,
    gap: 4,
  },
  company: {
    fontSize: 17,
    fontWeight: "700",
  },
  title: {
    fontSize: 14,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  date: {
    fontSize: 13,
  },
});

export default ApplicationRow;
