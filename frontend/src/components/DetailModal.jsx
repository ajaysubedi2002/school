import Modal from "./Modal";
import { STATUS_COLORS } from "../constants/courseConstants";

export default function DetailModal({ course, onClose }) {
  const badge = STATUS_COLORS[course.content_type] ?? "bg-gray-100 text-gray-700";
  const uploaderName = course.uploaded_by?.user?.username ?? course.uploaded_by;

  return (
    <Modal title="Course content details" onClose={onClose}>
      <div className="space-y-4">

        {/* Title + type badge */}
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
            <span className={`inline-block mt-1 text-xs font-medium px-2.5 py-1 rounded-full capitalize ${badge}`}>
              {course.content_type}
            </span>
          </div>
          <span className="text-xs text-gray-400 font-mono bg-gray-50 px-2 py-1 rounded">
            ID #{course.id}
          </span>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 leading-relaxed">
          {course.description || (
            <span className="italic text-gray-400">No description.</span>
          )}
        </p>

        {/* File URL */}
        {course.file_url && (
          <div className="bg-gray-50 rounded-lg p-3 flex items-center gap-2">
            <span className="text-xs text-gray-500">URL</span>
            <a
              href={course.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-indigo-600 hover:underline truncate flex-1"
            >
              {course.file_url}
            </a>
          </div>
        )}

        {/* Uploader */}
        {uploaderName && (
          <p className="text-xs text-gray-500">
            Teacher:{" "}
            <span className="font-medium text-gray-700">{uploaderName}</span>
          </p>
        )}

      </div>
    </Modal>
  );
}
