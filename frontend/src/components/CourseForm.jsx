import { useState, useEffect } from "react";
import { EMPTY_FORM } from "../constants/courseConstants";
import { authFetch } from "../api/apiClient";

export default function CourseForm({ initial = EMPTY_FORM, onSubmit, onCancel, loading }) {
  const [courseCode, setCourseCode] = useState(initial.course_code ?? "");
  const [title, setTitle] = useState(initial.title ?? "");
  const [description, setDescription] = useState(initial.description ?? "");
  const [department, setDepartment] = useState(initial.department ?? "");
  const [semester, setSemester] = useState(initial.semester ?? "");
  const [creditHours, setCreditHours] = useState(initial.credit_hours ?? 3);

  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [errors, setErrors] = useState({});


  // Fetch departments for the dropdown
  useEffect(() => {
    let cancelled = false;

    async function loadDepartments() {
      try {
        const res = await authFetch("/api/departments/");
        if (!res.ok) throw new Error("Failed to load departments");
        const data = await res.json();
        if (!cancelled) setDepartments(data);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setDepartmentsLoading(false);
      }
    }

    loadDepartments();
    return () => {
      cancelled = true;
    };
  }, []);

  const validate = () => {
    const newErrors = {};

    if (!courseCode.trim()) {
      newErrors.course_code = "Course code is required";
    }

    if (!title.trim()) {
      newErrors.title = "Title is required";
    } else if (title.length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }

    if (!description.trim()) {
      newErrors.description = "Description is required";
    }

    if (!department) {
      newErrors.department = "Please select a department";
    }

    if (!semester) {
      newErrors.semester = "Please select a semester";
    }

    if (!creditHours || Number(creditHours) <= 0) {
      newErrors.credit_hours = "Credit hours must be a positive number";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Course has no file field — send plain JSON, not FormData,
    // unless you add a file/attachment field to the model + serializer.
    const payload = {
      course_code: courseCode.trim(),
      title,
      description,
      department: Number(department),
      semester: Number(semester),
      credit_hours: Number(creditHours),
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* Course Code */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">Course Code</label>
        <input
          required
          value={courseCode}
          onChange={(e) => setCourseCode(e.target.value)}
          placeholder="CS101"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
            focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        {errors.course_code && <p className="text-red-500 text-xs mt-1">{errors.course_code}</p>}
      </div>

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

      {/* Department */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Department
        </label>

        <select
          required
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          disabled={departmentsLoading}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white
            focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400
            transition-colors disabled:opacity-50"
        >
          <option value="">
            {departmentsLoading ? "Loading departments…" : "Select Department"}
          </option>
          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name}
            </option>
          ))}
        </select>

        <p className="mt-1 text-xs text-gray-500">
          Choose the department this course belongs to.
        </p>
        {errors.department && <p className="text-red-500 text-xs mt-1">{errors.department}</p>}
      </div>

      

      {/* Semester */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Semester
        </label>


        

        <select
          required
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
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
          Select the semester for this course.
        </p>
        {errors.semester && <p className="text-red-500 text-xs mt-1">{errors.semester}</p>}
      </div>

      {/* Credit Hours */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">Credit Hours</label>
        <input
          type="number"
          min={1}
          required
          value={creditHours}
          onChange={(e) => setCreditHours(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
            focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        {errors.credit_hours && <p className="text-red-500 text-xs mt-1">{errors.credit_hours}</p>}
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