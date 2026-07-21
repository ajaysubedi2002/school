import { API_BASE } from "../api/apiClient";

export { API_BASE };
export const PROFILE_API = `${API_BASE}/api/me`;

export const CONTENT_TYPES = ["document", "video", "quiz", "assignment"];

export const STATUS_COLORS = {
  video:      "bg-purple-100 text-purple-800",
  document:   "bg-blue-100 text-blue-800",
  quiz:       "bg-amber-100 text-amber-800",
  assignment: "bg-teal-100 text-teal-800",
};

export const EMPTY_FORM = {
  title:        "",
  description:  "",

};

export const FILTER_TABS = [
  { key: "all",   label: "All" },
];
