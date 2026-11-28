import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";

type Props = {
  title: string;
  message: string;
};

const EmptyState = ({ title, message }: Props) => {
  const { colours } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colours.text }]}>{title}</Text>
      <Text style={[styles.message, { color: colours.muted }]}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
});

export default EmptyState;
