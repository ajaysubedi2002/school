import { useState } from "react";
import { EMPTY_FORM } from "../constants/courseConstants";

export default function CourseForm({ initial = EMPTY_FORM, onSubmit, onCancel, loading }) {
  const [title, setTitle] = useState(initial.title ?? "");
  const [description, setDescription] = useState(initial.description ?? "");
  const [file, setFile] = useState(null); // actual File object
  const [semester, setSemester] = useState(null); // actual File object
  const [faculty, setFaculty] = useState(null); // actual File object

  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = "Title is required";
    } else if (title.length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }

    if (!description.trim()) {
      newErrors.description = "Description is required";
    }

    if (!semester) {
      newErrors.semester = "Please select a semester";
    }

    if (!faculty) {
      newErrors.faculty = "Please select a faculty";
    }

    if (!file && !initial.file) {
      newErrors.file = "Please upload a file";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const formData = new FormData();

    formData.append("title", title);
    formData.append("description", description);
    formData.append("faculty", faculty);
    formData.append("semester", semester);

    if (file) {
      formData.append("file", file);
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* Title */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">Title</label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Introduction to Python"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
            focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Brief overview of this content…"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
            focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
        />
        {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Semester
        </label>

        <select
          required
          value={semester}
          onChange={(e) => setSemester(Number(e.target.value))}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white
      focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400
      transition-colors"
        >
          <option value="">Select Semester</option>
          <option value={1}>First Semester</option>
          <option value={2}>Second Semester</option>
          <option value={3}>Third Semester</option>
          <option value={4}>Fourth Semester</option>
          <option value={5}>Fifth Semester</option>
          <option value={6}>Sixth Semester</option>
          <option value={7}>Seventh Semester</option>
          <option value={8}>Eighth Semester</option>
        </select>

        <p className="mt-1 text-xs text-gray-500">
          Select the semester for this course content.
        </p>
        {errors.semester && <p className="text-red-500 text-xs mt-1">{errors.semester}</p>}

      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Faculty
        </label>

        <select
          required
          value={faculty}
          onChange={(e) => setFaculty(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white
      focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400
      transition-colors"
        >
          <option value="">Select Faculty</option>
          <option value="CS">Computer Science</option>
          <option value="EE">Electrical Engineering</option>
          <option value="ME">Mechanical Engineering</option>
          <option value="BA">Business Administration</option>
        </select>

        <p className="mt-1 text-xs text-gray-500">
          Choose the faculty this course material belongs to.
        </p>
        {errors.faculty && <p className="text-red-500 text-xs mt-1">{errors.faculty}</p>}
      </div>


      {/* File upload */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">
          File {initial.file && <span className="text-gray-400">(leave empty to keep existing)</span>}
        </label>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0] ?? null)}
          className="w-full text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-2
            file:mr-3 file:py-1 file:px-3 file:rounded file:border-0
            file:text-xs file:font-medium file:bg-indigo-50 file:text-indigo-700
            hover:file:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        {/* Show existing file name when editing */}
        {initial.file && !file && (
          <p className="text-xs text-gray-400 mt-1 truncate">
            Current: {initial.file}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2 text-sm font-medium bg-indigo-600 text-white
            rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          {loading ? "Saving…" : "Save"}
        </button>
      </div>


    </form>
  );
}