import { StyleSheet, Text, View } from "react-native";

import { STATUSES } from "@/constants/statuses";
import { useTheme } from "@/context/ThemeContext";
import type { Application } from "@/schemas/applicationSchema";
import { countByStatus } from "@/utils/applications";

type Props = {
  // Always the full list, so the summary covers everything the person has
  // applied to whichever filter is active.
  applications: Application[];
};

const SummaryBar = ({ applications }: Props) => {
  const { colours, statusColours } = useTheme();
  const counts = countByStatus(applications);

  const tiles = [
    { label: "Total", count: applications.length, colour: colours.text },
    ...STATUSES.map((status) => ({
      label: status,
      count: counts[status],
      colour: statusColours[status],
    })),
  ];

  return (
    <View style={styles.row}>
      {tiles.map((tile) => (
        <View
          key={tile.label}
          accessible
          accessibilityLabel={`${tile.count} ${tile.label}`}
          style={[
            styles.tile,
            { backgroundColor: colours.card, borderColor: colours.border },
          ]}
        >
          <Text style={[styles.count, { color: tile.colour }]}>
            {tile.count}
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[styles.label, { color: colours.muted }]}
          >
            {tile.label}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 8,
  },
  tile: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: "center",
    gap: 2,
  },
  count: {
    fontSize: 22,
    fontWeight: "700",
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
  },
});

export default SummaryBar;
