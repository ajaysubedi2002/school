import { useState } from "react";

const DEFAULT_EMPTY = { title: "", description: "", file: null };

export default function CourseContentForm({
  initial = DEFAULT_EMPTY,
  onSubmit,
  onCancel,
  loading,
}) {
  const [title, setTitle] = useState(initial.title ?? "");
  const [description, setDescription] = useState(initial.description ?? "");
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = "Title is required";
    } else if (title.length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }

    if (!file && !initial.file) {
      newErrors.file = "Please select a file to upload";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (selectedFile) {
      setFile(selectedFile);
      setErrors((prev) => ({ ...prev, file: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);

    if (file) {
      formData.append("file", file);
    }

    onSubmit(formData);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-6 md:p-8 space-y-6"
      >
        <h2 className="text-2xl font-bold text-center text-gray-800">
          Upload Course Material
        </h2>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Week 1 - Introduction Slides"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm
            focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />

          {errors.title && (
            <p className="text-red-500 text-xs mt-2">{errors.title}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
            <span className="text-gray-400 text-xs ml-1">(Optional)</span>
          </label>

          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide a brief description..."
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm resize-none
            focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />

          {errors.description && (
            <p className="text-red-500 text-xs mt-2">{errors.description}</p>
          )}
        </div>

        {/* Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            File Material
          </label>

          <div className="relative flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-8 hover:border-indigo-500 transition">
            <input
              type="file"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />

            <svg
              className="h-14 w-14 text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 48 48"
            >
              <path
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28"
              />
            </svg>

            <p className="text-sm text-gray-600 text-center">
              <span className="font-semibold text-indigo-600">
                Click to upload
              </span>{" "}
              or drag & drop
            </p>

            <p className="text-xs text-gray-500 mt-2">
              PDF, DOCX, ZIP, PPT, Images...
            </p>
          </div>

          {(file || initial.file) && (
            <div className="mt-4 rounded-lg border bg-gray-50 p-3 flex items-center justify-between">
              <span className="truncate text-sm">
                {file
                  ? file.name
                  : typeof initial.file === "string"
                  ? initial.file.split("/").pop()
                  : "Existing file"}
              </span>

              {file && (
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="text-red-500 text-sm hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          )}

          {errors.file && (
            <p className="text-red-500 text-xs mt-2">{errors.file}</p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-6 py-3 rounded-lg border border-gray-300 hover:bg-gray-100 transition"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {loading ? "Uploading..." : "Upload Material"}
          </button>
        </div>
      </form>
    </div>
  );
}