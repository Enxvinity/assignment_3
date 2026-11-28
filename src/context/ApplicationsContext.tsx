import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type {
  Application,
  ApplicationFormValues,
} from "@/schemas/applicationSchema";
import { loadApplications, saveApplications } from "@/storage/applicationStorage";

type ApplicationsValue = {
  applications: Application[];
  isLoading: boolean;
  getApplication: (id: string) => Application | undefined;
  addApplication: (values: ApplicationFormValues) => Promise<void>;
  updateApplication: (id: string, values: ApplicationFormValues) => Promise<void>;
  removeApplication: (id: string) => Promise<void>;
};

const ApplicationsContext = createContext<ApplicationsValue | undefined>(
  undefined,
);

type Props = {
  children: ReactNode;
};

export const ApplicationsProvider = ({ children }: Props) => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mirrors the list for the save functions. They are async, so reading the
  // state variable inside them could use a list from before an earlier save
  // finished. The ref is never written while rendering.
  const latest = useRef<Application[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const saved = await loadApplications();
        latest.current = saved;
        setApplications(saved);
      } catch {
        // Storage that cannot be read is treated like a first launch.
      } finally {
        // The list screen waits for this, so the "no applications yet"
        // message never flashes up before saved data has been read.
        setIsLoading(false);
      }
    };

    load();
  }, []);

  // Every change goes through here so the screen and the device always agree.
  // If the write fails the list is put back, otherwise the screen would show
  // an application that would vanish the next time the app opened.
  const commit = async (next: Application[]) => {
    const previous = latest.current;
    latest.current = next;
    setApplications(next);

    try {
      await saveApplications(next);
    } catch (error) {
      latest.current = previous;
      setApplications(previous);
      throw error;
    }
  };

  // The creation time is the id, as the brief suggests. Two taps inside the
  // same millisecond would collide, so bump it until it is unused.
  const makeId = () => {
    let candidate = Date.now();
    while (latest.current.some((item) => item.id === String(candidate))) {
      candidate += 1;
    }
    return String(candidate);
  };

  const addApplication = (values: ApplicationFormValues) =>
    commit([{ ...values, id: makeId() }, ...latest.current]);

  // Matches on id and replaces that one record, so an edit can never leave a
  // second copy behind.
  const updateApplication = (id: string, values: ApplicationFormValues) => {
    if (!latest.current.some((item) => item.id === id)) {
      return Promise.reject(new Error("That application no longer exists."));
    }
    return commit(
      latest.current.map((item) => (item.id === id ? { ...values, id } : item)),
    );
  };

  const removeApplication = (id: string) =>
    commit(latest.current.filter((item) => item.id !== id));

  const getApplication = (id: string) =>
    applications.find((item) => item.id === id);

  return (
    <ApplicationsContext.Provider
      value={{
        applications,
        isLoading,
        getApplication,
        addApplication,
        updateApplication,
        removeApplication,
      }}
    >
      {children}
    </ApplicationsContext.Provider>
  );
};

export const useApplications = (): ApplicationsValue => {
  const value = useContext(ApplicationsContext);

  if (value === undefined) {
    throw new Error("useApplications was called outside an ApplicationsProvider");
  }

  return value;
};
