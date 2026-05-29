export const USERS = [
  { id: 1, name: "Priya Sharma", email: "priya@label.io", role: "annotator", avatar: "PS", status: "active", tasksCompleted: 142, accuracy: 96.4 },
  { id: 2, name: "Marcus Webb", email: "marcus@label.io", role: "annotator", avatar: "MW", status: "active", tasksCompleted: 98, accuracy: 94.1 },
  { id: 3, name: "Aiko Tanaka", email: "aiko@label.io", role: "annotator", avatar: "AT", status: "active", tasksCompleted: 211, accuracy: 98.2 },
  { id: 4, name: "Leo Ferreira", email: "leo@label.io", role: "annotator", avatar: "LF", status: "inactive", tasksCompleted: 57, accuracy: 91.7 },
  { id: 5, name: "Admin User", email: "admin@label.io", role: "admin", avatar: "AU", status: "active", tasksCompleted: 0, accuracy: 0 },
];

export const DATASETS = [
  { id: "ds-001", name: "Podcast Corpus — Season 4", type: "audio", totalFiles: 120, assignedTo: [1, 2], createdAt: "2025-04-10", description: "Interview segments from tech podcasts, 2–8 min each" },
  { id: "ds-002", name: "Traffic Cam Footage — Q1", type: "video", totalFiles: 85, assignedTo: [3], createdAt: "2025-04-18", description: "Urban intersection recordings, needs vehicle & pedestrian labels" },
  { id: "ds-003", name: "Customer Support Calls", type: "audio", totalFiles: 200, assignedTo: [1, 3, 4], createdAt: "2025-05-01", description: "Call center recordings, label speaker turns and sentiment" },
  { id: "ds-004", name: "Wildlife Documentary Clips", type: "video", totalFiles: 64, assignedTo: [2], createdAt: "2025-05-12", description: "Nature footage requiring species and behavior annotations" },
];

export const LABELS = {
  audio: ["Speech", "Music", "Noise", "Silence", "Laughter", "Question", "Answer", "Crosstalk"],
  video: ["Person", "Vehicle", "Animal", "Object", "Action", "Scene Change", "Text Overlay", "Blur Required"],
};

let taskIdCounter = 100;

export const generateTasks = () => {
  const tasks = [];
  DATASETS.forEach((ds) => {
    const count = Math.min(ds.totalFiles, 20);
    for (let i = 1; i <= count; i++) {
      const statusOptions = ["pending", "in_progress", "completed", "review", "rejected"];
      const statusWeights =    [0.3,       0.1,           0.4,         0.15,     0.05];
      let r = Math.random(), cumulative = 0, status = "pending";
      for (let s = 0; s < statusOptions.length; s++) {
        cumulative += statusWeights[s];
        if (r <= cumulative) { status = statusOptions[s]; break; }
      }
      const assignee = ds.assignedTo[Math.floor(Math.random() * ds.assignedTo.length)];
      tasks.push({
        id: `task-${++taskIdCounter}`,
        datasetId: ds.id,
        datasetName: ds.name,
        type: ds.type,
        filename: ds.type === "audio"
          ? `clip_${String(i).padStart(3, "0")}.mp3`
          : `segment_${String(i).padStart(3, "0")}.mp4`,
        duration: Math.floor(Math.random() * 300 + 30),
        assignedTo: assignee,
        status,
        labels: status === "completed" || status === "review"
          ? LABELS[ds.type].slice(0, Math.floor(Math.random() * 4 + 1))
          : [],
        annotations: status === "completed" || status === "review"
          ? generateAnnotations(ds.type, Math.floor(Math.random() * 300 + 30))
          : [],
        reviewNote: status === "rejected" ? "Label boundaries too imprecise, please redo." : "",
        completedAt: status === "completed" ? "2025-05-20" : null,
        createdAt: ds.createdAt,
      });
    }
  });
  return tasks;
};

function generateAnnotations(type, duration) {
  const count = Math.floor(Math.random() * 6 + 1);
  const labelPool = LABELS[type];
  const anns = [];
  for (let i = 0; i < count; i++) {
    const start = parseFloat((Math.random() * (duration - 5)).toFixed(2));
    const end = parseFloat((start + Math.random() * 15 + 1).toFixed(2));
    anns.push({
      id: `ann-${Math.random().toString(36).slice(2, 8)}`,
      start: Math.min(start, duration - 1),
      end: Math.min(end, duration),
      label: labelPool[Math.floor(Math.random() * labelPool.length)],
      note: "",
    });
  }
  return anns.sort((a, b) => a.start - b.start);
}

export const TASKS = generateTasks();

export const STATS = {
  totalTasks: TASKS.length,
  completed: TASKS.filter((t) => t.status === "completed").length,
  inReview: TASKS.filter((t) => t.status === "review").length,
  pending: TASKS.filter((t) => t.status === "pending").length,
  rejected: TASKS.filter((t) => t.status === "rejected").length,
  weeklyProgress: [
    { day: "Mon", tasks: 18 },
    { day: "Tue", tasks: 24 },
    { day: "Wed", tasks: 31 },
    { day: "Thu", tasks: 27 },
    { day: "Fri", tasks: 35 },
    { day: "Sat", tasks: 12 },
    { day: "Sun", tasks: 8 },
  ],
};
