// Dates are kept as YYYY-MM-DD strings everywhere. They sort and compare
// correctly as plain strings and go into AsyncStorage without conversion.
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const pad = (n: number) => String(n).padStart(2, "0");

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Built from the phone's local clock, not toISOString(). The ISO version is in
// UTC and would report tomorrow's date for an evening in Calgary.
export const today = () => formatDate(new Date());

// The regex alone accepts 2026-02-31 and 2026-13-45. Building a Date and
// checking that it did not roll over into another month catches those.
export const isRealDate = (value: string) => {
  if (!DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

// Used for the sanity limits on dates (5 years back, 1 year ahead).
export const yearsFromToday = (years: number) => {
  const now = new Date();
  return formatDate(
    new Date(now.getFullYear() + years, now.getMonth(), now.getDate()),
  );
};

// Turns whatever was typed or pasted into YYYY-MM-DD as the person types.
// A dash is only added once there is a digit to go after it, so pressing
// backspace over "2026-" lands on "2026" and does not get stuck re-adding it.
export const maskDate = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  const year = digits.slice(0, 4);
  const month = digits.slice(4, 6);
  const day = digits.slice(6, 8);
  return [year, month, day].filter((part) => part !== "").join("-");
};
