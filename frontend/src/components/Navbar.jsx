import React, { useState } from "react";
import { logoutApi } from '../api/auth.js';
import { NavLink, useNavigate, useMatch } from "react-router-dom";
import { useCourseToolbar } from "../context/CourseToolbarContext";

export default function Navbar({ onLogoutSuccess }) {
  const [isOpen, setIsOpen] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const navigate = useNavigate();

  const isOnCoursesList = useMatch("/courses");
  const isOnCourseContent = useMatch("/courses/:courseId");
  const isOnCoursesSection = Boolean(isOnCoursesList || isOnCourseContent);

  const { search, setSearch, isTeacher, setShowAddContent } = useCourseToolbar();

  const handleLogout = async () => {
    const access = localStorage.getItem("access");
    const refresh = localStorage.getItem("refresh");
    try {
      await logoutApi({ access, refresh });
      if (onLogoutSuccess) onLogoutSuccess();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const desktopLinkClass = ({ isActive }) =>
    `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
      isActive ? "border-indigo-500 text-gray-900"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
      isActive ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                : "border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700"
    }`;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">

          <div className="flex items-center">
            <div className="shrink-0 flex items-center font-bold text-xl text-indigo-600">
              EduPortal
            </div>
            <div className="hidden md:ml-6 md:flex md:space-x-8">
              <NavLink to="/dashboard" className={desktopLinkClass}>Home</NavLink>
              <NavLink to="/courses" className={desktopLinkClass}>Courses</NavLink>
            </div>
          </div>

          {/* Course toolbar — only on /courses or /courses/:courseId */}
          {isOnCoursesSection && (
            <div className="hidden md:flex md:items-center md:gap-3 md:flex-1 md:max-w-md md:mx-6">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search…"
                className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5
                  focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              {isTeacher && (
                <button
                  onClick={() => setShowAddContent(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white
                    text-sm font-medium rounded-lg hover:bg-indigo-700 transition whitespace-nowrap"
                >
                  <span className="text-lg leading-none">+</span> New course
                </button>
              )}
            </div>
          )}

          <div className="hidden md:flex md:items-center">
            <div className="ml-3 relative">
              <div>
                <button
                  onClick={() => setProfileDropdown(!profileDropdown)}
                  className="bg-gray-200 flex text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 p-2 items-center space-x-2"
                >
                  <span className="sr-only">Open user menu</span>
                  <svg className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="text-gray-700 text-sm font-medium">Profile</span>
                </button>
              </div>
              {profileDropdown && (
                <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <NavLink to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    My Account
                  </NavLink>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
            >
              <svg className={`${isOpen ? 'hidden' : 'block'} h-6 w-6`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <svg className={`${isOpen ? 'block' : 'hidden'} h-6 w-6`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className={`${isOpen ? 'block' : 'hidden'} md:hidden bg-white border-t border-gray-200`}>
        {isOnCoursesSection && (
          <div className="px-4 py-3 space-y-2 border-b border-gray-100">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5
                focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            {isTeacher && (
              <button
                onClick={() => { setShowAddContent(true); setIsOpen(false); }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600
                  text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
              >
                <span className="text-lg leading-none">+</span> New content
              </button>
            )}
          </div>
        )}
        <div className="pt-2 pb-3 space-y-1">
          <NavLink to="/dashboard" className={mobileLinkClass} onClick={() => setIsOpen(false)}>Home</NavLink>
          <NavLink to="/courses" className={mobileLinkClass} onClick={() => setIsOpen(false)}>Courses</NavLink>
          <NavLink to="/profile" className={mobileLinkClass} onClick={() => setIsOpen(false)}>Profile Details</NavLink>
        </div>
        <div className="pt-4 pb-2 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full text-left block pl-3 pr-4 py-2 text-base font-medium text-red-600 hover:bg-red-50"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}