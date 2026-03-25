import { useState, useEffect } from "react";
import { useTaskStore } from "./store/useTaskStore";
import PresenceBar from "./features/presence/PresenceBar";
import FilterBar from "./features/filters/FilterBar";
import Kanban from "./features/kanban/Kanban";
import ListView from "./features/list/ListView";
import TimelineView from "./features/timeline/TimelineView";

type View = "kanban" | "list" | "timeline";

export default function App() {
  const [view, setView] = useState<View>("kanban");
  const moveUsers = useTaskStore((s) => s.moveUsersRandomly);

  useEffect(() => {
    const interval = setInterval(moveUsers, 2000);
    return () => clearInterval(interval);
  }, [moveUsers]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* ===================== HEADER ===================== */}
      <div className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-gray-900">Project Tracker</h1>
            <span className="text-sm text-gray-500">Manage tasks efficiently</span>
          </div>

          {/* View Switcher */}
          <div className="flex items-center bg-gray-200/70 rounded-md p-[2px]">
            {["kanban", "list", "timeline"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v as View)}
                className={`px-3 py-1 text-sm rounded transition-all font-medium ${
                  view === v
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ===================== PRESENCE BAR ===================== */}
      <PresenceBar />

      {/* ===================== FILTER BAR ===================== */}
      <FilterBar />

      {/* ===================== MAIN CONTENT ===================== */}
      <div className="flex-1 overflow-auto p-6">
        {view === "kanban" && <Kanban />}
        {view === "list" && <ListView />}
        {view === "timeline" && <TimelineView />}
      </div>
    </div>
  );
}