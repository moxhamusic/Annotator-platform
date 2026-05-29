import { useApp } from "../context/AppContext";

const adminNavItems = [
  { id: "dashboard", label: "Dashboard", icon: "⬡" },
  { id: "users", label: "Users", icon: "◎" },
  { id: "datasets", label: "Datasets", icon: "⬢" },
  { id: "review", label: "Review Queue", icon: "◈" },
];

const annotatorNavItems = [
  { id: "my-tasks", label: "My Tasks", icon: "⬡" },
  { id: "annotate", label: "Annotate", icon: "◈" },
];

export default function Sidebar({ activePage, onNavigate }) {
  const { currentUser, logout } = useApp();
  const navItems = currentUser?.role === "admin" ? adminNavItems : annotatorNavItems;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
            <rect width="36" height="36" rx="10" fill="#00E5A0" />
            <path d="M8 18 L16 10 L28 26" stroke="#0a0f1e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="28" cy="18" r="3" fill="#0a0f1e" />
          </svg>
        </div>
        <span className="logo-text">LabelWave</span>
      </div>

      <div className="sidebar-section-label">
        {currentUser?.role === "admin" ? "Admin Panel" : "Workspace"}
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activePage === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {activePage === item.id && <div className="nav-active-bar" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-pill">
          <div className={`avatar-sm avatar-${currentUser?.id}`}>
            {currentUser?.avatar}
          </div>
          <div className="user-meta">
            <span className="user-name-sm">{currentUser?.name}</span>
            <span className={`role-dot role-${currentUser?.role}`}>{currentUser?.role}</span>
          </div>
        </div>
        <button className="logout-btn" onClick={logout} title="Logout">
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <style>{`
        .sidebar {
          width: 220px; height: 100vh; position: fixed; left: 0; top: 0;
          background: #0d1326;
          border-right: 1px solid rgba(255,255,255,0.06);
          display: flex; flex-direction: column;
          padding: 20px 0; z-index: 100;
        }
        .sidebar-logo {
          display: flex; align-items: center; gap: 10px;
          padding: 0 20px 20px; border-bottom: 1px solid rgba(255,255,255,0.05);
          margin-bottom: 8px;
        }
        .logo-text {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 17px; font-weight: 700; color: #fff; letter-spacing: -0.3px;
        }
        .sidebar-section-label {
          font-size: 10px; font-weight: 700; letter-spacing: 2px;
          text-transform: uppercase; color: rgba(255,255,255,0.2);
          padding: 12px 20px 8px;
        }
        .sidebar-nav { flex: 1; display: flex; flex-direction: column; gap: 2px; padding: 0 10px; }
        .nav-item {
          display: flex; align-items: center; gap: 12px;
          padding: 11px 12px; border-radius: 10px;
          border: none; background: transparent; cursor: pointer;
          color: rgba(255,255,255,0.4); font-size: 14px;
          font-family: 'DM Sans', sans-serif; font-weight: 500;
          transition: all 0.18s ease; text-align: left; position: relative;
          width: 100%;
        }
        .nav-item:hover { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.8); }
        .nav-item.active { background: rgba(0,229,160,0.1); color: #00E5A0; }
        .nav-icon { font-size: 16px; flex-shrink: 0; }
        .nav-label { flex: 1; }
        .nav-active-bar {
          position: absolute; right: 0; top: 50%; transform: translateY(-50%);
          width: 3px; height: 60%; background: #00E5A0; border-radius: 2px;
        }
        .sidebar-footer {
          padding: 16px 14px 0;
          border-top: 1px solid rgba(255,255,255,0.05);
          display: flex; align-items: center; gap: 8px;
        }
        .user-pill { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; }
        .avatar-sm {
          width: 32px; height: 32px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 11px; color: #0a0f1e; flex-shrink: 0;
        }
        .avatar-1 { background: #00E5A0; }
        .avatar-2 { background: #7B61FF; color: #fff; }
        .avatar-3 { background: #FFB84D; }
        .avatar-4 { background: #FF6B6B; color: #fff; }
        .avatar-5 { background: #4DA6FF; color: #fff; }
        .user-meta { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
        .user-name-sm {
          font-size: 12px; font-weight: 600; color: #fff;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .role-dot {
          font-size: 10px; font-weight: 600; letter-spacing: 0.5px; text-transform: capitalize;
        }
        .role-admin { color: #00E5A0; }
        .role-annotator { color: #a78bfa; }
        .logout-btn {
          padding: 7px; border-radius: 8px; border: none;
          background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.35);
          cursor: pointer; transition: all 0.18s ease; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .logout-btn:hover { background: rgba(255,80,80,0.15); color: #ff6b6b; }
      `}</style>
    </aside>
  );
}
