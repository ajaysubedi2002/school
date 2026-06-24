// import { STATUS_COLORS } from "../constants/courseConstants";

// export default function CourseCard({ course, onEdit, onDelete, onView }) {
//   const badge = STATUS_COLORS[course.content_type] ?? "bg-gray-100 text-gray-700";
//   const uploaderName = course.uploaded_by?.user?.username ?? course.uploaded_by;

//   return (
//     <div className="group bg-white border border-gray-100 rounded-2xl p-5
//       hover:shadow-md hover:border-indigo-100 transition-all flex flex-col gap-3"
//     >
//       {/* Top: title + badge */}
//       <div className="flex items-start justify-between gap-2">
//         <div className="flex-1 min-w-0">
//           <p className="font-semibold text-gray-900 truncate">{course.title}</p>
//           <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">
//             {course.description || "No description provided."}
//           </p>
//         </div>
//         <span className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full capitalize ${badge}`}>
//           {course.content_type || "—"}
//         </span>
//       </div>

//       {/* File URL */}
//       {course.file_url && (
//         <a
//           href={course.file_url}
//           target="_blank"
//           rel="noopener noreferrer"
//           className="text-xs text-indigo-500 hover:underline truncate"
//         >
//           {course.file_url}
//         </a>
//       )}

//       {/* Uploader */}
//       {uploaderName && (
//         <p className="text-xs text-gray-400">
//           Uploaded by{" "}
//           <span className="text-gray-600 font-medium">{uploaderName}</span>
//         </p>
//       )}

//       {/* Actions */}
//       <div className="flex items-center gap-2 pt-1 border-t border-gray-50">
//         <button
//           onClick={() => onView(course)}
//           className="flex-1 text-xs font-medium text-gray-500 hover:text-indigo-600
//             py-1.5 rounded-lg hover:bg-indigo-50 transition"
//         >
//           View
//         </button>
//         <button
//           onClick={() => onEdit(course)}
//           className="flex-1 text-xs font-medium text-gray-500 hover:text-indigo-600
//             py-1.5 rounded-lg hover:bg-indigo-50 transition"
//         >
//           Edit
//         </button>
//         <button
//           onClick={() => onDelete(course)}
//           className="flex-1 text-xs font-medium text-gray-500 hover:text-red-600
//             py-1.5 rounded-lg hover:bg-red-50 transition"
//         >
//           Delete
//         </button>
//       </div>
//     </div>
//   );
// }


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
          <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full tracking-wide capitalize shadow-sm ${badge}`}>
            {course.content_type || "—"}
          </span>
        </div>

        {/* Dynamic File Viewer UI Element */}
        {course.file_url ? (
          <a
            href={course.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-100 bg-gray-50 
              hover:bg-indigo-50 hover:border-indigo-100 hover:text-indigo-600 transition group/file"
            title="Click to view file"
          >
            {/* File Icon */}
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-gray-200 shadow-sm text-gray-400 group-hover/file:text-indigo-500 transition-colors">
              <svg className="h-5 w-5 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
            {/* File Information */}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-700 truncate group-hover/file:text-indigo-600">
                {getFileName(course.file_url)}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">Click to preview file</p>
            </div>
          </a>
        ) : (
          <div className="flex items-center gap-2 p-2.5 rounded-xl border border-dashed border-gray-200 text-gray-400 text-xs italic bg-gray-50/50">
            No files attached
          </div>
        )}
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
            View Details
          </button>
          <button
            onClick={() => onEdit(course)}
            className="flex-1 text-xs font-semibold text-gray-600 hover:text-amber-600
              py-2 rounded-lg hover:bg-amber-50 transition border border-transparent hover:border-amber-100"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(course)}
            className="flex-1 text-xs font-semibold text-gray-500 hover:text-red-600
              py-2 rounded-lg hover:bg-red-50 transition border border-transparent hover:border-red-100"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
