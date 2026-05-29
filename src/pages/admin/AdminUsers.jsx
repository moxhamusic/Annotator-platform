import { useState } from "react";
import { useApp } from "../../context/AppContext";

export default function AdminUsers() {
  const { users, tasks, addUser, toggleUserStatus } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "annotator" });
  const [search, setSearch] = useState("");

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const getUserTaskCount = (userId) =>
    tasks.filter((t) => t.assignedTo === userId).length;

  const handleAdd = () => {
    if (!form.name.trim() || !form.email.trim()) return;
    const initials = form.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
    addUser({ ...form, avatar: initials, status: "active" });
    setForm({ name: "", email: "", role: "annotator" });
    setShowAddModal(false);
  };

  return (
    <div className="users-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Users</h2>
          <p className="page-sub">{users.filter((u) => u.status === "active").length} active members</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAddModal(true)}>
          + Add User
        </button>
      </div>

      <div className="search-bar">
        <svg width="16" height="16" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" strokeLinecap="round"/>
        </svg>
        <input
          type="text" placeholder="Search users..." value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="users-table-wrap">
        <table className="users-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Tasks</th>
              <th>Accuracy</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="user-cell">
                    <div className={`avatar-md avatar-${u.id}`}>{u.avatar}</div>
                    <div>
                      <div className="cell-name">{u.name}</div>
                      <div className="cell-email">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`role-chip role-${u.role}`}>{u.role}</span>
                </td>
                <td>
                  <span className="cell-num">{getUserTaskCount(u.id)}</span>
                </td>
                <td>
                  {u.role === "annotator" ? (
                    <div className="acc-cell">
                      <span className="acc-num">{u.accuracy}%</span>
                      <div className="acc-bar">
                        <div className="acc-fill" style={{ width: `${u.accuracy}%` }} />
                      </div>
                    </div>
                  ) : <span className="na-text">—</span>}
                </td>
                <td>
                  <span className={`status-chip status-${u.status}`}>
                    <span className="status-dot" /> {u.status}
                  </span>
                </td>
                <td>
                  <button
                    className={`toggle-btn ${u.status === "active" ? "deactivate" : "activate"}`}
                    onClick={() => toggleUserStatus(u.id)}
                  >
                    {u.status === "active" ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New User</h3>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text" placeholder="e.g. Jane Doe"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email" placeholder="e.g. jane@label.io"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="annotator">Annotator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleAdd}>Add User</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .users-page { padding: 32px; max-width: 1100px; }
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
        .page-title { font-family: 'Space Grotesk', sans-serif; font-size: 26px; font-weight: 700; color: #fff; margin: 0 0 4px; }
        .page-sub { font-size: 13px; color: rgba(255,255,255,0.35); margin: 0; }
        .btn-primary {
          padding: 10px 20px; border-radius: 10px; border: none;
          background: #00E5A0; color: #0a0f1e; font-weight: 700; font-size: 13px;
          cursor: pointer; transition: all 0.2s ease;
        }
        .btn-primary:hover { background: #00ffb3; transform: translateY(-1px); }
        .search-bar {
          display: flex; align-items: center; gap: 10px;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px; padding: 10px 16px; margin-bottom: 20px; width: 320px;
        }
        .search-bar input {
          background: none; border: none; outline: none;
          color: #fff; font-size: 14px; flex: 1;
          font-family: 'DM Sans', sans-serif;
        }
        .search-bar input::placeholder { color: rgba(255,255,255,0.25); }
        .users-table-wrap {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px; overflow: hidden;
        }
        .users-table { width: 100%; border-collapse: collapse; }
        .users-table thead tr {
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }
        .users-table th {
          padding: 14px 20px; text-align: left;
          font-size: 11px; font-weight: 700; letter-spacing: 1.5px;
          text-transform: uppercase; color: rgba(255,255,255,0.25);
        }
        .users-table tbody tr {
          border-bottom: 1px solid rgba(255,255,255,0.04); transition: background 0.15s;
        }
        .users-table tbody tr:last-child { border-bottom: none; }
        .users-table tbody tr:hover { background: rgba(255,255,255,0.03); }
        .users-table td { padding: 16px 20px; }
        .user-cell { display: flex; align-items: center; gap: 12px; }
        .avatar-md {
          width: 38px; height: 38px; border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 12px; flex-shrink: 0;
        }
        .avatar-1 { background: #00E5A0; color: #0a0f1e; }
        .avatar-2 { background: #7B61FF; color: #fff; }
        .avatar-3 { background: #FFB84D; color: #0a0f1e; }
        .avatar-4 { background: #FF6B6B; color: #fff; }
        .avatar-5 { background: #4DA6FF; color: #fff; }
        .cell-name { font-size: 14px; font-weight: 600; color: #fff; }
        .cell-email { font-size: 12px; color: rgba(255,255,255,0.35); }
        .cell-num { font-size: 14px; font-weight: 600; color: rgba(255,255,255,0.7); }
        .role-chip {
          font-size: 11px; font-weight: 700; letter-spacing: 0.8px;
          text-transform: uppercase; padding: 4px 10px; border-radius: 8px;
        }
        .role-chip.role-annotator { background: rgba(123,97,255,0.15); color: #a78bfa; }
        .role-chip.role-admin { background: rgba(0,229,160,0.15); color: #00E5A0; }
        .acc-cell { display: flex; align-items: center; gap: 10px; }
        .acc-num { font-size: 13px; font-weight: 700; color: #00E5A0; width: 42px; }
        .acc-bar { flex: 1; height: 4px; background: rgba(255,255,255,0.07); border-radius: 2px; min-width: 60px; }
        .acc-fill { height: 100%; background: linear-gradient(90deg, #7B61FF, #00E5A0); border-radius: 2px; }
        .na-text { color: rgba(255,255,255,0.2); font-size: 14px; }
        .status-chip {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 8px;
        }
        .status-dot { width: 6px; height: 6px; border-radius: 50%; }
        .status-chip.status-active { background: rgba(0,229,160,0.1); color: #00E5A0; }
        .status-chip.status-active .status-dot { background: #00E5A0; }
        .status-chip.status-inactive { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.35); }
        .status-chip.status-inactive .status-dot { background: rgba(255,255,255,0.2); }
        .toggle-btn {
          padding: 6px 14px; border-radius: 8px; border: none;
          font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.18s;
        }
        .toggle-btn.deactivate { background: rgba(255,107,107,0.12); color: #ff6b6b; }
        .toggle-btn.deactivate:hover { background: rgba(255,107,107,0.22); }
        .toggle-btn.activate { background: rgba(0,229,160,0.12); color: #00E5A0; }
        .toggle-btn.activate:hover { background: rgba(0,229,160,0.22); }
        .modal-backdrop {
          position: fixed; inset: 0; background: rgba(0,0,0,0.7);
          display: flex; align-items: center; justify-content: center;
          z-index: 1000; backdrop-filter: blur(4px);
        }
        .modal {
          background: #141928; border: 1px solid rgba(255,255,255,0.1);
          border-radius: 20px; width: 420px; padding: 28px;
          box-shadow: 0 40px 80px rgba(0,0,0,0.6);
        }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .modal-header h3 {
          font-family: 'Space Grotesk', sans-serif; font-size: 18px;
          font-weight: 700; color: #fff; margin: 0;
        }
        .close-btn {
          background: rgba(255,255,255,0.07); border: none; color: rgba(255,255,255,0.5);
          width: 30px; height: 30px; border-radius: 8px; cursor: pointer;
          font-size: 14px; display: flex; align-items: center; justify-content: center;
        }
        .close-btn:hover { background: rgba(255,255,255,0.12); }
        .modal-body { display: flex; flex-direction: column; gap: 16px; margin-bottom: 24px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.4); letter-spacing: 0.5px; }
        .form-group input, .form-group select {
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px; padding: 10px 14px; color: #fff; font-size: 14px;
          font-family: 'DM Sans', sans-serif; outline: none; transition: border 0.18s;
        }
        .form-group input:focus, .form-group select:focus { border-color: #00E5A0; }
        .form-group select option { background: #141928; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 10px; }
        .btn-ghost {
          padding: 10px 20px; border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.12); background: transparent;
          color: rgba(255,255,255,0.5); font-size: 13px; font-weight: 600; cursor: pointer;
          transition: all 0.18s;
        }
        .btn-ghost:hover { border-color: rgba(255,255,255,0.25); color: rgba(255,255,255,0.8); }
      `}</style>
    </div>
  );
}
