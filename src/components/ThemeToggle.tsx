import { Pressable, StyleSheet, Text } from "react-native";

import { useTheme } from "@/context/ThemeContext";

const ThemeToggle = () => {
  const { theme, colours, toggleTheme } = useTheme();
  const target = theme === "light" ? "dark" : "light";

  return (
    <Pressable
      onPress={toggleTheme}
      accessibilityRole="button"
      accessibilityLabel={`Switch to ${target} mode`}
      hitSlop={8}
      style={[styles.toggle, { borderColor: colours.inputBorder }]}
    >
      <Text style={[styles.label, { color: colours.text }]}>
        {target === "dark" ? "Dark mode" : "Light mode"}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  toggle: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
  },
});

export default ThemeToggle;
