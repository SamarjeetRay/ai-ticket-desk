import { useEffect, useRef, useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Inbox, LogOut, Plus, Users } from "lucide-react";
import { currentSession, saveSession } from "./lib/client";
import Access from "./pages/Access";
import Desk from "./pages/Desk";
import Details from "./pages/Details";
import People from "./pages/People";
import NewTicket from "./components/NewTicket";

function Header({ user, logout, compose }) {
  return (
    <header className="mast">
      <nav aria-label="Main">
        <Link className="brand" to="/">
          <img className="mark" src="/headset.png" alt="" />
          <span>
            TechSupport<span className="suffix">.ai</span>
          </span>
        </Link>
        {user && (
          <>
            <button className="primary create" onClick={compose}>
              <Plus />
              New ticket
            </button>
            <NavLink className="quiet home" to="/" end>
              <Inbox />
              {user.role === "user" ? "My tickets" : "All tickets"}
            </NavLink>
            {user.role === "admin" && (
              <NavLink className="quiet" to="/admin">
                <Users />
                Admin
              </NavLink>
            )}
            <div className="account">
              {user.email && (
                <span
                  className="identity"
                  title={user.email}
                  aria-label={"Signed in as " + user.email}
                >
                  <b aria-hidden="true">{user.email[0].toUpperCase()}</b>
                  <span>{user.email}</span>
                </span>
              )}
              <button
                className="logout"
                aria-label="Log out"
                title="Log out"
                onClick={logout}
              >
                <LogOut />
              </button>
            </div>
          </>
        )}
      </nav>
    </header>
  );
}

export default function App() {
  const [user, setUser] = useState(currentSession);
  const [revision, setRevision] = useState(0);
  const dialog = useRef(null);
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
    document.title = (title || "Ticket details") + " · TechSupport.ai";
  }, [pathname]);
  function changeSession(session) {
    saveSession(session);
    setUser(currentSession());
    navigate(session ? "/" : "/login", { replace: true });
  }
  function compose() {
    dialog.current.showModal();
  }
  function created() {
    dialog.current.close();
    setRevision((n) => n + 1);
    navigate("/");
    window.scrollTo(0, 0);
  }
  return (
    <div className={user ? "workspace" : "welcome"}>
      <Header
        user={user}
        logout={() => changeSession(null)}
        compose={compose}
      />
      <main>
        <Routes>
          {user ? (
            <>
              <Route
                path="/"
                element={
                  <Desk
                    key={revision}
                    personal={user.role === "user"}
                    compose={compose}
                  />
                }
              />
              <Route path="/tickets/:id" element={<Details />} />
              {user.role === "admin" && (
                <Route path="/admin" element={<People />} />
              )}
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
      {user && <NewTicket dialog={dialog} onCreated={created} />}
    </div>
  );
}
