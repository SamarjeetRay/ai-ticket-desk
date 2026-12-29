import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api.js";

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({ role: "", skills: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchUsers = useCallback(async () => {
    try {
      setError("");
      const res = await fetch(`${API_BASE_URL}/auth/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(Array.isArray(data) ? data : []);
      } else {
        setError(data.error || data.message || "Failed to fetch users");
        console.error(data.error || data.message);
      }
    } catch (err) {
      setError("Error fetching users");
      console.error("Error fetching users", err);
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleEditClick = (user) => {
    setEditingUser(user.email);
    setFormData({
      role: user.role || "user",
      skills: user.skills?.join(", ") || "",
    });
  };

  const handleUpdate = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/update-user`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: editingUser,
          role: formData.role,
          skills: (formData.skills || "")
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || data.message || "Failed to update user");
        return;
      }

      setEditingUser(null);
      setFormData({ role: "", skills: "" });
      fetchUsers();
    } catch (err) {
      alert("Update failed");
      console.error("Update failed", err);
    }
  };

  const filteredUsers = users.filter((user) =>
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="max-w-4xl mx-auto px-6 py-10">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary mb-1">
          Administration
        </p>
        <h1 className="text-2xl font-bold text-base-content">Manage users</h1>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-950/50 border border-red-900/80 text-sm text-red-300">
          {error}
        </div>
      )}

      <input
        type="text"
        className="field-input mb-6"
        placeholder="Search by email..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      <div className="space-y-3">
        {filteredUsers.map((user) => (
          <div key={user._id} className="surface-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="font-mono text-sm font-medium text-base-content">
                  {user.email}
                </p>
                <p className="text-xs text-neutral-content/65">
                  Skills:{" "}
                  <span className="text-neutral-content">
                    {user.skills && user.skills.length > 0
                      ? user.skills.join(", ")
                      : "None"}
                  </span>
                </p>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-base-200 border border-base-300 text-neutral-content">
                {user.role}
              </span>
            </div>

            {editingUser === user.email ? (
              <div className="mt-4 pt-4 border-t border-base-300 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-content/90 mb-1">
                    Role
                  </label>
                  <select
                    className="field-input"
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                  >
                    <option value="user">User</option>
                    <option value="moderator">Moderator</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-content/90 mb-1">
                    Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="React, Node.js, MongoDB"
                    className="field-input"
                    value={formData.skills}
                    onChange={(e) =>
                      setFormData({ ...formData, skills: e.target.value })
                    }
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    className="btn-pine !py-1.5 !px-3.5 !text-sm"
                    onClick={handleUpdate}
                  >
                    Save changes
                  </button>
                  <button
                    className="btn-quiet"
                    onClick={() => setEditingUser(null)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                className="btn-quiet mt-3 !py-1.5 !px-3 !text-xs"
                onClick={() => handleEditClick(user)}
              >
                Edit user
              </button>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
