import { useApp } from "../../context/AppContext";

export default function AdminDashboard() {
  const { stats, tasks, users, datasets } = useApp();

  const statCards = [
    { label: "Total Tasks", value: stats.totalTasks, color: "#4DA6FF", bg: "rgba(77,166,255,0.1)" },
    { label: "Completed", value: stats.completed, color: "#00E5A0", bg: "rgba(0,229,160,0.1)" },
    { label: "In Review", value: stats.inReview, color: "#FFB84D", bg: "rgba(255,184,77,0.1)" },
    { label: "Rejected", value: stats.rejected, color: "#FF6B6B", bg: "rgba(255,107,107,0.1)" },
  ];

  const completionRate = stats.totalTasks > 0
    ? Math.round((stats.completed / stats.totalTasks) * 100) : 0;

  const maxWeekly = Math.max(...stats.weeklyProgress.map((d) => d.tasks));

  const recentReview = tasks
    .filter((t) => t.status === "review")
    .slice(0, 5);

  return (
    <div className="dash-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Overview</h2>
          <p className="page-sub">Real-time annotation pipeline status</p>
        </div>
        <div className="header-badge">
          <span className="pulse-dot" /> Live
        </div>
      </div>

      <div className="stat-grid">
        {statCards.map((s) => (
          <div className="stat-card" key={s.label} style={{ "--accent": s.color, "--bg": s.bg }}>
            <div className="stat-bg-circle" />
            <span className="stat-label">{s.label}</span>
            <span className="stat-value">{s.value}</span>
            <div className="stat-bar">
              <div className="stat-bar-fill" style={{ width: `${(s.value / stats.totalTasks) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="dash-card weekly-chart">
          <h3 className="card-title">Weekly Activity</h3>
          <div className="bar-chart">
            {stats.weeklyProgress.map((d) => (
              <div key={d.day} className="bar-col">
                <span className="bar-val">{d.tasks}</span>
                <div className="bar-wrap">
                  <div className="bar-fill" style={{ height: `${(d.tasks / maxWeekly) * 100}%` }} />
                </div>
                <span className="bar-day">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-card completion-ring">
          <h3 className="card-title">Completion Rate</h3>
          <div className="ring-container">
            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="58" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="12" />
              <circle cx="70" cy="70" r="58" fill="none" stroke="#00E5A0" strokeWidth="12"
                strokeDasharray={`${2 * Math.PI * 58}`}
                strokeDashoffset={`${2 * Math.PI * 58 * (1 - completionRate / 100)}`}
                strokeLinecap="round" transform="rotate(-90 70 70)"
                style={{ transition: "stroke-dashoffset 1s ease" }}
              />
            </svg>
            <div className="ring-center">
              <span className="ring-pct">{completionRate}%</span>
              <span className="ring-sub">done</span>
            </div>
          </div>
          <div className="ring-legend">
            <div className="legend-row"><span className="dot" style={{ background: "#00E5A0" }} /> Completed: {stats.completed}</div>
            <div className="legend-row"><span className="dot" style={{ background: "#FFB84D" }} /> In Review: {stats.inReview}</div>
            <div className="legend-row"><span className="dot" style={{ background: "rgba(255,255,255,0.15)" }} /> Pending: {stats.pending}</div>
          </div>
        </div>

        <div className="dash-card annotator-perf">
          <h3 className="card-title">Annotator Performance</h3>
          <div className="perf-list">
            {users.filter((u) => u.role === "annotator").map((u) => (
              <div key={u.id} className="perf-row">
                <div className={`avatar-xs avatar-${u.id}`}>{u.avatar}</div>
                <div className="perf-info">
                  <span className="perf-name">{u.name}</span>
                  <div className="perf-bar-track">
                    <div className="perf-bar-fill" style={{ width: `${u.accuracy}%` }} />
                  </div>
                </div>
                <span className="perf-acc">{u.accuracy}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-card review-queue-mini">
          <h3 className="card-title">Review Queue <span className="badge-sm">{stats.inReview}</span></h3>
          <div className="queue-list">
            {recentReview.length === 0 && <p className="empty-msg">No items pending review</p>}
            {recentReview.map((t) => (
              <div key={t.id} className="queue-row">
                <div className="queue-icon">{t.type === "audio" ? "🎵" : "🎬"}</div>
                <div className="queue-info">
                  <span className="queue-name">{t.filename}</span>
                  <span className="queue-ds">{t.datasetName}</span>
                </div>
                <span className="queue-status review">review</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .dash-page { padding: 32px; max-width: 1200px; }
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
        .page-title { font-family: 'Space Grotesk', sans-serif; font-size: 26px; font-weight: 700; color: #fff; margin: 0 0 4px; }
        .page-sub { font-size: 13px; color: rgba(255,255,255,0.35); margin: 0; }
        .header-badge {
          display: flex; align-items: center; gap: 8px; padding: 8px 16px;
          border-radius: 20px; background: rgba(0,229,160,0.1);
          border: 1px solid rgba(0,229,160,0.2); color: #00E5A0; font-size: 13px; font-weight: 600;
        }
        .pulse-dot {
          width: 8px; height: 8px; border-radius: 50%; background: #00E5A0;
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(1.3)} }
        .stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
        .stat-card {
          background: var(--bg); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px; padding: 20px; position: relative; overflow: hidden;
        }
        .stat-bg-circle {
          position: absolute; right: -20px; top: -20px; width: 80px; height: 80px;
          border-radius: 50%; background: var(--accent); opacity: 0.08;
        }
        .stat-label { display: block; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(255,255,255,0.35); margin-bottom: 10px; }
        .stat-value { display: block; font-family: 'Space Grotesk', sans-serif; font-size: 36px; font-weight: 700; color: var(--accent); margin-bottom: 12px; line-height: 1; }
        .stat-bar { height: 3px; background: rgba(255,255,255,0.07); border-radius: 2px; }
        .stat-bar-fill { height: 100%; background: var(--accent); border-radius: 2px; transition: width 0.8s ease; }
        .dash-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
        .dash-card {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px; padding: 22px;
        }
        .card-title {
          font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.7);
          margin: 0 0 20px; display: flex; align-items: center; gap: 8px;
        }
        .badge-sm {
          background: rgba(255,184,77,0.2); color: #FFB84D; font-size: 11px;
          padding: 2px 8px; border-radius: 10px;
        }
        .bar-chart { display: flex; gap: 12px; align-items: flex-end; height: 120px; }
        .bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; height: 100%; }
        .bar-val { font-size: 11px; color: rgba(255,255,255,0.4); }
        .bar-wrap { flex: 1; width: 100%; display: flex; align-items: flex-end; }
        .bar-fill {
          width: 100%; background: linear-gradient(to top, #00E5A0, rgba(0,229,160,0.3));
          border-radius: 4px 4px 0 0; min-height: 4px; transition: height 0.6s ease;
        }
        .bar-day { font-size: 11px; color: rgba(255,255,255,0.3); }
        .weekly-chart { grid-column: 1; }
        .completion-ring { display: flex; flex-direction: column; align-items: center; }
        .ring-container { position: relative; display: inline-block; margin: 8px 0 16px; }
        .ring-center {
          position: absolute; inset: 0; display: flex;
          flex-direction: column; align-items: center; justify-content: center;
        }
        .ring-pct { font-family: 'Space Grotesk', sans-serif; font-size: 28px; font-weight: 700; color: #fff; }
        .ring-sub { font-size: 11px; color: rgba(255,255,255,0.3); }
        .ring-legend { width: 100%; display: flex; flex-direction: column; gap: 6px; }
        .legend-row { display: flex; align-items: center; gap: 8px; font-size: 12px; color: rgba(255,255,255,0.5); }
        .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .annotator-perf { grid-column: 1; }
        .perf-list { display: flex; flex-direction: column; gap: 14px; }
        .perf-row { display: flex; align-items: center; gap: 12px; }
        .avatar-xs {
          width: 28px; height: 28px; border-radius: 7px;
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 10px; flex-shrink: 0;
        }
        .avatar-1 { background: #00E5A0; color: #0a0f1e; }
        .avatar-2 { background: #7B61FF; color: #fff; }
        .avatar-3 { background: #FFB84D; color: #0a0f1e; }
        .avatar-4 { background: #FF6B6B; color: #fff; }
        .perf-info { flex: 1; display: flex; flex-direction: column; gap: 4px; }
        .perf-name { font-size: 13px; color: rgba(255,255,255,0.8); }
        .perf-bar-track { height: 4px; background: rgba(255,255,255,0.07); border-radius: 2px; }
        .perf-bar-fill { height: 100%; background: linear-gradient(90deg, #7B61FF, #00E5A0); border-radius: 2px; }
        .perf-acc { font-size: 13px; font-weight: 700; color: #00E5A0; width: 44px; text-align: right; }
        .review-queue-mini { grid-column: 2; grid-row: 1 / 3; }
        .queue-list { display: flex; flex-direction: column; gap: 10px; }
        .queue-row {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 12px; border-radius: 10px; background: rgba(255,255,255,0.03);
        }
        .queue-icon { font-size: 18px; }
        .queue-info { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
        .queue-name { font-size: 12px; color: rgba(255,255,255,0.8); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .queue-ds { font-size: 11px; color: rgba(255,255,255,0.3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .queue-status {
          font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;
          padding: 3px 8px; border-radius: 6px; flex-shrink: 0;
        }
        .queue-status.review { background: rgba(255,184,77,0.15); color: #FFB84D; }
        .empty-msg { font-size: 13px; color: rgba(255,255,255,0.2); text-align: center; padding: 20px 0; }
      `}</style>
    </div>
  );
}
