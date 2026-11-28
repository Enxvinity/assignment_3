import { StyleSheet, Text, View } from "react-native";

import { tint } from "@/constants/palette";
import type { Status } from "@/constants/statuses";
import { useTheme } from "@/context/ThemeContext";

type Props = {
  status: Status;
};

// The status is always written out as well as coloured, so the meaning never
// depends on telling two colours apart.
const StatusBadge = ({ status }: Props) => {
  const { statusColours } = useTheme();
  const colour = statusColours[status];

  return (
    <View style={[styles.badge, { backgroundColor: tint(colour) }]}>
      <Text style={[styles.label, { color: colour }]}>{status}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
  },
});

export default StatusBadge;
