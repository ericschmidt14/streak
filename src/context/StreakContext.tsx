import { AuthError, createClient, User } from "@supabase/supabase-js";
import dayjs from "dayjs";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { VIEW_STORAGE_KEY } from "@/lib/config";
import { RunData, StreakResult, UserData, ViewMode } from "@/lib/interfaces";
import { getStreaks } from "@/lib/utils";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export interface AccountChanges {
  displayName?: string;
  email?: string;
  password?: string;
}

interface StreakContextValue extends StreakResult {
  runs: RunData[];
  selectedRun: RunData | null;
  addRun: (newRun: RunData) => Promise<void>;
  removeRun: (date: string) => Promise<void>;
  selectRun: (run: RunData | null) => void;
  signUp: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Updates only the given fields and returns the error, if any. */
  updateAccount: (changes: AccountChanges) => Promise<AuthError | null>;
  user: User | null;
  error: AuthError | null;
  loading: boolean;
  view: ViewMode;
  setView: (view: ViewMode) => void;
  currentYear: number;
  setCurrentYear: React.Dispatch<React.SetStateAction<number>>;
  minYear: number;
  maxYear: number;
}

const VIEW_MODES: ViewMode[] = ["grid", "calendar", "stats"];

function readStoredView(): ViewMode {
  if (typeof window === "undefined") return "grid";
  const stored = localStorage.getItem(VIEW_STORAGE_KEY) as ViewMode | null;
  return stored && VIEW_MODES.includes(stored) ? stored : "grid";
}

const StreakContext = createContext<StreakContextValue | undefined>(undefined);

export const StreakProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<AuthError | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setViewState] = useState<ViewMode>(readStoredView);
  const [runs, setRuns] = useState<RunData[]>([]);
  const [selectedRun, setSelectedRun] = useState<RunData | null>(null);
  const [currentYear, setCurrentYear] = useState<number>(
    new Date().getFullYear(),
  );

  const streaks = useMemo<StreakResult>(() => getStreaks(runs), [runs]);
  const maxYear = new Date().getFullYear();
  const minYear = runs.length > 0 ? dayjs(runs[0].date).year() : maxYear;

  const setView = useCallback((next: ViewMode) => {
    setViewState(next);
    localStorage.setItem(VIEW_STORAGE_KEY, next);
  }, []);

  const signUp = async (
    email: string,
    password: string,
    displayName: string,
  ) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
      },
    });
    setUser(data.user);
    setError(error);
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setUser(data.user);
    setError(error);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    setError(error);
  };

  const updateAccount = async ({
    displayName,
    email,
    password,
  }: AccountChanges) => {
    const updateData: UserData = {};
    if (displayName !== undefined) {
      updateData.data = { display_name: displayName };
    }
    if (email !== undefined) updateData.email = email;
    if (password !== undefined) updateData.password = password;

    const { error } = await supabase.auth.updateUser(updateData);
    return error;
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error("Error fetching session:", error.message);
      }
      setUser(session ? session.user : null);
      setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session ? session.user : null);
      },
    );

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("Streak")
      .select("*")
      .eq("user_id", user.id)
      .then(({ data, error }) => {
        if (error) {
          console.error("Error fetching runs:", error.message);
        } else if (data) {
          setRuns(data.sort((a, b) => dayjs(a.date).diff(dayjs(b.date))));
        }
      });
  }, [user]);

  const addRun = async (newRun: RunData) => {
    if (!user) {
      console.error("Cannot add run: User is not authenticated.");
      return;
    }

    const runWithUserId = { ...newRun, user_id: user.id };
    const existingRun = runs.find((run) => run.date === newRun.date);

    if (existingRun) {
      const { error } = await supabase
        .from("Streak")
        .update(runWithUserId)
        .eq("date", newRun.date)
        .eq("user_id", user.id);

      if (error) {
        console.error("Error updating run:", error.message);
        return;
      }
    } else {
      const { error } = await supabase.from("Streak").insert([runWithUserId]);

      if (error) {
        console.error("Error adding new run:", error.message);
        return;
      }
    }

    setRuns((prevRuns) => {
      const updatedRuns = prevRuns.map((run) =>
        run.date === newRun.date ? { ...run, ...newRun } : run,
      );

      if (!prevRuns.some((run) => run.date === newRun.date)) {
        updatedRuns.push(newRun);
      }

      return updatedRuns.sort((a, b) => dayjs(a.date).diff(dayjs(b.date)));
    });
  };

  const removeRun = async (date: string) => {
    if (!user) {
      console.error("Cannot add run: User is not authenticated.");
      return;
    }

    const { error } = await supabase
      .from("Streak")
      .delete()
      .eq("date", date)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error removing run:", error.message);
      return;
    }

    setRuns((prevRuns) => prevRuns.filter((run) => run.date !== date));
    setSelectedRun(null);
  };

  const selectRun = (run: RunData | null) => {
    setSelectedRun(run);
  };

  return (
    <StreakContext.Provider
      value={{
        runs,
        addRun,
        removeRun,
        selectRun,
        selectedRun,
        longestStreak: streaks.longestStreak,
        longestStreakDates: streaks.longestStreakDates,
        currentStreak: streaks.currentStreak,
        currentStreakDates: streaks.currentStreakDates,
        streakHistory: streaks.streakHistory,
        signUp,
        signIn,
        signOut,
        updateAccount,
        user,
        error,
        loading,
        view,
        setView,
        currentYear,
        setCurrentYear,
        minYear,
        maxYear,
      }}
    >
      {children}
    </StreakContext.Provider>
  );
};

export const useStreakContext = (): StreakContextValue => {
  const context = useContext(StreakContext);
  if (!context) {
    throw new Error("useStreakContext must be used within a StreakProvider");
  }
  return context;
};
