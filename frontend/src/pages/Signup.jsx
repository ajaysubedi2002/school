import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const BASE = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export default function Signup() {
  const navigate = useNavigate();

  const [firstName, setFirstName]             = useState("");
  const [lastName, setLastName]               = useState("");
  const [email, setEmail]                     = useState("");
  const [phone, setPhone]                     = useState("");
  const [classInput, setClassInput]           = useState("");  // just the class/dept name
  const [semester, setSemester]               = useState("");
  const [password, setPassword]               = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [departments, setDepartments]         = useState([]);  // fetched from backend
  const [deptLoading, setDeptLoading]         = useState(true);
  const [deptError, setDeptError]             = useState("");

  const [errors, setErrors]                   = useState({});
  const [serverError, setServerError]         = useState("");
  const [loading, setLoading]                 = useState(false);

  const domainRegex = /^[a-zA-Z0-9._%+-]+@bright\.angels\.com$/i;

  // ── Fetch available departments from backend on mount ──────────────────────
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await fetch(`${BASE}/api/departments/`);
        if (!res.ok) throw new Error("Failed to load departments");
        const data = await res.json();
        setDepartments(data);
      } catch {
        setDeptError("Could not load departments. Please refresh.");
      } finally {
        setDeptLoading(false);
      }
    };
    fetchDepartments();
  }, []);

  // ── Validation ─────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!firstName.trim())               e.firstName = "First name is required";
    else if (firstName.trim().length < 3) e.firstName = "At least 3 characters";

    if (!lastName.trim())                e.lastName = "Last name is required";
    else if (lastName.trim().length < 3) e.lastName = "At least 3 characters";

    if (!email.trim())                   e.email = "Email is required";
    else if (!domainRegex.test(email.trim())) e.email = "Must end with @bright.angels.com";

    if (!classInput)  e.classInput = "Please select your class";
    if (!semester)    e.semester   = "Please select a semester";

    if (!password)                       e.password = "Password is required";
    else if (password.length < 8)        e.password = "At least 8 characters";

    if (!confirmPassword)                e.confirmPassword = "Please confirm your password";
    else if (password !== confirmPassword) e.confirmPassword = "Passwords do not match";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    const payload = {
      username:     email.trim().toLowerCase().split("@")[0],
      email:        email.trim().toLowerCase(),
      password,
      first_name:   firstName.trim(),
      last_name:    lastName.trim(),
      phone_number: phone.trim(),
      class_input:  classInput,   // backend resolves dept + faculty from this
      semester:     Number(semester),
    };
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/register-student/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        const firstError =
          data?.detail ??
          Object.values(data).flat().join(" ") ??
          "Registration failed";
        setServerError(firstError);
        return;
      }

      navigate("/login");
    } catch {
      setServerError("Network error — make sure the server is running.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "px-3.5 py-2.5 text-sm text-slate-900 rounded-lg bg-white border border-slate-300 w-full transition placeholder-slate-400 " +
    "focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 " +
    "dark:text-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:focus:border-indigo-500";

  const selectCls =
    "px-3.5 py-2.5 text-sm text-slate-900 rounded-lg bg-white border border-slate-300 w-full " +
    "focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 " +
    "dark:text-slate-50 dark:bg-slate-900 dark:border-slate-700";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 py-12 transition-colors duration-200">
      <div className="w-full max-w-xl mx-auto">

        {/* Brand */}
        <div className="flex items-center justify-center gap-3 mb-6 select-none">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-base font-bold shadow-sm">
            S
          </div>
          <span className="font-semibold text-xl text-gray-900 dark:text-white tracking-tight">
            Student Portal
          </span>
        </div>

        {/* Card */}
        <div className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-md md:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mb-1.5">
              Student Registration
            </h1>
            <p className="text-slate-500 text-sm dark:text-slate-400">
              Create your account to access your courses, semesters, and academic dashboard.
            </p>
          </div>

          {serverError && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
              {serverError}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>

            {/* Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  First name
                </label>
                <input
                  type="text" id="firstName" value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={inputCls} placeholder="John"
                />
                {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
              </div>
              <div>
                <label htmlFor="lastName" className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Last name
                </label>
                <input
                  type="text" id="lastName" value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={inputCls} placeholder="Doe"
                />
                {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="email" className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  School email
                </label>
                <input
                  type="email" id="email" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls} placeholder="name@bright.angels.com"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
              <div>
                <label htmlFor="phone" className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Phone <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  type="tel" id="phone" value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputCls} placeholder="+977 98X-XXX-XXXX"
                />
              </div>
            </div>

            {/* Class & Semester — user picks class, backend handles the rest */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="classInput" className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Class
                </label>
                <select
                  id="classInput"
                  value={classInput}
                  onChange={(e) => setClassInput(e.target.value)}
                  disabled={deptLoading}
                  className={selectCls}
                >
                  {deptLoading ? (
                    <option value="">Loading classes…</option>
                  ) : deptError ? (
                    <option value="">Unavailable</option>
                  ) : (
                    <>
                      <option value="">Select your class</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.name}>
                          {dept.name}
                        </option>
                      ))}
                    </>
                  )}
                </select>
                {deptError  && <p className="text-red-500 text-xs mt-1">{deptError}</p>}
                {errors.classInput && <p className="text-red-500 text-xs mt-1">{errors.classInput}</p>}
              </div>
              <div>
                <label htmlFor="semester" className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Semester
                </label>
                <select
                  id="semester" value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className={selectCls}
                >
                  <option value="">Select semester</option>
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                  <option value="3">Semester 3</option>
                </select>
                {errors.semester && <p className="text-red-500 text-xs mt-1">{errors.semester}</p>}
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Password
                </label>
                <input
                  type="password" id="password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputCls}
                />
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>
              <div>
                <label htmlFor="confirmPassword" className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Confirm Password
                </label>
                <input
                  type="password" id="confirmPassword" value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputCls}
                />
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="w-1/2 px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || deptLoading}
                className="w-1/2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded-lg text-sm transition shadow-sm"
              >
                {loading ? "Registering..." : "Sign Up"}
              </button>
            </div>

            <p className="text-slate-500 text-sm text-center pt-1 dark:text-slate-400">
              Already have an account?{" "}
              <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-medium dark:text-indigo-400 hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}