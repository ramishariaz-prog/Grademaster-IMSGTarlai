import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { School } from "@shared/schema";

interface SelectedProfile {
  classId: string;
  grade: string;
  section: string;
  school: School;
  teacherId?: string; // Optional - only set for principal logins
  teacherRole: "teacher" | "principal";
}

interface SelectedProfileContextType {
  selectedProfile: SelectedProfile | null;
  setSelectedProfile: (profile: SelectedProfile | null) => void;
  clearSelectedProfile: () => void;
}

const SelectedProfileContext = createContext<SelectedProfileContextType | undefined>(undefined);

const STORAGE_KEY = "selectedGradeProfile";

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
      Promise.all([
        fetch(`/api/schools`).then(res => res.json()),
        fetch(`/api/classes?schoolId=${selectedProfile.school.id}`).then(res => res.json())
      ])
        .then(([schools, classes]) => {
          const schoolExists = schools.some((s: School) => s.id === selectedProfile.school.id);
          const classExists = classes.some((c: any) => c.id === selectedProfile.classId);
          
          if (!schoolExists) {
            console.log("Selected school no longer exists, clearing profile");
            clearSelectedProfile();
          } else if (!classExists) {
            console.log("Selected class no longer exists, clearing profile");
            clearSelectedProfile();
          }
        })
        .catch(err => console.error("Failed to validate profile:", err));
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
