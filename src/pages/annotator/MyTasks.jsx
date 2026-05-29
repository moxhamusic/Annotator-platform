import { useApp } from "../../context/AppContext";

const STATUS_ORDER = ["in_progress", "rejected", "pending", "review", "completed"];

const statusConfig = {
  pending: { label: "Pending", bg: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.4)" },
  in_progress: { label: "In Progress", bg: "rgba(77,166,255,0.12)", color: "#4DA6FF" },
  review: { label: "In Review", bg: "rgba(255,184,77,0.12)", color: "#FFB84D" },
  completed: { label: "Completed", bg: "rgba(0,229,160,0.12)", color: "#00E5A0" },
  rejected: { label: "Rejected", bg: "rgba(255,107,107,0.12)", color: "#ff6b6b" },
};

export default function MyTasks({ onAnnotate }) {
  const { currentUser, getMyTasks } = useApp();
  const tasks = getMyTasks(currentUser.id);

  const sorted = [...tasks].sort(
    (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
  );

  const counts = Object.fromEntries(
    Object.keys(statusConfig).map((s) => [s, tasks.filter((t) => t.status === s).length])
  );

  const formatDuration = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="my-tasks-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">My Tasks</h2>
          <p className="page-sub">Welcome back, {currentUser.name.split(" ")[0]} 👋</p>
        </div>
      </div>

      <div className="status-summary">
        {Object.entries(statusConfig).map(([key, cfg]) => (
          <div key={key} className="summary-pill" style={{ "--bg": cfg.bg, "--color": cfg.color }}>
            <span className="summary-val">{counts[key]}</span>
            <span className="summary-key">{cfg.label}</span>
          </div>
        ))}
      </div>

      <div className="tasks-list">
        {sorted.length === 0 && (
          <div className="empty-state">
            <span style={{ fontSize: 32 }}>📭</span>
            <p>No tasks assigned yet</p>
          </div>
        )}
        {sorted.map((task) => {
          const cfg = statusConfig[task.status];
          const canAnnotate = task.status === "pending" || task.status === "rejected" || task.status === "in_progress";
          return (
            <div key={task.id} className="task-card">
              <div className="task-card-left">
                <div className={`task-type-icon type-${task.type}`}>
                  {task.type === "audio" ? "🎵" : "🎬"}
                </div>
                <div className="task-info">
                  <span className="task-filename">{task.filename}</span>
                  <span className="task-dataset">{task.datasetName}</span>
                  <div className="task-tags">
                    <span className="tag">{task.type}</span>
                    <span className="tag">{formatDuration(task.duration)}</span>
                    {task.labels.slice(0, 3).map((l) => (
                      <span key={l} className="tag tag-label">{l}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="task-card-right">
                {task.status === "rejected" && task.reviewNote && (
                  <div className="reject-banner">
                    <span>⚠</span> {task.reviewNote}
                  </div>
                )}
                <span
                  className="status-badge"
                  style={{ background: cfg.bg, color: cfg.color }}
                >
                  {cfg.label}
                </span>
                {canAnnotate && (
                  <button className="annotate-btn" onClick={() => onAnnotate(task)}>
                    {task.status === "rejected" ? "Redo →" : "Annotate →"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        .my-tasks-page { padding: 32px; max-width: 960px; }
        .page-header { margin-bottom: 24px; }
        .page-title { font-family: 'Space Grotesk', sans-serif; font-size: 26px; font-weight: 700; color: #fff; margin: 0 0 4px; }
        .page-sub { font-size: 13px; color: rgba(255,255,255,0.35); margin: 0; }
        .status-summary { display: flex; gap: 10px; margin-bottom: 28px; flex-wrap: wrap; }
        .summary-pill {
          display: flex; flex-direction: column; align-items: center; gap: 2px;
          padding: 14px 20px; border-radius: 14px;
          background: var(--bg); border: 1px solid transparent; min-width: 90px;
        }
        .summary-val { font-family: 'Space Grotesk', sans-serif; font-size: 24px; font-weight: 700; color: var(--color); }
        .summary-key { font-size: 11px; color: var(--color); opacity: 0.7; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; }
        .tasks-list { display: flex; flex-direction: column; gap: 10px; }
        .empty-state {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          padding: 60px; gap: 12px; color: rgba(255,255,255,0.2); font-size: 13px;
        }
        .task-card {
          display: flex; justify-content: space-between; align-items: center;
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px; padding: 18px 20px; gap: 16px; transition: border-color 0.18s;
        }
        .task-card:hover { border-color: rgba(255,255,255,0.12); }
        .task-card-left { display: flex; gap: 14px; align-items: flex-start; flex: 1; min-width: 0; }
        .task-type-icon {
          width: 44px; height: 44px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          font-size: 20px; flex-shrink: 0;
        }
        .task-type-icon.type-audio { background: rgba(123,97,255,0.15); }
        .task-type-icon.type-video { background: rgba(255,107,107,0.15); }
        .task-info { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
        .task-filename { font-size: 15px; font-weight: 700; color: #fff; }
        .task-dataset { font-size: 12px; color: rgba(255,255,255,0.35); }
        .task-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 4px; }
        .tag {
          font-size: 11px; padding: 3px 8px; border-radius: 6px;
          background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.4);
          font-weight: 600; text-transform: capitalize;
        }
        .tag-label { background: rgba(123,97,255,0.12); color: #a78bfa; }
        .task-card-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
        .reject-banner {
          max-width: 220px; font-size: 11px; color: #ff6b6b;
          background: rgba(255,107,107,0.1); border-radius: 8px;
          padding: 6px 10px; display: flex; gap: 6px; align-items: flex-start;
        }
        .status-badge {
          font-size: 11px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.8px; padding: 5px 12px; border-radius: 8px; white-space: nowrap;
        }
        .annotate-btn {
          padding: 9px 18px; border-radius: 10px; border: none;
          background: #00E5A0; color: #0a0f1e; font-weight: 700; font-size: 13px;
          cursor: pointer; transition: all 0.2s; white-space: nowrap;
        }
        .annotate-btn:hover { background: #00ffb3; transform: translateY(-1px); }
      `}</style>
    </div>
  );
}
