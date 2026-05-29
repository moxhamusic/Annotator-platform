import { useState } from "react";
import { useApp } from "../../context/AppContext";

export default function AdminDatasets() {
  const { datasets, users, tasks, addDataset } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", type: "audio", description: "", totalFiles: 10, assignedTo: [] });

  const annotators = users.filter((u) => u.role === "annotator" && u.status === "active");

  const getProgress = (dsId) => {
    const dsTasks = tasks.filter((t) => t.datasetId === dsId);
    if (dsTasks.length === 0) return 0;
    return Math.round((dsTasks.filter((t) => t.status === "completed").length / dsTasks.length) * 100);
  };

  const toggleAssign = (userId) => {
    setForm((prev) => ({
      ...prev,
      assignedTo: prev.assignedTo.includes(userId)
        ? prev.assignedTo.filter((id) => id !== userId)
        : [...prev.assignedTo, userId],
    }));
  };

  const handleAdd = () => {
    if (!form.name.trim()) return;
    addDataset({ ...form, totalFiles: Number(form.totalFiles) });
    setForm({ name: "", type: "audio", description: "", totalFiles: 10, assignedTo: [] });
    setShowModal(false);
  };

  return (
    <div className="datasets-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Datasets</h2>
          <p className="page-sub">{datasets.length} total datasets</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>+ Upload Dataset</button>
      </div>

      <div className="ds-grid">
        {datasets.map((ds) => {
          const progress = getProgress(ds.id);
          const assignees = users.filter((u) => ds.assignedTo.includes(u.id));
          const dsTasks = tasks.filter((t) => t.datasetId === ds.id);
          return (
            <div key={ds.id} className="ds-card">
              <div className="ds-card-top">
                <div className={`ds-type-icon type-${ds.type}`}>
                  {ds.type === "audio" ? "🎵" : "🎬"}
                </div>
                <div className="ds-meta">
                  <h4 className="ds-name">{ds.name}</h4>
                  <span className={`ds-type-badge type-${ds.type}`}>{ds.type}</span>
                </div>
              </div>

              <p className="ds-desc">{ds.description}</p>

              <div className="ds-stats-row">
                <div className="ds-stat">
                  <span className="ds-stat-val">{ds.totalFiles}</span>
                  <span className="ds-stat-label">Files</span>
                </div>
                <div className="ds-stat">
                  <span className="ds-stat-val">{dsTasks.filter((t) => t.status === "completed").length}</span>
                  <span className="ds-stat-label">Done</span>
                </div>
                <div className="ds-stat">
                  <span className="ds-stat-val">{dsTasks.filter((t) => t.status === "review").length}</span>
                  <span className="ds-stat-label">Review</span>
                </div>
              </div>

              <div className="ds-progress">
                <div className="ds-progress-header">
                  <span>Progress</span>
                  <span className="ds-progress-pct">{progress}%</span>
                </div>
                <div className="ds-progress-bar">
                  <div className="ds-progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="ds-assignees">
                <span className="ds-assign-label">Assigned to</span>
                <div className="assignee-stack">
                  {assignees.slice(0, 4).map((u) => (
                    <div key={u.id} className={`avatar-stacked avatar-${u.id}`} title={u.name}>
                      {u.avatar}
                    </div>
                  ))}
                  {assignees.length === 0 && <span className="no-assign">Unassigned</span>}
                </div>
              </div>

              <div className="ds-footer">
                <span className="ds-date">Created {ds.createdAt}</span>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Upload Dataset</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Dataset Name</label>
                <input type="text" placeholder="e.g. Podcast Corpus Season 5" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option value="audio">Audio</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Total Files</label>
                  <input type="number" min="1" value={form.totalFiles}
                    onChange={(e) => setForm({ ...form, totalFiles: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea placeholder="Brief description of the dataset..."
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Assign Annotators</label>
                <div className="annotator-checks">
                  {annotators.map((u) => (
                    <label key={u.id} className={`check-chip ${form.assignedTo.includes(u.id) ? "checked" : ""}`}>
                      <input type="checkbox" checked={form.assignedTo.includes(u.id)}
                        onChange={() => toggleAssign(u.id)} style={{ display: "none" }} />
                      <div className={`avatar-xs avatar-${u.id}`}>{u.avatar}</div>
                      {u.name}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleAdd}>Create Dataset</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .datasets-page { padding: 32px; max-width: 1200px; }
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
        .page-title { font-family: 'Space Grotesk', sans-serif; font-size: 26px; font-weight: 700; color: #fff; margin: 0 0 4px; }
        .page-sub { font-size: 13px; color: rgba(255,255,255,0.35); margin: 0; }
        .btn-primary {
          padding: 10px 20px; border-radius: 10px; border: none;
          background: #00E5A0; color: #0a0f1e; font-weight: 700; font-size: 13px;
          cursor: pointer; transition: all 0.2s;
        }
        .btn-primary:hover { background: #00ffb3; transform: translateY(-1px); }
        .ds-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
        .ds-card {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 18px; padding: 22px; display: flex; flex-direction: column; gap: 16px;
          transition: border-color 0.2s;
        }
        .ds-card:hover { border-color: rgba(255,255,255,0.14); }
        .ds-card-top { display: flex; gap: 14px; align-items: flex-start; }
        .ds-type-icon {
          width: 44px; height: 44px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          font-size: 20px; flex-shrink: 0;
        }
        .ds-type-icon.type-audio { background: rgba(123,97,255,0.15); }
        .ds-type-icon.type-video { background: rgba(255,107,107,0.15); }
        .ds-meta { flex: 1; }
        .ds-name { font-size: 15px; font-weight: 700; color: #fff; margin: 0 0 6px; }
        .ds-type-badge {
          font-size: 10px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 1px; padding: 3px 8px; border-radius: 6px;
        }
        .ds-type-badge.type-audio { background: rgba(123,97,255,0.15); color: #a78bfa; }
        .ds-type-badge.type-video { background: rgba(255,107,107,0.15); color: #ff6b6b; }
        .ds-desc { font-size: 12px; color: rgba(255,255,255,0.4); margin: 0; line-height: 1.5; }
        .ds-stats-row { display: flex; gap: 0; }
        .ds-stat {
          flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px;
          padding: 10px; background: rgba(255,255,255,0.03); border-radius: 10px;
          margin: 0 3px;
        }
        .ds-stat-val { font-family: 'Space Grotesk', sans-serif; font-size: 20px; font-weight: 700; color: #fff; }
        .ds-stat-label { font-size: 10px; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px; }
        .ds-progress { display: flex; flex-direction: column; gap: 6px; }
        .ds-progress-header { display: flex; justify-content: space-between; font-size: 12px; color: rgba(255,255,255,0.4); }
        .ds-progress-pct { font-weight: 700; color: #00E5A0; }
        .ds-progress-bar { height: 6px; background: rgba(255,255,255,0.07); border-radius: 3px; }
        .ds-progress-fill { height: 100%; background: linear-gradient(90deg, #7B61FF, #00E5A0); border-radius: 3px; transition: width 0.8s ease; }
        .ds-assignees { display: flex; align-items: center; gap: 10px; }
        .ds-assign-label { font-size: 11px; color: rgba(255,255,255,0.3); }
        .assignee-stack { display: flex; }
        .avatar-stacked {
          width: 28px; height: 28px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 10px; border: 2px solid #0d1326;
          margin-left: -6px; first-child:margin-left:0;
        }
        .avatar-stacked:first-child { margin-left: 0; }
        .avatar-1 { background: #00E5A0; color: #0a0f1e; }
        .avatar-2 { background: #7B61FF; color: #fff; }
        .avatar-3 { background: #FFB84D; color: #0a0f1e; }
        .avatar-4 { background: #FF6B6B; color: #fff; }
        .avatar-5 { background: #4DA6FF; color: #fff; }
        .no-assign { font-size: 12px; color: rgba(255,255,255,0.2); }
        .ds-footer { display: flex; justify-content: flex-end; }
        .ds-date { font-size: 11px; color: rgba(255,255,255,0.2); }
        /* Modal */
        .modal-backdrop {
          position: fixed; inset: 0; background: rgba(0,0,0,0.7);
          display: flex; align-items: center; justify-content: center; z-index: 1000;
          backdrop-filter: blur(4px);
        }
        .modal {
          background: #141928; border: 1px solid rgba(255,255,255,0.1);
          border-radius: 20px; width: 500px; padding: 28px; max-height: 85vh; overflow-y: auto;
          box-shadow: 0 40px 80px rgba(0,0,0,0.6);
        }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .modal-header h3 { font-family: 'Space Grotesk', sans-serif; font-size: 18px; font-weight: 700; color: #fff; margin: 0; }
        .close-btn {
          background: rgba(255,255,255,0.07); border: none; color: rgba(255,255,255,0.5);
          width: 30px; height: 30px; border-radius: 8px; cursor: pointer;
          font-size: 14px; display: flex; align-items: center; justify-content: center;
        }
        .close-btn:hover { background: rgba(255,255,255,0.12); }
        .modal-body { display: flex; flex-direction: column; gap: 16px; margin-bottom: 24px; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.4); letter-spacing: 0.5px; }
        .form-group input, .form-group select, .form-group textarea {
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px; padding: 10px 14px; color: #fff; font-size: 14px;
          font-family: 'DM Sans', sans-serif; outline: none; transition: border 0.18s;
        }
        .form-group textarea { resize: vertical; min-height: 70px; }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: #00E5A0; }
        .form-group select option { background: #141928; }
        .annotator-checks { display: flex; flex-wrap: wrap; gap: 8px; }
        .check-chip {
          display: flex; align-items: center; gap: 8px; padding: 7px 12px;
          border-radius: 10px; border: 1.5px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03); cursor: pointer; font-size: 13px;
          color: rgba(255,255,255,0.5); transition: all 0.18s;
        }
        .check-chip.checked { border-color: #00E5A0; background: rgba(0,229,160,0.1); color: #00E5A0; }
        .avatar-xs {
          width: 22px; height: 22px; border-radius: 6px;
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 9px;
        }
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
