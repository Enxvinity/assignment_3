import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme, View } from "react-native";

import {
  palettes,
  statusColours,
  type Palette,
  type ThemeName,
} from "@/constants/palette";
import type { Status } from "@/constants/statuses";
import { STORAGE_KEYS, get, set } from "@/storage/storage";

type ThemeValue = {
  theme: ThemeName;
  colours: Palette;
  statusColours: Record<Status, string>;
  toggleTheme: () => void;
};

// Starts as undefined so a component rendered outside the provider fails
// loudly in useTheme instead of quietly showing the light theme.
const ThemeContext = createContext<ThemeValue | undefined>(undefined);

type Props = {
  children: ReactNode;
};

export const ThemeProvider = ({ children }: Props) => {
  const systemScheme = useColorScheme();

  // null means "the person has not picked yet", so the app follows the phone's
  // setting. Once they tap the toggle, their choice wins and is remembered.
  const [chosen, setChosen] = useState<ThemeName | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const saved = await get<ThemeName>(STORAGE_KEYS.THEME);
        if (saved === "light" || saved === "dark") setChosen(saved);
      } catch {
        // A theme that cannot be read is not worth blocking the app for.
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, []);

  const theme: ThemeName = chosen ?? (systemScheme === "dark" ? "dark" : "light");

  const toggleTheme = () => {
    const next: ThemeName = theme === "light" ? "dark" : "light";
    setChosen(next);
    set(STORAGE_KEYS.THEME, next).catch(() => {
      // The theme still changes for this session if saving fails.
    });
  };

  // Rendering before the saved choice is read would flash the wrong theme.
  // A plain view in the phone's own colour hides that short gap.
  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor:
            palettes[systemScheme === "dark" ? "dark" : "light"].background,
        }}
      />
    );
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        colours: palettes[theme],
        statusColours: statusColours[theme],
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeValue => {
  const value = useContext(ThemeContext);

  if (value === undefined) {
    throw new Error("useTheme was called outside a ThemeProvider");
  }

  return value;
};
