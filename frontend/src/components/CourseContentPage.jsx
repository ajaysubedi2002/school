import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchCourseContent, uploadCourseContent } from "../api/courseApi";
import CourseContent from "../components/CourseContent";
import CourseContentForm from "../components/ContentForm";
import Spinner from "../components/Spinner";
import Toast from "../components/Toast";
import { useCourseToolbar } from "../context/CourseToolbarContext";

export default function CourseContentPage() {
  const { courseId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const { search, isTeacher, showAddContent, setShowAddContent, resetToolbar } = useCourseToolbar();

  const showToast = (message, type = "success") => setToast({ message, type });

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchCourseContent(courseId);
      setData(result);
    } catch {
      setError("Failed to load course content.");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => { loadContent(); }, [loadContent]);

  useEffect(() => {
    resetToolbar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const handleUpload = async (formData) => {
    setSaving(true);
    try {
      const file = formData.get("file");
      const title = formData.get("title");
      const description = formData.get("description");

      await uploadCourseContent(courseId, file, { title, description });

      showToast("Course material uploaded successfully.");
      setShowAddContent(false);
      loadContent();
    } catch (err) {
      showToast(err.message || "Failed to upload course material.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <p className="text-center py-24 text-red-500">{error}</p>;

  const contentArray = Array.isArray(data) ? data : [data];
  const filteredContent = contentArray.filter(
    (item) =>
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="max-w-6xl mx-auto px-6 pt-6">
        <Link to="/courses" className="text-sm text-indigo-600 hover:underline">
          ← Back to courses
        </Link>
      </div>

      <CourseContent data={filteredContent} />

      {isTeacher && showAddContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl my-8">
            <button
              onClick={() => setShowAddContent(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl font-bold z-10 p-2"
            >
              &times;
            </button>
            <CourseContentForm
              onSubmit={handleUpload}
              onCancel={() => setShowAddContent(false)}
              loading={saving}
            />
          </div>
        </div>
      )}

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}