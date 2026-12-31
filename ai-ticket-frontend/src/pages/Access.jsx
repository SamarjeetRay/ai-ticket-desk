import { Link } from "react-router-dom";
import SubmitForm from "../components/SubmitForm";
import { request } from "../lib/client";

export default function Access({ signup, onSuccess }) {
  const title = signup ? "Create account" : "Sign in";
  async function authenticate(fields) {
    const data = await request(signup ? "/auth/signup" : "/auth/login", fields);
    if (!data.token)
      throw new Error("Couldn’t start your session. Please try again.");
    onSuccess(data);
  }
  return (
    <section className="access">
      <h1>{title}</h1>
      <p>
        {signup
          ? "Get help and track your requests."
          : "View your tickets or request support."}
      </p>
      <SubmitForm
        onSave={authenticate}
        label={title}
        pending={signup ? "Creating account…" : "Signing in…"}
        alternative={
          <Link className="secondary" to={signup ? "/login" : "/signup"}>
            {signup ? "Sign in" : "Create an account"}
          </Link>
        }
      >
        <div className="credentials">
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
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              placeholder={signup ? "Choose a password" : "Enter your password"}
              required
            />
          </label>
        </div>
      </SubmitForm>
    </section>
  );
}
