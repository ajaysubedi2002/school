import { STATUS_COLORS } from "../constants/courseConstants";

export default function CourseCard({ course, onEdit, onDelete, onView }) {
  const badge = STATUS_COLORS[course.content_type] ?? "bg-gray-100 text-gray-700";
  const uploaderName = course.uploaded_by?.user?.username ?? course.uploaded_by;

  return (
    <div className="group bg-white border border-gray-100 rounded-2xl p-5
      hover:shadow-md hover:border-indigo-100 transition-all flex flex-col gap-3"
    >
      {/* Top: title + badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 truncate">{course.title}</p>
          <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">
            {course.description || "No description provided."}
          </p>
        </div>
        <span className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full capitalize ${badge}`}>
          {course.content_type || "—"}
        </span>
      </div>

      {/* File URL */}
      {course.file_url && (
        <a
          href={course.file_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-indigo-500 hover:underline truncate"
        >
          {course.file_url}
        </a>
      )}

      {/* Uploader */}
      {uploaderName && (
        <p className="text-xs text-gray-400">
          Uploaded by{" "}
          <span className="text-gray-600 font-medium">{uploaderName}</span>
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1 border-t border-gray-50">
        <button
          onClick={() => onView(course)}
          className="flex-1 text-xs font-medium text-gray-500 hover:text-indigo-600
            py-1.5 rounded-lg hover:bg-indigo-50 transition"
        >
          View
        </button>
        <button
          onClick={() => onEdit(course)}
          className="flex-1 text-xs font-medium text-gray-500 hover:text-indigo-600
            py-1.5 rounded-lg hover:bg-indigo-50 transition"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(course)}
          className="flex-1 text-xs font-medium text-gray-500 hover:text-red-600
            py-1.5 rounded-lg hover:bg-red-50 transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
