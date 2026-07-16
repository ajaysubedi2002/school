// courses.js
import { authFetch } from "./apiClient";

export async function fetchAllCourses() {
  const res = await authFetch("/api/courses/");
  if (!res.ok) throw new Error("Failed to fetch courses");
  const data = await res.json();
  return Array.isArray(data) ? data : (data.results ?? []);
}

export async function createCourse(payload) {
  const res = await authFetch("/api/courses/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create course");
  return res.json();
}

export async function updateCourse(id, payload) {
  const res = await authFetch(`/api/courses/${id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update course");
  return res.json();
}

export async function deleteCourse(id) {
  const res = await authFetch(`/api/courses/${id}/`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete course");
}

export async function fetchcoursecontent(id){
  const res = await authFetch(`/api/courses/content/${id}/`);
  if (!res.ok) throw new Error("Failed to fetch courses content ");
  const data = await res.json();
  return Array.isArray(data) ? data : (data.results ?? []);
}