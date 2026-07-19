import { createContext, useContext, useEffect, useState } from "react";
import { fetchProfile } from "../api/profile";

const CourseToolbarContext = createContext(null);

export function CourseToolbarProvider({ children }) {
  const [search, setSearch] = useState("");
  const [showAddContent, setShowAddContent] = useState(false);

  const [isTeacher, setIsTeacher] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);

  // Fetched once, here, since Layout stays mounted across /courses <-> /courses/:id navigation
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchProfile();
        if (!cancelled) setIsTeacher(data?.role?.toUpperCase() === "TEACHER");
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const resetToolbar = () => {
    setSearch("");
    setShowAddContent(false);
  };

  const value = {
    search,
    setSearch,
    showAddContent,
    setShowAddContent,
    isTeacher,
    profileLoading,
    resetToolbar,
  };

  return (
    <CourseToolbarContext.Provider value={value}>
      {children}
    </CourseToolbarContext.Provider>
  );
}

export function useCourseToolbar() {
  const ctx = useContext(CourseToolbarContext);
  if (!ctx) {
    throw new Error("useCourseToolbar must be used within a CourseToolbarProvider");
  }
  return ctx;
}