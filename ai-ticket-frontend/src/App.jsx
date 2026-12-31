import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { LogOut, Users, Sun, Moon } from "lucide-react";
import { currentSession, saveSession } from "./lib/client";
import Access from "./pages/Access";
import Desk from "./pages/Desk";
import Details from "./pages/Details";
import People from "./pages/People";

function Appearance() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const next = theme === "dark" ? "light" : "dark";
  const label = "Switch to " + next + " mode";

  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    function followSystem() {
      if (!localStorage.getItem("desk-theme")) {
        setTheme(system.matches ? "dark" : "light");
      }
    }
    system.addEventListener("change", followSystem);
    return () => system.removeEventListener("change", followSystem);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggle() {
    localStorage.setItem("desk-theme", next);
    setTheme(next);
  }
  return (
    <button
      className="appearance"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {theme === "dark" ? <Sun /> : <Moon />}
    </button>
  );
}

function Header({ user, logout }) {
  return (
    <header className="mast">
      <nav aria-label="Main" className="wrap">
        <Link className="brand" to="/">
          <span className="mark" aria-hidden="true" />
          TechSupport AI
        </Link>
        <Appearance />
        {user ? (
          <>
            {user.role === "admin" && (
              <NavLink className="quiet" to="/admin">
                <Users />
                Admin
              </NavLink>
            )}
            {user.email && (
              <span className="identity" title={user.email}>
                <b aria-hidden="true">{user.email[0].toUpperCase()}</b>
                <span>{user.email}</span>
              </span>
            )}
            <button className="quiet" onClick={logout}>
              <LogOut />
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink className="quiet" to="/login">
              Sign in
            </NavLink>
            <NavLink className="quiet" to="/signup">
              Sign up
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}

export default function App() {
  const [user, setUser] = useState(currentSession);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const title = {
      "/login": "Sign in",
      "/signup": "Create account",
      "/admin": "Manage users",
      "/": "Tickets",
    }[pathname];
    document.title = (title || "Ticket details") + " · TechSupport AI";
  }, [pathname]);

  function changeSession(session) {
    saveSession(session);
    setUser(currentSession());
    navigate(session ? "/" : "/login", { replace: true });
  }
  return (
    <>
      <Header user={user} logout={() => changeSession(null)} />
      <main className="wrap">
        <Routes>
          {user ? (
            <>
              <Route path="/" element={<Desk />} />
              <Route path="/tickets/:id" element={<Details />} />
              <Route path="/admin" element={<People />} />
            </>
          ) : (
            <>
              <Route
                path="/login"
                element={<Access key="login" onSuccess={changeSession} />}
              />
              <Route
                path="/signup"
                element={
                  <Access key="signup" signup onSuccess={changeSession} />
                }
              />
            </>
          )}
          <Route
            path="*"
            element={<Navigate replace to={user ? "/" : "/login"} />}
          />
        </Routes>
      </main>
    </>
  );
}
