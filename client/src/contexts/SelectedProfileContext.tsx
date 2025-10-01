import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { Teacher, School } from "@shared/schema";

interface SelectedProfile {
  teacher: Teacher;
  school: School;
}

interface SelectedProfileContextType {
  selectedProfile: SelectedProfile | null;
  setSelectedProfile: (profile: SelectedProfile | null) => void;
  clearSelectedProfile: () => void;
}

const SelectedProfileContext = createContext<SelectedProfileContextType | undefined>(undefined);

const STORAGE_KEY = "selectedTeacherProfile";

export function SelectedProfileProvider({ children }: { children: ReactNode }) {
  const [selectedProfile, setSelectedProfileState] = useState<SelectedProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setSelectedProfileState(parsed);
      } catch (error) {
        console.error("Failed to parse stored profile:", error);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setIsLoaded(true);
  }, []);

  const setSelectedProfile = (profile: SelectedProfile | null) => {
    setSelectedProfileState(profile);
    if (profile) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const clearSelectedProfile = () => {
    setSelectedProfileState(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  if (!isLoaded) {
    return null;
  }

  return (
    <SelectedProfileContext.Provider value={{ selectedProfile, setSelectedProfile, clearSelectedProfile }}>
      {children}
    </SelectedProfileContext.Provider>
  );
}

export function useSelectedProfile() {
  const context = useContext(SelectedProfileContext);
  if (context === undefined) {
    throw new Error("useSelectedProfile must be used within a SelectedProfileProvider");
  }
  return context;
}
