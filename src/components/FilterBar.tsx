import { Pressable, StyleSheet, Text, View } from "react-native";

import { FILTERS, type StatusFilter } from "@/constants/statuses";
import { useTheme } from "@/context/ThemeContext";

type Props = {
  value: StatusFilter;
  onChange: (filter: StatusFilter) => void;
};

const FilterBar = ({ value, onChange }: Props) => {
  const { colours, statusColours } = useTheme();

  return (
    <View style={styles.row}>
      {FILTERS.map((filter) => {
        const selected = value === filter;
        // "All" is not a status, so it takes the app's accent colour. The four
        // statuses use the same colours as their badges and summary tiles.
        const colour = filter === "All" ? colours.accent : statusColours[filter];

        return (
          <Pressable
            key={filter}
            onPress={() => onChange(filter)}
            accessibilityRole="button"
            accessibilityLabel={`Show ${filter === "All" ? "all" : filter} applications`}
            aria-selected={selected}
            style={[
              styles.pill,
              {
                backgroundColor: selected ? colour : "transparent",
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
              {filter}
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
    flexWrap: "wrap",
    gap: 8,
  },
  pill: {
    minHeight: 36,
    borderWidth: 1.5,
    borderRadius: 18,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
  },
});

export default FilterBar;
