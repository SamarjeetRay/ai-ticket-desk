import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../lib/api.js";

export default function SignupPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok && data.token) {
        localStorage.setItem("token", data.token);
        if (data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
        }
        navigate("/");
      } else {
        alert(data.error || data.message || "Signup failed");
      }
    } catch (err) {
      alert("Something went wrong");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6 py-10">
      <div className="surface-card w-full max-w-[400px] p-8">
        <div className="mb-7">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary mb-2">
            Support Workspace
          </p>
          <h1 className="text-2xl font-bold text-base-content">
            Create account
          </h1>
          <p className="text-sm text-neutral-content/75 mt-1">
            Start submitting and routing support tickets.
          </p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-semibold text-neutral-content/90 mb-1.5"
            >
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              name="email"
              placeholder="you@company.com"
              className="field-input"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-xs font-semibold text-neutral-content/90 mb-1.5"
            >
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              name="password"
              placeholder="Choose a strong password"
              className="field-input"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-pine w-full mt-2"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-neutral-content/75 mt-6 pt-5 border-t border-base-300">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
