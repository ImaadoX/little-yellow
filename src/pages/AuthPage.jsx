import { useState } from "react";
import { api } from "../api";

export default function AuthPage({ onLoggedIn }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});

  function switchMode(newMode) {
    setMode(newMode);
    setErrors({});
    setPassword("");
    setConfirm("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};

    if (mode === "register" && name.trim().length < 2) newErrors.name = "Name must be at least 2 characters";
    if (!email.includes("@")) newErrors.email = "Enter a valid email";
    if (password.length < 8) newErrors.password = "Password must be at least 8 characters";
    if (mode === "register" && confirm !== password) newErrors.confirm = "Passwords do not match";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      // The server answers with { token, user }.
      onLoggedIn(await api("/" + mode, "", "POST", { name, email, password }));
    } catch (error) {
      setErrors({ form: error.message });
    }
  }

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="title mb-2">AquaAlert</h1>
      <p className="mb-4 text-gray-600">Report and follow water and infrastructure problems in your area.</p>

      <form onSubmit={handleSubmit} className="card p-4">
        <h2 className="text-xl font-bold mb-3">{mode === "login" ? "Log in" : "Create account"}</h2>

        {mode === "register" && (
          <div>
            <label className="block mb-1">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="border rounded p-2 w-full mb-1" />
            {errors.name && <p className="text-red-600 text-sm mb-2">{errors.name}</p>}
          </div>
        )}

        <label className="block mb-1 mt-2">Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="border rounded p-2 w-full mb-1" />
        {errors.email && <p className="text-red-600 text-sm mb-2">{errors.email}</p>}

        <label className="block mb-1 mt-2">Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="border rounded p-2 w-full mb-1" />
        {errors.password && <p className="text-red-600 text-sm mb-2">{errors.password}</p>}

        {mode === "register" && (
          <div>
            <label className="block mb-1 mt-2">Repeat password</label>
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="border rounded p-2 w-full mb-1" />
            {errors.confirm && <p className="text-red-600 text-sm mb-2">{errors.confirm}</p>}
          </div>
        )}

        {errors.form && <p className="text-red-600 text-sm mt-2">{errors.form}</p>}

        <button type="submit" className="btn btn-primary px-4 py-2 mt-3">
          {mode === "login" ? "Log in" : "Register"}
        </button>

        <p className="mt-3 text-sm">
          {mode === "login" ? "No account yet? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => switchMode(mode === "login" ? "register" : "login")}
            className="underline"
          >
            {mode === "login" ? "Register" : "Log in"}
          </button>
        </p>
      </form>
    </div>
  );
}