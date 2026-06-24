 const BASE = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";


export async function loginApi({ email, password }) {
  const res = await fetch(`${BASE}/api/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Always send 'email' here because that is your USERNAME_FIELD
    body: JSON.stringify({ email, password }), 
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail ?? "Login failed");
  return data;
}

export async function registerStudentApi(formData) {
  const payload = {
    username:      formData.get("email").split("@")[0], // derive username from email
    email:         formData.get("email"),
    password:      formData.get("password"),
    first_name:    formData.get("firstName"),
    last_name:     formData.get("lastName"),
    phone_number:  formData.get("phone"),
    roll_number:   `ROLL-${Date.now()}`,                // auto-generated
    semester:      Number(formData.get("semester")),

  };

  const res = await fetch(`${BASE}/api/register/student/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  return data;
}

export async function logoutApi({ access, refresh }) {
  await fetch(`${BASE}/api/logout/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${access}`,
    },
    body: JSON.stringify({ refresh }),
  });
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}