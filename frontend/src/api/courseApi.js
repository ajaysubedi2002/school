import { API_BASE } from "../constants/courseConstants";

export async function fetchAllCourses() {
  const res = await fetch(`${API_BASE}/api/courses/`);
  if (!res.ok) throw new Error("Failed to fetch courses");
  const data = await res.json();
  return Array.isArray(data) ? data : (data.results ?? []);
}

export async function createCourse(formData) {
  // Do NOT set Content-Type — browser sets it automatically with the correct
  // multipart/form-data boundary when sending FormData
  const res = await fetch(`${API_BASE}/api/courses/`, {
    method: "POST",
    body:   formData,
  });
  if (!res.ok) throw new Error("Failed to create course");
  return res.json();
}

export async function updateCourse(id, formData) {
  // Django REST Framework doesn't support PATCH with multipart,
  // so we use PUT here. If file isn't changed, it's simply not appended.
  const res = await fetch(`${API_BASE}/api/courses/${id}/`, {
    method: "PUT",
    body:   formData,
  });
  if (!res.ok) throw new Error("Failed to update course");
  return res.json();
}

export async function deleteCourse(id) {
  const res = await fetch(`${API_BASE}/api/courses/${id}/`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete course");
}