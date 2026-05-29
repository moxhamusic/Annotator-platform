import { useState, useRef, useEffect, useCallback } from "react";
import { useApp } from "../../context/AppContext";
import { LABELS } from "../../data/mockData";

const LABEL_COLORS = [
  "#00E5A0", "#7B61FF", "#FFB84D", "#FF6B6B", "#4DA6FF",
  "#FF85D0", "#A3E635", "#34D399", "#F97316", "#C084FC",
];

export default function AnnotatePage({ task, onBack }) {
  const { submitTask, updateTask } = useApp();
  const [annotations, setAnnotations] = useState(task?.annotations || []);
  const [selectedLabels, setSelectedLabels] = useState(task?.labels || []);
  const [activeLabel, setActiveLabel] = useState(LABELS[task?.type || "audio"][0]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState(null);
  const [drawEnd, setDrawEnd] = useState(null);
  const [playhead, setPlayhead] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const timelineRef = useRef(null);
  const playInterval = useRef(null);
  const duration = task?.duration || 120;

  const labelColorMap = Object.fromEntries(
    LABELS[task?.type || "audio"].map((l, i) => [l, LABEL_COLORS[i % LABEL_COLORS.length]])
  );

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const getPct = (e) => {
    const rect = timelineRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  };

  const handleTimelineMouseDown = (e) => {
    if (!timelineRef.current) return;
    const pct = getPct(e);
    setIsDrawing(true);
    setDrawStart(pct);
    setDrawEnd(pct);
    setPlayhead(pct * duration);
  };

  const handleTimelineMouseMove = (e) => {
    if (!isDrawing || !timelineRef.current) return;
    const pct = getPct(e);
    setDrawEnd(pct);
  };

  const handleTimelineMouseUp = (e) => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const pct = getPct(e);
    const start = Math.min(drawStart, pct) * duration;
    const end = Math.max(drawStart, pct) * duration;
    if (end - start > 0.5) {
      const newAnn = {
        id: `ann-${Math.random().toString(36).slice(2, 8)}`,
        start: parseFloat(start.toFixed(2)),
        end: parseFloat(end.toFixed(2)),
        label: activeLabel,
        note,
      };
      setAnnotations((prev) => [...prev, newAnn].sort((a, b) => a.start - b.start));
      if (!selectedLabels.includes(activeLabel)) {
        setSelectedLabels((prev) => [...prev, activeLabel]);
      }
    }
    setDrawStart(null); setDrawEnd(null);
  };

  const deleteAnnotation = (id) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  };

  const togglePlay = () => {
    if (isPlaying) {
      clearInterval(playInterval.current);
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      const step = 0.1;
      playInterval.current = setInterval(() => {
        setPlayhead((prev) => {
          if (prev >= duration) { clearInterval(playInterval.current); setIsPlaying(false); return 0; }
          return prev + step;
        });
      }, 100);
    }
  };

  useEffect(() => () => clearInterval(playInterval.current), []);

  const handleSubmit = () => {
    submitTask(task.id, annotations, selectedLabels);
    setSubmitted(true);
  };

  const handleSaveDraft = () => {
    updateTask(task.id, { status: "in_progress", annotations, labels: selectedLabels });
  };

  if (!task) {
    return (
      <div className="no-task">
        <p>No task selected. Go to My Tasks and pick one.</p>
        <button onClick={onBack} className="back-btn">← Back to Tasks</button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="submitted-screen">
        <div className="submitted-card">
          <div className="check-circle">✓</div>
          <h2>Submitted for Review!</h2>
          <p>{annotations.length} annotation{annotations.length !== 1 ? "s" : ""} sent to admin for review.</p>
          <button className="back-btn" onClick={onBack}>← Back to Tasks</button>
        </div>
      </div>
    );
  }

  const labelPool = LABELS[task.type] || LABELS.audio;

  return (
    <div className="annotate-page">
      <div className="anno-header">
        <button className="back-link" onClick={onBack}>← Back</button>
        <div className="anno-title-wrap">
          <span className="anno-file-icon">{task.type === "audio" ? "🎵" : "🎬"}</span>
          <div>
            <h2 className="anno-filename">{task.filename}</h2>
            <p className="anno-dataset">{task.datasetName} · {formatTime(duration)}</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn-draft" onClick={handleSaveDraft}>Save Draft</button>
          <button className="btn-submit" onClick={handleSubmit} disabled={annotations.length === 0}>
            Submit →
          </button>
        </div>
      </div>

      <div className="anno-body">
        <div className="anno-main">
          {/* Fake waveform visualization */}
          <div className="waveform-area">
            <div className="waveform-visual">
              {Array.from({ length: 120 }).map((_, i) => (
                <div
                  key={i} className="wf-bar"
                  style={{
                    height: `${20 + Math.sin(i * 0.4) * 15 + Math.random() * 30}%`,
                    opacity: playhead / duration > i / 120 ? 1 : 0.35,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="timeline-wrapper">
            <div className="time-ruler">
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} style={{ left: `${(i / 6) * 100}%` }}>
                  {formatTime((i / 6) * duration)}
                </span>
              ))}
            </div>
            <div
              className="timeline"
              ref={timelineRef}
              onMouseDown={handleTimelineMouseDown}
              onMouseMove={handleTimelineMouseMove}
              onMouseUp={handleTimelineMouseUp}
              onMouseLeave={() => { if (isDrawing) { setIsDrawing(false); setDrawStart(null); setDrawEnd(null); } }}
            >
              {/* Existing annotations */}
              {annotations.map((ann) => (
                <div
                  key={ann.id}
                  className="ann-segment"
                  style={{
                    left: `${(ann.start / duration) * 100}%`,
                    width: `${((ann.end - ann.start) / duration) * 100}%`,
                    background: `${labelColorMap[ann.label]}22`,
                    borderColor: labelColorMap[ann.label],
                  }}
                  onClick={(e) => { e.stopPropagation(); deleteAnnotation(ann.id); }}
                  title={`${ann.label} (click to delete)`}
                >
                  <span className="ann-seg-label" style={{ color: labelColorMap[ann.label] }}>
                    {ann.label}
                  </span>
                </div>
              ))}
              {/* Draw preview */}
              {isDrawing && drawStart !== null && drawEnd !== null && (
                <div
                  className="draw-preview"
                  style={{
                    left: `${Math.min(drawStart, drawEnd) * 100}%`,
                    width: `${Math.abs(drawEnd - drawStart) * 100}%`,
                    background: `${labelColorMap[activeLabel]}33`,
                    borderColor: labelColorMap[activeLabel],
                  }}
                />
              )}
              {/* Playhead */}
              <div className="playhead" style={{ left: `${(playhead / duration) * 100}%` }} />
            </div>
          </div>

          {/* Transport controls */}
          <div className="transport">
            <button
              className={`play-btn ${isPlaying ? "playing" : ""}`}
              onClick={togglePlay}
            >
              {isPlaying ? "⏸" : "▶"}
            </button>
            <div className="time-display">
              <span className="time-current">{formatTime(Math.floor(playhead))}</span>
              <span className="time-sep">/</span>
              <span className="time-total">{formatTime(duration)}</span>
            </div>
            <button className="stop-btn" onClick={() => { clearInterval(playInterval.current); setIsPlaying(false); setPlayhead(0); }}>
              ■
            </button>
          </div>
        </div>

        <div className="anno-sidebar">
          <div className="sidebar-section">
            <div className="sidebar-section-title">Active Label</div>
            <div className="label-grid">
              {labelPool.map((l) => (
                <button
                  key={l}
                  className={`label-btn ${activeLabel === l ? "active" : ""}`}
                  style={{ "--lc": labelColorMap[l] }}
                  onClick={() => setActiveLabel(l)}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-title">Segment Note (optional)</div>
            <input
              className="note-input" type="text"
              placeholder="e.g. Noisy background..."
              value={note} onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-title">
              Annotations
              <span className="ann-count">{annotations.length}</span>
            </div>
            <div className="ann-list">
              {annotations.length === 0 && (
                <p className="ann-empty">Draw on the timeline to add annotations</p>
              )}
              {annotations.map((ann) => (
                <div key={ann.id} className="ann-item">
                  <div className="ann-dot" style={{ background: labelColorMap[ann.label] }} />
                  <div className="ann-item-info">
                    <span className="ann-item-label" style={{ color: labelColorMap[ann.label] }}>{ann.label}</span>
                    <span className="ann-item-time">{formatTime(Math.floor(ann.start))} → {formatTime(Math.floor(ann.end))}</span>
                  </div>
                  <button className="ann-del-btn" onClick={() => deleteAnnotation(ann.id)}>✕</button>
                </div>
              ))}
            </div>
          </div>

          <div className="sidebar-hint">
            <span>💡</span> Click and drag on the timeline to create an annotation. Click a segment to delete it.
          </div>
        </div>
      </div>

      <style>{`
        .annotate-page {
          height: 100vh; display: flex; flex-direction: column;
          font-family: 'DM Sans', sans-serif; overflow: hidden;
        }
        .anno-header {
          display: flex; align-items: center; gap: 16px; padding: 16px 28px;
          border-bottom: 1px solid rgba(255,255,255,0.07); flex-shrink: 0;
          background: rgba(13,19,38,0.9); backdrop-filter: blur(10px);
        }
        .back-link {
          background: none; border: none; color: rgba(255,255,255,0.35);
          font-size: 13px; cursor: pointer; font-family: 'DM Sans', sans-serif;
          padding: 6px 0; transition: color 0.18s; white-space: nowrap;
        }
        .back-link:hover { color: #00E5A0; }
        .anno-title-wrap { display: flex; gap: 12px; align-items: center; flex: 1; }
        .anno-file-icon { font-size: 22px; }
        .anno-filename { font-family: 'Space Grotesk', sans-serif; font-size: 16px; font-weight: 700; color: #fff; margin: 0 0 2px; }
        .anno-dataset { font-size: 12px; color: rgba(255,255,255,0.35); margin: 0; }
        .header-actions { display: flex; gap: 8px; }
        .btn-draft {
          padding: 8px 16px; border-radius: 9px;
          border: 1px solid rgba(255,255,255,0.12); background: transparent;
          color: rgba(255,255,255,0.5); font-size: 13px; font-weight: 600;
          cursor: pointer; transition: all 0.18s; font-family: 'DM Sans', sans-serif;
        }
        .btn-draft:hover { border-color: rgba(255,255,255,0.25); color: rgba(255,255,255,0.8); }
        .btn-submit {
          padding: 8px 20px; border-radius: 9px; border: none;
          background: #00E5A0; color: #0a0f1e; font-size: 13px; font-weight: 700;
          cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif;
        }
        .btn-submit:hover:not(:disabled) { background: #00ffb3; }
        .btn-submit:disabled { opacity: 0.4; cursor: not-allowed; }
        .anno-body { display: flex; flex: 1; min-height: 0; }
        .anno-main { flex: 1; display: flex; flex-direction: column; padding: 24px; gap: 16px; min-width: 0; }
        .waveform-area {
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; padding: 20px; flex-shrink: 0;
        }
        .waveform-visual { display: flex; gap: 2px; align-items: center; height: 80px; }
        .wf-bar {
          flex: 1; background: #00E5A0; border-radius: 2px; min-width: 2px;
          transition: opacity 0.05s;
        }
        .timeline-wrapper {
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; padding: 8px 12px 12px; position: relative;
        }
        .time-ruler {
          position: relative; height: 20px; margin-bottom: 4px;
        }
        .time-ruler span {
          position: absolute; transform: translateX(-50%);
          font-size: 10px; color: rgba(255,255,255,0.25); font-family: monospace;
        }
        .timeline {
          height: 64px; position: relative; cursor: crosshair;
          background: rgba(255,255,255,0.03); border-radius: 8px; overflow: hidden;
          user-select: none;
        }
        .ann-segment {
          position: absolute; top: 6px; bottom: 6px; border-radius: 6px;
          border: 1.5px solid; cursor: pointer; transition: opacity 0.15s;
          display: flex; align-items: center; overflow: hidden; min-width: 2px;
        }
        .ann-segment:hover { opacity: 0.75; }
        .ann-seg-label { font-size: 10px; font-weight: 700; padding: 0 6px; white-space: nowrap; overflow: hidden; }
        .draw-preview {
          position: absolute; top: 6px; bottom: 6px; border-radius: 6px;
          border: 1.5px dashed; pointer-events: none;
        }
        .playhead {
          position: absolute; top: 0; bottom: 0; width: 2px;
          background: rgba(255,255,255,0.8); pointer-events: none;
          box-shadow: 0 0 6px rgba(255,255,255,0.5);
        }
        .transport {
          display: flex; align-items: center; gap: 16px; flex-shrink: 0;
        }
        .play-btn {
          width: 44px; height: 44px; border-radius: 12px;
          background: #00E5A0; border: none; color: #0a0f1e;
          font-size: 16px; cursor: pointer; transition: all 0.18s;
          display: flex; align-items: center; justify-content: center;
        }
        .play-btn:hover { background: #00ffb3; }
        .play-btn.playing { background: #FFB84D; }
        .stop-btn {
          width: 36px; height: 36px; border-radius: 10px;
          background: rgba(255,255,255,0.07); border: none; color: rgba(255,255,255,0.5);
          font-size: 12px; cursor: pointer; transition: all 0.18s;
        }
        .stop-btn:hover { background: rgba(255,255,255,0.12); }
        .time-display { display: flex; align-items: center; gap: 6px; font-family: monospace; }
        .time-current { font-size: 18px; font-weight: 700; color: #fff; }
        .time-sep { color: rgba(255,255,255,0.2); font-size: 16px; }
        .time-total { font-size: 14px; color: rgba(255,255,255,0.35); }
        .anno-sidebar {
          width: 280px; border-left: 1px solid rgba(255,255,255,0.07);
          display: flex; flex-direction: column; gap: 0; overflow-y: auto;
          padding: 20px 16px; flex-shrink: 0;
        }
        .sidebar-section { margin-bottom: 20px; }
        .sidebar-section-title {
          font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase;
          color: rgba(255,255,255,0.25); margin-bottom: 10px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .ann-count {
          background: rgba(0,229,160,0.15); color: #00E5A0;
          font-size: 11px; padding: 2px 8px; border-radius: 10px; font-weight: 700;
        }
        .label-grid { display: flex; flex-direction: column; gap: 4px; }
        .label-btn {
          padding: 8px 12px; border-radius: 9px; border: 1.5px solid rgba(255,255,255,0.07);
          background: transparent; color: rgba(255,255,255,0.4); font-size: 12px;
          font-weight: 600; cursor: pointer; transition: all 0.15s; text-align: left;
          font-family: 'DM Sans', sans-serif;
        }
        .label-btn:hover { border-color: var(--lc); color: var(--lc); background: color-mix(in srgb, var(--lc) 8%, transparent); }
        .label-btn.active { border-color: var(--lc); color: var(--lc); background: color-mix(in srgb, var(--lc) 12%, transparent); }
        .note-input {
          width: 100%; padding: 9px 12px; border-radius: 9px;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          color: #fff; font-size: 13px; font-family: 'DM Sans', sans-serif;
          outline: none; box-sizing: border-box; transition: border 0.18s;
        }
        .note-input:focus { border-color: #00E5A0; }
        .ann-list { display: flex; flex-direction: column; gap: 6px; max-height: 200px; overflow-y: auto; }
        .ann-empty { font-size: 12px; color: rgba(255,255,255,0.2); text-align: center; padding: 16px 0; }
        .ann-item {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 10px; border-radius: 9px; background: rgba(255,255,255,0.03);
        }
        .ann-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .ann-item-info { flex: 1; display: flex; flex-direction: column; gap: 1px; }
        .ann-item-label { font-size: 12px; font-weight: 700; }
        .ann-item-time { font-size: 10px; color: rgba(255,255,255,0.3); font-family: monospace; }
        .ann-del-btn {
          background: none; border: none; color: rgba(255,255,255,0.2);
          cursor: pointer; font-size: 11px; padding: 2px 4px; border-radius: 4px;
          transition: all 0.15s;
        }
        .ann-del-btn:hover { background: rgba(255,107,107,0.15); color: #ff6b6b; }
        .sidebar-hint {
          margin-top: auto; padding: 12px; border-radius: 10px;
          background: rgba(77,166,255,0.07); border: 1px solid rgba(77,166,255,0.15);
          font-size: 11px; color: rgba(255,255,255,0.35); display: flex; gap: 8px;
          line-height: 1.5;
        }
        .no-task, .submitted-screen {
          display: flex; align-items: center; justify-content: center;
          height: 100vh; flex-direction: column; gap: 16px;
          color: rgba(255,255,255,0.5); font-size: 15px;
        }
        .submitted-card {
          text-align: center; background: rgba(255,255,255,0.04);
          border: 1px solid rgba(0,229,160,0.2); border-radius: 20px;
          padding: 48px; display: flex; flex-direction: column; align-items: center; gap: 12px;
        }
        .check-circle {
          width: 64px; height: 64px; border-radius: 50%;
          background: rgba(0,229,160,0.15); border: 2px solid #00E5A0;
          display: flex; align-items: center; justify-content: center;
          font-size: 28px; color: #00E5A0;
        }
        .submitted-card h2 { font-family: 'Space Grotesk', sans-serif; font-size: 22px; font-weight: 700; color: #fff; margin: 0; }
        .submitted-card p { font-size: 14px; color: rgba(255,255,255,0.4); margin: 0; }
        .back-btn {
          padding: 10px 20px; border-radius: 10px; border: none;
          background: #00E5A0; color: #0a0f1e; font-weight: 700; font-size: 14px;
          cursor: pointer; margin-top: 8px; transition: all 0.2s;
          font-family: 'DM Sans', sans-serif;
        }
        .back-btn:hover { background: #00ffb3; }
      `}</style>
    </div>
  );
}
