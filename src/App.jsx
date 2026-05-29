import { useState } from "react";
import { useApp } from "./context/AppContext";
import LoginPage from "./pages/LoginPage";
import Sidebar from "./components/Sidebar";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminDatasets from "./pages/admin/AdminDatasets";
import AdminReview from "./pages/admin/AdminReview";
import MyTasks from "./pages/annotator/MyTasks";
import AnnotatePage from "./pages/annotator/AnnotatePage";

export default function App() {
  const { currentUser } = useApp();
  const [activePage, setActivePage] = useState(null);
  const [annotatingTask, setAnnotatingTask] = useState(null);

  if (!currentUser) return <LoginPage />;

  // Default page based on role
  const defaultPage = currentUser.role === "admin" ? "dashboard" : "my-tasks";
  const page = activePage || defaultPage;

  const handleNavigate = (p) => {
    setActivePage(p);
    setAnnotatingTask(null);
  };

  const handleAnnotate = (task) => {
    setAnnotatingTask(task);
    setActivePage("annotate");
  };

  const handleBackFromAnnotate = () => {
    setAnnotatingTask(null);
    setActivePage("my-tasks");
  };

  // Full-screen annotate page (no sidebar)
  if (page === "annotate") {
    return (
      <div style={{ background: "#0a0f1e", minHeight: "100vh" }}>
        <AnnotatePage task={annotatingTask} onBack={handleBackFromAnnotate} />
      </div>
    );
  }

  const renderPage = () => {
    if (currentUser.role === "admin") {
      switch (page) {
        case "dashboard": return <AdminDashboard />;
        case "users":     return <AdminUsers />;
        case "datasets":  return <AdminDatasets />;
        case "review":    return <AdminReview />;
        default:          return <AdminDashboard />;
      }
    } else {
      switch (page) {
        case "my-tasks": return <MyTasks onAnnotate={handleAnnotate} />;
        default:         return <MyTasks onAnnotate={handleAnnotate} />;
      }
    }
  };

  return (
    <div className="app-shell">
      <Sidebar activePage={page} onNavigate={handleNavigate} />
      <main className="app-main">{renderPage()}</main>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0f1e; font-family: 'DM Sans', sans-serif; color: #fff; }
        .app-shell { display: flex; min-height: 100vh; }
        .app-main { margin-left: 220px; flex: 1; min-height: 100vh; overflow-y: auto; }
      `}</style>
    </div>
  );
}
