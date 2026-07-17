import { STATUS_COLORS } from "../constants/courseConstants";
import { useNavigate } from "react-router-dom";

export default function CourseCard({ course, onEdit, onDelete, onView, role = "student" }) {
  const badge = STATUS_COLORS[course.content_type] ?? "bg-gray-100 text-gray-700";
  const navigate = useNavigate();

  // Helper boolean to keep conditions clean
  const isTeacher = role === "teacher";

  const handleAction = () => {
    if (isTeacher) {
      // Teachers go to the content manager/upload page
      navigate(`/courses/${course.id}/upload`);
    } else {
      // Students go to the standard course viewing page
      navigate(`/courses/${course.id}`);
    }
  };

  return (
    <div className="group bg-white border border-gray-200 rounded-2xl p-5
      hover:shadow-lg hover:border-indigo-200 transition-all duration-200 flex flex-col justify-between min-h-55"
    >
      <div className="flex flex-col gap-3">
        {/* Top: Title + Description */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-base leading-snug truncate group-hover:text-indigo-600 transition-colors">
              {course.title}
            </h3>
            <p className="text-sm text-gray-500 mt-1 line-clamp-2 leading-relaxed">
              {course.description || "No description provided."}
            </p>
          </div>
          
          {/* Optional: Visually dynamic content type badge */}
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${badge}`}>
            {course.content_type || "General"}
          </span>
        </div>
      </div>

      {/* Bottom Action Area */}
      <div className="flex flex-col gap-2 pt-4 border-t border-gray-100">
        
        {/* Render Edit/Delete controls ONLY if the user is verified as a teacher */}
        {isTeacher && (
          <div className="flex gap-2 justify-end mb-1">
            <button
              onClick={() => onEdit?.(course)}
              className="text-xs font-medium text-gray-600 hover:text-indigo-600 px-2 py-1 rounded transition hover:bg-gray-50"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete?.(course)}
              className="text-xs font-medium text-red-500 hover:text-red-700 px-2 py-1 rounded transition hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        )}

        {/* Dynamic button changes text and destination based on role */}
        <button
          onClick={handleAction}
          className="flex-1 text-xs font-semibold text-gray-600 hover:text-indigo-600
            py-2 rounded-lg hover:bg-indigo-50 transition border border-transparent hover:border-indigo-100"
        >
          {isTeacher ? "Upload Content" : "Explore"}
        </button>
      </div>
    </div>
  );
}