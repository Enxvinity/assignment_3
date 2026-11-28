import type { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
  type TextInputProps,
} from "react-native";

import { useTheme } from "@/context/ThemeContext";

type Props = Omit<TextInputProps, "style" | "placeholderTextColor"> & {
  label: string;
  error?: string;
  required?: boolean;
  // Sits on the right of the label: the "Use today" link, the notes counter.
  action?: ReactNode;
  // The form records where each field is so it can scroll to the first error.
  onLayout?: (event: LayoutChangeEvent) => void;
};

const Field = ({
  label,
  error,
  required = false,
  action,
  onLayout,
  multiline,
  ...inputProps
}: Props) => {
  const { colours, theme } = useTheme();
  const hasError = error !== undefined;

  return (
    <View onLayout={onLayout} style={styles.wrapper}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: colours.text }]}>
          {label}
          {required ? (
            <Text style={{ color: colours.danger }}> *</Text>
          ) : (
            <Text style={[styles.optional, { color: colours.muted }]}>
              {" "}
              (optional)
            </Text>
          )}
        </Text>
        {action}
      </View>

      {/* The red border and tinted background are on the input itself, so the
          problem field is easy to find even before reading the message. */}
      <TextInput
        {...inputProps}
        multiline={multiline}
        accessibilityLabel={`${label}${required ? ", required" : ", optional"}`}
        placeholderTextColor={colours.muted}
        keyboardAppearance={theme}
        style={[
          styles.input,
          multiline && styles.multiline,
          {
            color: colours.text,
            backgroundColor: hasError
              ? colours.dangerBackground
              : colours.inputBackground,
            borderColor: hasError ? colours.danger : colours.inputBorder,
          },
        ]}
      />

      {hasError ? (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={[styles.error, { color: colours.danger }]}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  optional: {
    fontWeight: "400",
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
  },
  multiline: {
    minHeight: 110,
    textAlignVertical: "top",
  },
  error: {
    fontSize: 13,
    fontWeight: "500",
  },
});

export default Field;
