import { createContext, useContext, useState, useCallback } from "react";
import { USERS, DATASETS, TASKS as INITIAL_TASKS, STATS } from "../data/mockData";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(USERS);
  const [datasets, setDatasets] = useState(DATASETS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const login = useCallback((userId) => {
    const user = USERS.find((u) => u.id === userId);
    setCurrentUser(user || null);
  }, []);

  const logout = useCallback(() => setCurrentUser(null), []);

  const updateTask = useCallback((taskId, updates) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t))
    );
  }, []);

  const approveTask = useCallback((taskId) => {
    updateTask(taskId, { status: "completed", completedAt: new Date().toISOString().split("T")[0] });
  }, [updateTask]);

  const rejectTask = useCallback((taskId, note) => {
    updateTask(taskId, { status: "rejected", reviewNote: note });
  }, [updateTask]);

  const submitTask = useCallback((taskId, annotations, labels) => {
    updateTask(taskId, { status: "review", annotations, labels });
  }, [updateTask]);

  const addUser = useCallback((user) => {
    setUsers((prev) => [...prev, { ...user, id: Date.now(), tasksCompleted: 0, accuracy: 0 }]);
  }, []);

  const toggleUserStatus = useCallback((userId) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, status: u.status === "active" ? "inactive" : "active" } : u
      )
    );
  }, []);

  const addDataset = useCallback((dataset) => {
    const newDataset = {
      ...dataset,
      id: `ds-${String(Date.now()).slice(-4)}`,
      createdAt: new Date().toISOString().split("T")[0],
    };
    setDatasets((prev) => [...prev, newDataset]);
  }, []);

  const getMyTasks = useCallback(
    (userId) => tasks.filter((t) => t.assignedTo === userId),
    [tasks]
  );

  const getTasksByDataset = useCallback(
    (datasetId) => tasks.filter((t) => t.datasetId === datasetId),
    [tasks]
  );

  const stats = {
    ...STATS,
    totalTasks: tasks.length,
    completed: tasks.filter((t) => t.status === "completed").length,
    inReview: tasks.filter((t) => t.status === "review").length,
    pending: tasks.filter((t) => t.status === "pending").length,
    rejected: tasks.filter((t) => t.status === "rejected").length,
  };

  return (
    <AppContext.Provider
      value={{
        currentUser, login, logout,
        users, addUser, toggleUserStatus,
        datasets, addDataset,
        tasks, updateTask, approveTask, rejectTask, submitTask,
        getMyTasks, getTasksByDataset,
        stats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
