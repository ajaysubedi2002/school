import { useState, useEffect } from "react";
import { fetchAllCourses, createCourse, updateCourse, deleteCourse, uploadCourseContent} from "../api/courseApi";
import { FILTER_TABS } from "../constants/courseConstants";
import { fetchProfile } from "../api/profile";

import CourseCard from "../components/CourseCard";
import CourseForm from "../components/CourseForm";
import DetailModal from "../components/DetailModal";
import Modal from "../components/Modal";
import Spinner from "../components/Spinner";
import Toast from "../components/Toast";

export default function CoursesPage() {
  const [userData, setUserData] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);

  const showToast = (message, type = "success") => setToast({ message, type });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setProfileLoading(true);
        const data = await fetchProfile();
        setUserData(data);
        setProfileError(null);
      } catch (error) {
        setProfileError(error.message || "Failed to load profile.");
      } finally {
        setProfileLoading(false);
      }
    };

    loadProfile();
  }, []);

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

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner />
      </div>
    );
  }

  // Determine user permissions based on API role response
  const role = userData?.role;
  const isTeacher = role?.toUpperCase() === "TEACHER";

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      await createCourse(form);
      showToast("Course content created.");
      setShowCreate(false);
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

// const handleViewCoursecontent = async(courseId)=>{



// }

const handleSubmitContent = async (courseId, formData) => {
  setSaving(true);

  try {
    const file = formData.get("file");
    const title = formData.get("title");
    const description = formData.get("description");

    await uploadCourseContent(courseId, file, {
      title,
      description,
    });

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

      {/* ── Header ── */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
              C
            </div>
            <span className="font-semibold text-gray-900">Course</span>
          </div>

          {/* Search */}
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses…"
            className="flex-1 max-w-sm text-sm border border-gray-200 rounded-lg px-3 py-1.5
              focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />

          {/* Only show 'New content' top actions button to Teachers */}
          {isTeacher && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white
              text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
            >
              <span className="text-lg leading-none">+</span> New content
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">

        {/* ── Filter tabs ── */}
        <div className="grid grid-cols-5 gap-3 mb-6">
          {FILTER_TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-xl p-3 text-left transition border ${filter === key
                ? "bg-indigo-600 border-indigo-600 text-white"
                : "bg-white border-gray-100 text-gray-600 hover:border-indigo-200"
                }`}
            >
              <p className={`text-2xl font-bold ${filter === key ? "text-white" : "text-gray-900"}`}>
                {countFor(key)}
              </p>
              <p className={`text-xs mt-0.5 ${filter === key ? "text-indigo-100" : "text-gray-500"}`}>
                {label}
              </p>
            </button>
          ))}
        </div>

        {/* ── Course grid ── */}
        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <p className="text-4xl mb-3">📚</p>
            <p className="font-medium text-gray-600">No content found</p>
            <p className="text-sm mt-1">
              {search
                ? "Try a different search term."
                : "Add your first course content to get started."}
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

      {/* ── Modals ── */}
      {showCreate && (
        <Modal title="Add new course content" onClose={() => setShowCreate(false)}>
          <CourseForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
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

      {/* ── Toast ── */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}