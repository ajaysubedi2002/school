import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchCourseContent } from "../api/courseApi";
import CourseContent from "../components/CourseContent";
import Spinner from "../components/Spinner";

export default function CourseContentPage() {
  const { courseId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchCourseContent(courseId);
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError("Failed to load course content.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [courseId]);

  if (loading) return <Spinner />;
  if (error) return <p className="text-center py-24 text-red-500">{error}</p>;

  const contentArray = Array.isArray(data) ? data : [data];

  return (
    <div>
      <div className="max-w-6xl mx-auto px-6 pt-6">
        <Link to="/courses" className="text-sm text-indigo-600 hover:underline">
          ← Back to courses
        </Link>
      </div>
      <CourseContent data={contentArray} />
    </div>
  );
}