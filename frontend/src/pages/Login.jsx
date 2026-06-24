import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const BASE = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.detail ?? "Invalid email or password");
        return;
      }

      // Save tokens
      localStorage.setItem("access",  data.access);
      localStorage.setItem("refresh", data.refresh);

      navigate("/dashboard"); // change to your home route
    } catch {
      setError("Network error — make sure the server is running.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "px-3.5 py-2.5 text-sm text-slate-900 rounded-lg bg-white border border-slate-300 w-full transition placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:text-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:focus:border-indigo-500";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 transition-colors duration-200">
      <div className="max-w-5xl w-full py-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">

          {/* Form Card */}
          <div className="w-full max-w-md mx-auto bg-white dark:bg-slate-800 border border-slate-200 rounded-2xl p-6 shadow-md md:p-8 dark:border-slate-700">
            <div className="mb-8">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-lg font-bold mb-5 shadow-sm">
                C
              </div>
              <h1 className="text-slate-900 text-3xl font-bold mb-2 tracking-tight dark:text-slate-50">
                Welcome back
              </h1>
              <p className="text-slate-500 text-sm dark:text-slate-400">
                Sign in to your account to access your school dashboard.
              </p>
            </div>

            {/* Server Error Banner */}
            {error && (
              <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
                {error}
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
              <div>
                <label htmlFor="email" className="mb-1.5 text-slate-700 font-medium text-sm inline-block dark:text-slate-200">
                  Email address
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 text-slate-700 font-medium text-sm inline-block dark:text-slate-200">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputCls}
                />
              </div>

              {/* Remember me & Forgot */}
              <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                <label className="flex items-center group cursor-pointer select-none">
                  <input id="remember" name="remember" type="checkbox" className="sr-only" />
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 group-has-[input:checked]:bg-indigo-600 group-has-[input:checked]:border-indigo-600 transition">
                    <svg className="size-2.5 text-white opacity-0 group-has-[input:checked]:opacity-100 transition" viewBox="0 0 12 10" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M1 5l3 3 7-7" />
                    </svg>
                  </span>
                  <span className="ml-2 text-sm text-slate-600 dark:text-slate-400">Remember me</span>
                </label>
                <a href="#" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                  Forgot password?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-2.5 px-4 text-sm rounded-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 shadow-sm transition-all cursor-pointer"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>

              <div className="text-slate-500 text-sm text-center pt-2 dark:text-slate-400">
                Don't have an account?{" "}
                <Link to="/signup" className="text-indigo-600 hover:text-indigo-700 font-medium dark:text-indigo-400 hover:underline ml-0.5">
                  Sign up
                </Link>
              </div>
            </form>
          </div>

          {/* Illustration */}
          <div className="hidden lg:block w-full max-w-md mx-auto opacity-90 dark:opacity-80">
            <img
              src="https://readymadeui.com/images/integration-illus.webp"
              className="w-full h-auto object-contain select-none pointer-events-none"
              alt="Dashboard illustration"
            />
          </div>

        </div>
      </div>
    </main>
  );
}