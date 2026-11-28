import { Pressable, StyleSheet, Text, View } from "react-native";

import { tint } from "@/constants/palette";
import { STATUSES, type Status } from "@/constants/statuses";
import { useTheme } from "@/context/ThemeContext";

type Props = {
  value: Status;
  onChange: (status: Status) => void;
};

const StatusSelector = ({ value, onChange }: Props) => {
  const { colours, statusColours } = useTheme();

  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {STATUSES.map((status) => {
        const selected = value === status;
        const colour = statusColours[status];

        return (
          <Pressable
            key={status}
            onPress={() => onChange(status)}
            accessibilityRole="radio"
            accessibilityLabel={status}
            aria-checked={selected}
            style={[
              styles.option,
              {
                backgroundColor: selected ? colour : tint(colour, "14"),
                borderColor: colour,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: selected ? colours.onAccent : colour },
              ]}
            >
              {status}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 8,
  },
  option: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1.5,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
  },
});

export default StatusSelector;
