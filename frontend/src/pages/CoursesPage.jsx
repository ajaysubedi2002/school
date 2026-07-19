import { useState, useEffect } from "react";
import { fetchAllCourses, createCourse, updateCourse, deleteCourse, uploadCourseContent } from "../api/courseApi";
import { FILTER_TABS } from "../constants/courseConstants";
import { useCourseToolbar } from "../context/CourseToolbarContext";

import CourseCard from "../components/CourseCard";
import CourseForm from "../components/CourseForm";
import DetailModal from "../components/DetailModal";
import Modal from "../components/Modal";
import Spinner from "../components/Spinner";
import Toast from "../components/Toast";

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState("all");

  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);

  const {
    search,
    isTeacher,
    profileLoading,
    showAddContent,
    setShowAddContent,
    resetToolbar,
  } = useCourseToolbar();

  const showToast = (message, type = "success") => setToast({ message, type });

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await fetchAllCourses();
      setCourses(data);
    } catch {
      showToast("Failed to load courses.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCourses(); }, []);

  // Clear shared search/modal state whenever this page mounts
  useEffect(() => {
    resetToolbar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner />
      </div>
    );
  }

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      await createCourse(form);
      showToast("Course content created.");
      setShowAddContent(false);
      loadCourses();
    } catch {
      showToast("Failed to create content.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (form) => {
    setSaving(true);
    try {
      await updateCourse(editTarget.id, form);
      showToast("Changes saved.");
      setEditTarget(null);
      loadCourses();
    } catch {
      showToast("Failed to update content.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await deleteCourse(deleteTarget.id);
      showToast("Content deleted.");
      setDeleteTarget(null);
      loadCourses();
    } catch {
      showToast("Failed to delete content.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitContent = async (courseId, formData) => {
    setSaving(true);
    try {
      const file = formData.get("file");
      const title = formData.get("title");
      const description = formData.get("description");
      await uploadCourseContent(courseId, file, { title, description });
      showToast("Course material uploaded successfully.");
      loadCourses();
    } catch (err) {
      console.error(err);
      showToast(err.message || "Failed to upload course material.", "error");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const filtered = courses.filter((c) => {
    const matchSearch =
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || c.content_type === filter;
    return matchSearch && matchFilter;
  });

  const countFor = (key) =>
    key === "all" ? courses.length : courses.filter((c) => c.content_type === key).length;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">


      <main className="max-w-6xl mx-auto px-6 py-8">



        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <p className="text-4xl mb-3">📚</p>
            <p className="font-medium text-gray-600">No content found</p>
            <p className="text-sm mt-1">
              {search ? "Try a different search term." : "Add your first course content to get started."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                role={isTeacher ? "teacher" : "student"}
                onEdit={isTeacher ? setEditTarget : undefined}
                onDelete={isTeacher ? setDeleteTarget : undefined}
                onSubmitContent={handleSubmitContent}
                onView={setViewTarget}
              />
            ))}
          </div>
        )}
      </main>

      {showAddContent && (
        <Modal title="Add new course" onClose={() => setShowAddContent(false)}>
          <CourseForm
            onSubmit={handleCreate}
            onCancel={() => setShowAddContent(false)}
            loading={saving}
          />
        </Modal>
      )}

      {editTarget && (
        <Modal title="Edit course content" onClose={() => setEditTarget(null)}>
          <CourseForm
            initial={editTarget}
            onSubmit={handleEdit}
            onCancel={() => setEditTarget(null)}
            loading={saving}
          />
        </Modal>
      )}

      {deleteTarget && (
        <Modal title="Delete content" onClose={() => setDeleteTarget(null)}>
          <p className="text-sm text-gray-600 mb-6">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-gray-900">"{deleteTarget.title}"</span>?
            This cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setDeleteTarget(null)}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={saving}
              className="px-5 py-2 text-sm font-medium bg-red-600 text-white
                rounded-lg hover:bg-red-700 disabled:opacity-50 transition"
            >
              {saving ? "Deleting…" : "Delete"}
            </button>
          </div>
        </Modal>
      )}

      {viewTarget && (
        <DetailModal course={viewTarget} onClose={() => setViewTarget(null)} />
      )}

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}