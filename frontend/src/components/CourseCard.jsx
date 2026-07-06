import { STATUS_COLORS } from "../constants/courseConstants";

export default function CourseCard({ course, onEdit, onDelete, onView }) {
  const badge = STATUS_COLORS[course.content_type] ?? "bg-gray-100 text-gray-700";
  const uploaderName = course.uploaded_by?.user?.username ?? course.uploaded_by;

  // Extract a clean file name from the URL or fall back to a generic name
  const getFileName = (url) => {
    if (!url) return "";
    try {
      const decodedUrl = decodeURIComponent(url);
      return decodedUrl.substring(decodedUrl.lastIndexOf("/") + 1).split("?")[0] || "Attached File";
    } catch {
      return "Attached File";
    }
  };

  return (
    <div className="group bg-white border border-gray-200 rounded-2xl p-5
      hover:shadow-lg hover:border-indigo-200 transition-all duration-200 flex flex-col justify-between min-h-55"
    >
      <div className="flex flex-col gap-3">
        {/* Top: Title + Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-base leading-snug truncate group-hover:text-indigo-600 transition-colors">
              {course.title}
            </h3>
            <p className="text-sm text-gray-500 mt-1 line-clamp-2 leading-relaxed">
              {course.description || "No description provided."}
            </p>
          </div>
        </div>


      </div>

      {/* Bottom Information & Action Bar */}
      <div className="mt-4 flex flex-col gap-3">
        {/* Uploader Meta */}
        {uploaderName && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <svg className="h-3.5 w-3.5 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>
              Uploaded by <span className="text-gray-600 font-medium">{uploaderName}</span>
            </span>
          </div>
        )}

        {/* Main Action Buttons Layout */}
        <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
          <button
            onClick={() => onView(course)}
            className="flex-1 text-xs font-semibold text-gray-600 hover:text-indigo-600
              py-2 rounded-lg hover:bg-indigo-50 transition border border-transparent hover:border-indigo-100"
          >
            View more
          </button>
        

        </div>
      </div>
    </div>
  );
}
