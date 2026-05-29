import { useState } from "react";
import { useApp } from "../context/AppContext";
import { USERS } from "../data/mockData";

export default function LoginPage() {
  const { login } = useApp();
  const [selected, setSelected] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  const handleLogin = () => {
    if (selected !== null) login(selected);
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="bg-orb orb-1" />
        <div className="bg-orb orb-2" />
        <div className="bg-orb orb-3" />
        <div className="waveform-deco">
          {Array.from({ length: 40 }).map((_, i) => (
            <div key={i} className="wave-bar" style={{ "--i": i }} />
          ))}
        </div>
      </div>

      <div className="login-card">
        <div className="login-header">
          <div className="logo-mark">
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
              <rect width="36" height="36" rx="10" fill="#00E5A0" />
              <path d="M8 18 L16 10 L28 26" stroke="#0a0f1e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="28" cy="18" r="3" fill="#0a0f1e" />
            </svg>
          </div>
          <h1>LabelWave</h1>
          <p>Audio & Video Annotation Platform</p>
        </div>

        <div className="login-section-label">Select your account to continue</div>

        <div className="user-list">
          {USERS.map((user) => (
            <button
              key={user.id}
              className={`user-card ${selected === user.id ? "selected" : ""}`}
              onClick={() => setSelected(user.id)}
              onMouseEnter={() => setHoveredId(user.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <div className={`user-avatar avatar-${user.id}`}>{user.avatar}</div>
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-email">{user.email}</span>
              </div>
              <span className={`role-badge role-${user.role}`}>{user.role}</span>
            </button>
          ))}
        </div>

        <button
          className={`login-btn ${selected !== null ? "active" : ""}`}
          onClick={handleLogin}
          disabled={selected === null}
        >
          Continue →
        </button>
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0a0f1e;
          font-family: 'DM Sans', sans-serif;
          position: relative;
          overflow: hidden;
        }
        .login-bg { position: absolute; inset: 0; pointer-events: none; }
        .bg-orb { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.15; }
        .orb-1 { width: 400px; height: 400px; background: #00E5A0; top: -100px; left: -100px; }
        .orb-2 { width: 300px; height: 300px; background: #7B61FF; bottom: -80px; right: 10%; }
        .orb-3 { width: 200px; height: 200px; background: #FF6B6B; top: 40%; right: -50px; }
        .waveform-deco {
          position: absolute; bottom: 40px; left: 50%;
          transform: translateX(-50%);
          display: flex; gap: 3px; align-items: flex-end; height: 60px; opacity: 0.12;
        }
        .wave-bar {
          width: 4px; background: #00E5A0; border-radius: 2px;
          animation: wave 1.4s ease-in-out infinite;
          animation-delay: calc(var(--i) * 0.05s);
          height: calc(10px + sin(var(--i)) * 30px);
          min-height: 8px; max-height: 50px;
        }
        @keyframes wave {
          0%, 100% { transform: scaleY(0.4); }
          50% { transform: scaleY(1); }
        }
        .login-card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px;
          padding: 40px;
          width: 440px;
          backdrop-filter: blur(20px);
          position: relative; z-index: 1;
          box-shadow: 0 40px 80px rgba(0,0,0,0.5);
        }
        .login-header { text-align: center; margin-bottom: 32px; }
        .logo-mark { display: flex; justify-content: center; margin-bottom: 12px; }
        .login-header h1 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 28px; font-weight: 700;
          color: #fff; letter-spacing: -0.5px; margin: 0 0 6px;
        }
        .login-header p { color: rgba(255,255,255,0.4); font-size: 14px; margin: 0; }
        .login-section-label {
          font-size: 11px; font-weight: 600; letter-spacing: 1.5px;
          text-transform: uppercase; color: rgba(255,255,255,0.3);
          margin-bottom: 16px;
        }
        .user-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 24px; }
        .user-card {
          display: flex; align-items: center; gap: 14px;
          padding: 14px 16px; border-radius: 14px;
          background: rgba(255,255,255,0.03);
          border: 1.5px solid rgba(255,255,255,0.06);
          cursor: pointer; transition: all 0.2s ease;
          text-align: left; width: 100%;
        }
        .user-card:hover { background: rgba(255,255,255,0.07); border-color: rgba(0,229,160,0.3); }
        .user-card.selected { background: rgba(0,229,160,0.1); border-color: #00E5A0; }
        .user-avatar {
          width: 40px; height: 40px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 13px; color: #0a0f1e; flex-shrink: 0;
        }
        .avatar-1 { background: #00E5A0; }
        .avatar-2 { background: #7B61FF; color: #fff; }
        .avatar-3 { background: #FFB84D; }
        .avatar-4 { background: #FF6B6B; color: #fff; }
        .avatar-5 { background: #4DA6FF; color: #fff; }
        .user-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
        .user-name { font-size: 14px; font-weight: 600; color: #fff; }
        .user-email { font-size: 12px; color: rgba(255,255,255,0.35); }
        .role-badge {
          font-size: 10px; font-weight: 700; letter-spacing: 1px;
          text-transform: uppercase; padding: 4px 10px;
          border-radius: 20px;
        }
        .role-annotator { background: rgba(123,97,255,0.2); color: #a78bfa; }
        .role-admin { background: rgba(0,229,160,0.2); color: #00E5A0; }
        .login-btn {
          width: 100%; padding: 16px; border-radius: 14px;
          border: none; font-size: 15px; font-weight: 700;
          cursor: pointer; transition: all 0.25s ease;
          background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.3);
          letter-spacing: 0.3px;
        }
        .login-btn.active {
          background: #00E5A0; color: #0a0f1e;
          box-shadow: 0 8px 24px rgba(0,229,160,0.3);
        }
        .login-btn.active:hover {
          background: #00ffb3; transform: translateY(-1px);
          box-shadow: 0 12px 32px rgba(0,229,160,0.4);
        }
        .login-btn:disabled { cursor: not-allowed; }
      `}</style>
    </div>
  );
}
