import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import ThemeToggle from "@/components/ThemeToggle";
import { ApplicationsProvider } from "@/context/ApplicationsContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";

// Split out of RootLayout because it reads the theme, and a component can only
// call useTheme from inside the ThemeProvider that RootLayout renders.
const ThemedStack = () => {
  const { theme, colours } = useTheme();

  return (
    <>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colours.card },
          headerTintColor: colours.text,
          headerTitleStyle: { fontWeight: "700" },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colours.background },
          headerRight: () => <ThemeToggle />,
        }}
      >
        <Stack.Screen name="index" options={{ title: "Job applications" }} />
        <Stack.Screen
          name="application/new"
          options={{ title: "New application" }}
        />
        <Stack.Screen
          name="application/[id]"
          options={{ title: "Edit application" }}
        />
      </Stack>
    </>
  );
};

const RootLayout = () => {
  return (
    <ThemeProvider>
      <ApplicationsProvider>
        <ThemedStack />
      </ApplicationsProvider>
    </ThemeProvider>
  );
};

export default RootLayout;
