import { useState } from "react";
import { useApp } from "../../context/AppContext";

const STATUS_FILTERS = ["all", "review", "completed", "rejected"];

export default function AdminReview() {
  const { tasks, users, approveTask, rejectTask } = useApp();
  const [filter, setFilter] = useState("review");
  const [selectedTask, setSelectedTask] = useState(null);
  const [rejectNote, setRejectNote] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectTargetId, setRejectTargetId] = useState(null);

  const filtered = tasks.filter((t) =>
    filter === "all" ? t.status !== "pending" && t.status !== "in_progress" : t.status === filter
  );

  const getUserName = (id) => users.find((u) => u.id === id)?.name || "Unknown";

  const formatDuration = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const statusColors = {
    review: { bg: "rgba(255,184,77,0.12)", color: "#FFB84D" },
    completed: { bg: "rgba(0,229,160,0.12)", color: "#00E5A0" },
    rejected: { bg: "rgba(255,107,107,0.12)", color: "#ff6b6b" },
  };

  const handleReject = () => {
    if (!rejectTargetId) return;
    rejectTask(rejectTargetId, rejectNote || "Please revise your annotations.");
    setShowRejectModal(false);
    setRejectNote("");
    setRejectTargetId(null);
    if (selectedTask?.id === rejectTargetId) setSelectedTask(null);
  };

  return (
    <div className="review-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Review Queue</h2>
          <p className="page-sub">
            {tasks.filter((t) => t.status === "review").length} items awaiting review
          </p>
        </div>
      </div>

      <div className="filter-tabs">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f} className={`filter-tab ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            <span className="tab-count">
              {f === "all"
                ? tasks.filter((t) => !["pending", "in_progress"].includes(t.status)).length
                : tasks.filter((t) => t.status === f).length}
            </span>
          </button>
        ))}
      </div>

      <div className="review-layout">
        <div className="task-list-panel">
          {filtered.length === 0 && (
            <div className="empty-state">
              <span style={{ fontSize: 32 }}>✓</span>
              <p>No tasks in this category</p>
            </div>
          )}
          {filtered.map((t) => (
            <div
              key={t.id}
              className={`task-row ${selectedTask?.id === t.id ? "selected" : ""}`}
              onClick={() => setSelectedTask(t)}
            >
              <div className="task-row-icon">{t.type === "audio" ? "🎵" : "🎬"}</div>
              <div className="task-row-info">
                <span className="task-row-file">{t.filename}</span>
                <span className="task-row-meta">
                  {getUserName(t.assignedTo)} · {t.datasetName}
                </span>
                <div className="task-row-labels">
                  {t.labels.slice(0, 3).map((l) => (
                    <span key={l} className="mini-label">{l}</span>
                  ))}
                </div>
              </div>
              <span
                className="task-row-status"
                style={{ background: statusColors[t.status]?.bg, color: statusColors[t.status]?.color }}
              >
                {t.status}
              </span>
            </div>
          ))}
        </div>

        <div className="detail-panel">
          {!selectedTask ? (
            <div className="empty-state">
              <span style={{ fontSize: 32 }}>←</span>
              <p>Select a task to review</p>
            </div>
          ) : (
            <>
              <div className="detail-header">
                <div className="detail-title-row">
                  <span className="detail-icon">{selectedTask.type === "audio" ? "🎵" : "🎬"}</span>
                  <div>
                    <h3 className="detail-filename">{selectedTask.filename}</h3>
                    <p className="detail-meta">{selectedTask.datasetName} · {formatDuration(selectedTask.duration)}</p>
                  </div>
                </div>
                <span
                  className="detail-status-chip"
                  style={{ background: statusColors[selectedTask.status]?.bg, color: statusColors[selectedTask.status]?.color }}
                >
                  {selectedTask.status}
                </span>
              </div>

              <div className="detail-section">
                <div className="detail-section-label">Annotator</div>
                <div className="annotator-info">
                  <div className={`avatar-xs avatar-${selectedTask.assignedTo}`}>
                    {users.find((u) => u.id === selectedTask.assignedTo)?.avatar}
                  </div>
                  <span>{getUserName(selectedTask.assignedTo)}</span>
                </div>
              </div>

              <div className="detail-section">
                <div className="detail-section-label">Labels Applied</div>
                <div className="label-list">
                  {selectedTask.labels.length === 0 ? (
                    <span className="empty-labels">No labels</span>
                  ) : selectedTask.labels.map((l) => (
                    <span key={l} className="label-chip">{l}</span>
                  ))}
                </div>
              </div>

              <div className="detail-section">
                <div className="detail-section-label">
                  Annotations ({selectedTask.annotations.length})
                </div>
                <div className="annotation-timeline">
                  {selectedTask.annotations.length === 0 && <span className="empty-labels">No annotations</span>}
                  {selectedTask.annotations.map((ann) => (
                    <div key={ann.id} className="ann-row">
                      <div className="ann-time">
                        {formatDuration(Math.floor(ann.start))} – {formatDuration(Math.floor(ann.end))}
                      </div>
                      <span className="ann-label">{ann.label}</span>
                      <div className="ann-bar-wrap">
                        <div
                          className="ann-bar"
                          style={{
                            left: `${(ann.start / selectedTask.duration) * 100}%`,
                            width: `${((ann.end - ann.start) / selectedTask.duration) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedTask.reviewNote && (
                <div className="reject-note-box">
                  <span className="reject-note-label">Rejection Note</span>
                  <p>{selectedTask.reviewNote}</p>
                </div>
              )}

              {selectedTask.status === "review" && (
                <div className="action-row">
                  <button
                    className="btn-reject"
                    onClick={() => { setRejectTargetId(selectedTask.id); setShowRejectModal(true); }}
                  >
                    ✕ Reject
                  </button>
                  <button
                    className="btn-approve"
                    onClick={() => { approveTask(selectedTask.id); setSelectedTask(null); }}
                  >
                    ✓ Approve
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showRejectModal && (
        <div className="modal-backdrop" onClick={() => setShowRejectModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Reject Task</h3>
              <button className="close-btn" onClick={() => setShowRejectModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Feedback for annotator (optional)</label>
                <textarea
                  placeholder="e.g. Label boundaries are too imprecise, please redo..."
                  value={rejectNote} onChange={(e) => setRejectNote(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-ghost" onClick={() => setShowRejectModal(false)}>Cancel</button>
              <button className="btn-reject-confirm" onClick={handleReject}>Reject Task</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .review-page { padding: 32px; height: calc(100vh - 0px); display: flex; flex-direction: column; max-width: 1200px; }
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; flex-shrink: 0; }
        .page-title { font-family: 'Space Grotesk', sans-serif; font-size: 26px; font-weight: 700; color: #fff; margin: 0 0 4px; }
        .page-sub { font-size: 13px; color: rgba(255,255,255,0.35); margin: 0; }
        .filter-tabs { display: flex; gap: 6px; margin-bottom: 20px; flex-shrink: 0; }
        .filter-tab {
          display: flex; align-items: center; gap: 8px; padding: 8px 16px;
          border-radius: 10px; border: 1px solid rgba(255,255,255,0.08);
          background: transparent; color: rgba(255,255,255,0.4); font-size: 13px;
          font-weight: 600; cursor: pointer; transition: all 0.18s;
          font-family: 'DM Sans', sans-serif;
        }
        .filter-tab:hover { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.7); }
        .filter-tab.active { background: rgba(0,229,160,0.12); border-color: rgba(0,229,160,0.3); color: #00E5A0; }
        .tab-count {
          background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.4);
          font-size: 11px; padding: 1px 7px; border-radius: 10px; font-weight: 700;
        }
        .filter-tab.active .tab-count { background: rgba(0,229,160,0.2); color: #00E5A0; }
        .review-layout { display: grid; grid-template-columns: 380px 1fr; gap: 16px; flex: 1; min-height: 0; }
        .task-list-panel {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px; overflow-y: auto; padding: 8px;
        }
        .task-row {
          display: flex; align-items: flex-start; gap: 12px; padding: 12px;
          border-radius: 12px; cursor: pointer; transition: background 0.15s; margin-bottom: 4px;
        }
        .task-row:hover { background: rgba(255,255,255,0.04); }
        .task-row.selected { background: rgba(0,229,160,0.08); }
        .task-row-icon { font-size: 20px; flex-shrink: 0; padding-top: 2px; }
        .task-row-info { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
        .task-row-file { font-size: 13px; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .task-row-meta { font-size: 11px; color: rgba(255,255,255,0.35); }
        .task-row-labels { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 4px; }
        .mini-label {
          font-size: 10px; padding: 2px 6px; border-radius: 5px;
          background: rgba(123,97,255,0.15); color: #a78bfa;
        }
        .task-row-status {
          font-size: 10px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.5px; padding: 3px 8px; border-radius: 6px; flex-shrink: 0;
        }
        .detail-panel {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px; padding: 24px; overflow-y: auto;
        }
        .empty-state {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          height: 100%; gap: 12px; color: rgba(255,255,255,0.2); font-size: 13px;
        }
        .detail-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
        .detail-title-row { display: flex; gap: 14px; align-items: center; }
        .detail-icon { font-size: 28px; }
        .detail-filename { font-family: 'Space Grotesk', sans-serif; font-size: 18px; font-weight: 700; color: #fff; margin: 0 0 4px; }
        .detail-meta { font-size: 12px; color: rgba(255,255,255,0.35); margin: 0; }
        .detail-status-chip {
          font-size: 11px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.8px; padding: 5px 12px; border-radius: 8px;
        }
        .detail-section { margin-bottom: 20px; }
        .detail-section-label {
          font-size: 11px; font-weight: 700; letter-spacing: 1.5px;
          text-transform: uppercase; color: rgba(255,255,255,0.25); margin-bottom: 10px;
        }
        .annotator-info { display: flex; align-items: center; gap: 8px; font-size: 14px; color: rgba(255,255,255,0.8); }
        .avatar-xs {
          width: 26px; height: 26px; border-radius: 7px;
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 9px;
        }
        .avatar-1 { background: #00E5A0; color: #0a0f1e; }
        .avatar-2 { background: #7B61FF; color: #fff; }
        .avatar-3 { background: #FFB84D; color: #0a0f1e; }
        .avatar-4 { background: #FF6B6B; color: #fff; }
        .label-list { display: flex; flex-wrap: wrap; gap: 6px; }
        .label-chip {
          font-size: 12px; padding: 4px 10px; border-radius: 8px;
          background: rgba(123,97,255,0.15); color: #a78bfa; font-weight: 600;
        }
        .empty-labels { font-size: 13px; color: rgba(255,255,255,0.2); }
        .annotation-timeline { display: flex; flex-direction: column; gap: 8px; }
        .ann-row { display: flex; align-items: center; gap: 12px; }
        .ann-time { font-size: 11px; color: rgba(255,255,255,0.4); width: 110px; flex-shrink: 0; font-family: monospace; }
        .ann-label { font-size: 12px; color: #a78bfa; font-weight: 600; width: 100px; flex-shrink: 0; }
        .ann-bar-wrap { flex: 1; height: 8px; background: rgba(255,255,255,0.06); border-radius: 4px; position: relative; }
        .ann-bar { position: absolute; height: 100%; background: linear-gradient(90deg, #7B61FF, #00E5A0); border-radius: 4px; }
        .reject-note-box {
          background: rgba(255,107,107,0.08); border: 1px solid rgba(255,107,107,0.2);
          border-radius: 12px; padding: 14px; margin-bottom: 20px;
        }
        .reject-note-label { font-size: 11px; font-weight: 700; color: #ff6b6b; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 6px; }
        .reject-note-box p { font-size: 13px; color: rgba(255,255,255,0.6); margin: 0; }
        .action-row { display: flex; gap: 10px; margin-top: 24px; }
        .btn-reject {
          flex: 1; padding: 12px; border-radius: 12px; border: none;
          background: rgba(255,107,107,0.12); color: #ff6b6b;
          font-weight: 700; font-size: 14px; cursor: pointer; transition: all 0.18s;
        }
        .btn-reject:hover { background: rgba(255,107,107,0.22); }
        .btn-approve {
          flex: 2; padding: 12px; border-radius: 12px; border: none;
          background: #00E5A0; color: #0a0f1e;
          font-weight: 700; font-size: 14px; cursor: pointer; transition: all 0.18s;
        }
        .btn-approve:hover { background: #00ffb3; transform: translateY(-1px); }
        /* Modal */
        .modal-backdrop {
          position: fixed; inset: 0; background: rgba(0,0,0,0.7);
          display: flex; align-items: center; justify-content: center; z-index: 1000;
          backdrop-filter: blur(4px);
        }
        .modal {
          background: #141928; border: 1px solid rgba(255,255,255,0.1);
          border-radius: 20px; width: 440px; padding: 28px;
          box-shadow: 0 40px 80px rgba(0,0,0,0.6);
        }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .modal-header h3 { font-family: 'Space Grotesk', sans-serif; font-size: 18px; font-weight: 700; color: #fff; margin: 0; }
        .close-btn {
          background: rgba(255,255,255,0.07); border: none; color: rgba(255,255,255,0.5);
          width: 30px; height: 30px; border-radius: 8px; cursor: pointer; font-size: 14px;
          display: flex; align-items: center; justify-content: center;
        }
        .close-btn:hover { background: rgba(255,255,255,0.12); }
        .modal-body { margin-bottom: 24px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.4); letter-spacing: 0.5px; }
        .form-group textarea {
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px; padding: 10px 14px; color: #fff; font-size: 14px;
          font-family: 'DM Sans', sans-serif; outline: none; resize: vertical;
        }
        .form-group textarea:focus { border-color: #ff6b6b; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 10px; }
        .btn-ghost {
          padding: 10px 20px; border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.12); background: transparent;
          color: rgba(255,255,255,0.5); font-size: 13px; font-weight: 600; cursor: pointer;
          transition: all 0.18s;
        }
        .btn-ghost:hover { border-color: rgba(255,255,255,0.25); color: rgba(255,255,255,0.8); }
        .btn-reject-confirm {
          padding: 10px 20px; border-radius: 10px; border: none;
          background: rgba(255,107,107,0.2); color: #ff6b6b;
          font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.18s;
        }
        .btn-reject-confirm:hover { background: rgba(255,107,107,0.3); }
      `}</style>
    </div>
  );
}
