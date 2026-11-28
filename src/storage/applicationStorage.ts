import type { Application } from "@/schemas/applicationSchema";
import { isStoredApplication } from "@/utils/applications";
import { STORAGE_KEYS, get, set } from "./storage";

export const loadApplications = async (): Promise<Application[]> => {
  const saved = await get<unknown>(STORAGE_KEYS.APPLICATIONS);

  // First launch (null) and a value that is not a list both mean "start empty".
  if (!Array.isArray(saved)) return [];

  // Keep every record that is still readable and drop only the broken ones.
  return saved.filter(isStoredApplication);
};

export const saveApplications = (applications: Application[]) =>
  set(STORAGE_KEYS.APPLICATIONS, applications);
