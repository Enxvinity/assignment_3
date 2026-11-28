import AsyncStorage from "@react-native-async-storage/async-storage";

// Named keys so a typo becomes a TypeScript error instead of a silent
// "nothing was saved" bug. The version suffix lets a future change to the
// record shape start from a clean key instead of misreading old data.
export const STORAGE_KEYS = {
  APPLICATIONS: "jobtracker:applications:v1",
  THEME: "jobtracker:theme:v1",
} as const;

// AsyncStorage only holds strings, so the JSON conversion happens here once
// and no screen ever touches it.
export const get = async <T>(key: string): Promise<T | null> => {
  const saved = await AsyncStorage.getItem(key);

  // A fresh install has nothing stored, so return early instead of handing
  // null to JSON.parse.
  if (saved === null) return null;

  try {
    return JSON.parse(saved) as T;
  } catch {
    // Unreadable text is treated as "nothing saved" so a damaged value cannot
    // stop the app from opening.
    return null;
  }
};

export const set = async (key: string, value: unknown) => {
  await AsyncStorage.setItem(key, JSON.stringify(value));
};
