import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const token = localStorage.getItem("token");
  let user = null;
  try {
    const rawUser = localStorage.getItem("user");
    if (rawUser) {
      user = JSON.parse(rawUser);
    }
  } catch {
    user = null;
  }
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-base-100/95 backdrop-blur border-b border-base-300">
      <div className="max-w-5xl mx-auto h-full px-6 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="w-7 h-7 rounded-md bg-base-content text-base-200 text-xs font-bold flex items-center justify-center tracking-tight">
            AI
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-base-content">
            AI Ticket Desk
          </span>
        </Link>

        <nav className="flex items-center gap-2.5">
          {!token ? (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-neutral-content/80 hover:text-base-content px-3 py-1.5 rounded-md transition-colors"
              >
                Sign in
              </Link>
              <Link to="/signup" className="btn-pine !py-1.5 !px-3.5 !text-sm">
                Create account
              </Link>
            </>
          ) : (
            <>
              <span className="hidden sm:inline text-xs font-mono text-neutral-content/80 bg-base-200 px-2.5 py-1 rounded-md border border-base-300">
                {user?.email}
              </span>
              {user?.role === "admin" ? (
                <Link to="/admin" className="btn-quiet !py-1.5 !px-3 !text-xs">
                  Admin
                </Link>
              ) : null}
              <button
                onClick={logout}
                className="btn-quiet !py-1.5 !px-3 !text-xs hover:!text-error hover:!border-error/40"
              >
                Log out
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
