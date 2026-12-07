import { useEffect, lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { useDiagramStore } from "@/store/useDiagramStore";
import { ProjectDashboard } from "@/components/dashboard/ProjectDashboard";

const Workspace = lazy(() =>
  import("@/components/workspace/Workspace").then((m) => ({ default: m.Workspace }))
);

function WorkspaceLoadingFallback() {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400">
      <Loader2 className="w-6 h-6 animate-spin text-app-accent-text" />
    </div>
  );
}

export default function App() {
  const activeProject = useDiagramStore((state) => state.activeProject);

  useEffect(() => {
    document.title = `Power Diagram v${__APP_VERSION__} - ERD Studio`;

    // Desvanecer suavemente la pantalla de carga inicial una vez montada la aplicación
    const splash = document.getElementById("app-splash");
    if (splash) {
      const timer = setTimeout(() => {
        splash.classList.add("splash-fade-out");
        const removeTimer = setTimeout(() => {
          splash.remove();
        }, 400);
        return () => clearTimeout(removeTimer);
      }, 350);

      return () => clearTimeout(timer);
    }
  }, []);

  if (!activeProject) {
    return <ProjectDashboard />;
  }

  return (
    <Suspense fallback={<WorkspaceLoadingFallback />}>
      <Workspace />
    </Suspense>
  );
}
