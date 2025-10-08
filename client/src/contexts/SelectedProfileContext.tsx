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
  isPrincipal: boolean;
}

const SelectedProfileContext = createContext<SelectedProfileContextType | undefined>(undefined);

const STORAGE_KEY = "selectedTeacherProfile";

export function SelectedProfileProvider({ children }: { children: ReactNode }) {
  const [selectedProfile, setSelectedProfileState] = useState<SelectedProfile | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        console.error("Failed to parse stored profile:", error);
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    if (selectedProfile) {
      fetch(`/api/schools`)
        .then(res => res.json())
        .then((schools: School[]) => {
          const schoolExists = schools.some(s => s.id === selectedProfile.school.id);
          if (!schoolExists) {
            console.log("Selected school no longer exists, clearing profile");
            clearSelectedProfile();
          }
        })
        .catch(err => console.error("Failed to validate school:", err));
    }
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

  const isPrincipal = selectedProfile?.teacher?.role === "principal";

  return (
    <SelectedProfileContext.Provider value={{ selectedProfile, setSelectedProfile, clearSelectedProfile, isPrincipal }}>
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
