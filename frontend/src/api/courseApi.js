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

export const fetchCourseContent = async (id) => {
  const res = await authFetch(`/api/courses/${id}/content/`);
  if (!res.ok) throw new Error("Failed to fetch course content");
  return res.json();
};

export async function uploadCourseContent(courseId, file, extraData = {}) {
  const formData = new FormData();

  formData.append("course", courseId);
  formData.append("file", file);

  Object.entries(extraData).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  const res = await authFetch("/api/courses/content/", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));

    throw new Error(
      error.detail ||
      error.message ||
      "Failed to upload course content"
    );
  }

  return res.json();
}