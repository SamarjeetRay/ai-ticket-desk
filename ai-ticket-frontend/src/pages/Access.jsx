import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import SubmitForm from "../components/SubmitForm";
import { request } from "../lib/client";

export default function Access({ signup, onSuccess }) {
  const [visible, setVisible] = useState(false);
  const title = signup ? "Create account" : "Sign in";
  async function authenticate(fields) {
    const data = await request(signup ? "/auth/signup" : "/auth/login", fields);
    if (!data.token)
      throw new Error("Couldn’t start your session. Please try again.");
    onSuccess(data);
  }
  return (
    <section className={signup ? "access" : "access sign-in"}>
      <h1>{title}</h1>
      <p>Create and track your support tickets.</p>
      <SubmitForm
        label={title}
        onSave={authenticate}
        pending={signup ? "Creating account…" : "Signing in…"}
      >
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="username"
            placeholder="you@example.com"
            required
          />
        </label>
        <div>
          <label htmlFor="password">Password</label>
          <div className="password">
            <input
              id="password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete={signup ? "new-password" : "current-password"}
              placeholder={signup ? "Choose a password" : "Enter your password"}
              required
            />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </div>
      </SubmitForm>
      <p className="alternate">
        {signup ? "Already have an account? " : "New here? "}
        <Link to={signup ? "/login" : "/signup"}>
          {signup ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}
