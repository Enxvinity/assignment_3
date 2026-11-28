import { Alert, Platform } from "react-native";

// Alert.alert does nothing in the browser, so the web build falls back to the
// browser's own dialogs. Phones use the native ones.
const browser = globalThis as unknown as {
  alert: (message: string) => void;
  confirm: (message: string) => boolean;
};

export const showMessage = (title: string, message: string) => {
  if (Platform.OS === "web") {
    browser.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
};

export const confirmDelete = (
  title: string,
  message: string,
  onConfirm: () => void,
) => {
  if (Platform.OS === "web") {
    if (browser.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: "Delete", style: "destructive", onPress: onConfirm },
  ]);
};
