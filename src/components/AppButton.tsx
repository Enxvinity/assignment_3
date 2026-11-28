import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import { useTheme } from "@/context/ThemeContext";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "danger";
  disabled?: boolean;
  busy?: boolean;
};

const AppButton = ({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  busy = false,
}: Props) => {
  const { colours } = useTheme();

  const filled = variant === "primary";
  const outlineColour = variant === "danger" ? colours.danger : colours.accent;
  const textColour = filled ? colours.onAccent : outlineColour;
  const inactive = disabled || busy;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={inactive}
      aria-busy={busy}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: filled ? colours.accent : "transparent",
          borderColor: outlineColour,
          opacity: inactive ? 0.6 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={textColour} />
      ) : (
        <Text style={[styles.label, { color: textColour }]}>{label}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export default AppButton;
