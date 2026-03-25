import { useTaskStore } from "../../store/useTaskStore";
import { useState, useRef, useEffect } from "react";

const ROW_HEIGHT = 56;
const BUFFER = 5;

type SortKey = "title" | "priority" | "dueDate";

export default function ListView() {
  const { filteredTasks, updateTaskStatus, clearFilters } = useTaskStore();

  const [sortKey, setSortKey] = useState<SortKey>("title");
  const [direction, setDirection] = useState<"asc" | "desc">("asc");

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(500);

  useEffect(() => {
    setContainerHeight(containerRef.current?.clientHeight || 500);
  }, []);

  const onScroll = () => setScrollTop(containerRef.current?.scrollTop || 0);

  // --------------------------
  // SORTING
  // --------------------------
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortKey === "title") {
      return direction === "asc"
        ? a.title.localeCompare(b.title)
        : b.title.localeCompare(a.title);
    }

    if (sortKey === "priority") {
      const order = { high: 3, medium: 2, low: 1 };
      return direction === "asc"
        ? order[b.priority] - order[a.priority]
        : order[a.priority] - order[b.priority];
    }

    if (sortKey === "dueDate") {
      return direction === "asc"
        ? new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        : new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
    }

    return 0;
  });

  
  // EMPTY STATE
  
  if (!sortedTasks.length) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400">
        <p className="text-lg font-medium">No tasks found</p>
        <button
          onClick={clearFilters}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 transition"
        >
          Clear filters
        </button>
      </div>
    );
  }

  // --------------------------
  // VIRTUAL SCROLL CALCULATIONS
  // --------------------------
  const totalHeight = sortedTasks.length * ROW_HEIGHT;
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const visibleCount = Math.ceil(containerHeight / ROW_HEIGHT);
  const visibleTasks = sortedTasks.slice(
    startIndex,
    startIndex + visibleCount + BUFFER * 2
  );

  // --------------------------
  // HEADER SORT HANDLERS
  // --------------------------
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setDirection(direction === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setDirection("asc");
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return "↕";
    return direction === "asc" ? "↑" : "↓";
  };

  const renderDueDate = (date: string) => {
    const diff = Math.floor(
      (new Date().getTime() - new Date(date).getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diff > 7) return <span className="text-red-600 font-medium">{diff} days overdue</span>;
    if (diff > 0) return <span className="text-red-500 font-medium">Overdue</span>;
    if (diff === 0) return <span className="text-orange-500 font-medium">Due Today</span>;

    return <span className="text-gray-500">{new Date(date).toLocaleDateString()}</span>;
  };

  return (
    <div className="h-full p-6 bg-gray-100">
      <div className="border rounded-xl bg-white shadow-lg overflow-hidden">
        {/* HEADER */}
        <div className="grid grid-cols-5 border-b bg-gray-50 text-gray-600 font-semibold text-xs">
          {[
            { label: "Title", key: "title" },
            { label: "Assignee", key: null },
            { label: "Priority", key: "priority" },
            { label: "Due Date", key: "dueDate" },
            { label: "Status", key: null },
          ].map((col, i) => (
            <div
              key={i}
              onClick={() => col.key && handleSort(col.key as SortKey)}
              className={`px-4 py-3 flex items-center gap-1 ${
                col.key ? "cursor-pointer hover:bg-gray-200 transition-colors" : ""
              }`}
            >
              {col.label}
              {col.key && <span className="text-[10px]">{renderSortIcon(col.key as SortKey)}</span>}
            </div>
          ))}
        </div>

        {/* BODY */}
        <div
          ref={containerRef}
          onScroll={onScroll}
          className="relative overflow-y-auto"
          style={{ height: 500 }}
        >
          <div style={{ height: totalHeight }}>
            {visibleTasks.map((task, i) => {
              const index = startIndex + i;

              return (
                <div
                  key={task.id}
                  className="grid grid-cols-5 items-center border-b bg-white shadow-sm hover:shadow-md rounded-md absolute left-0 right-0 transition-all duration-150"
                  style={{ top: index * ROW_HEIGHT, height: ROW_HEIGHT }}
                >
                  {/* Title */}
                  <div className="px-4 font-medium text-gray-800">{task.title}</div>

                  {/* Assignee */}
                  <div className="px-4 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-indigo-500 text-white text-xs flex items-center justify-center">
                      {task.assignee.slice(0, 2).toUpperCase()}
                    </div>
                    <span className="text-gray-700 text-xs">{task.assignee}</span>
                  </div>

                  {/* Priority */}
                  <div className="px-4">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        task.priority === "high"
                          ? "bg-red-100 text-red-700"
                          : task.priority === "medium"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>

                  {/* Due Date */}
                  <div className="px-4 text-xs">{renderDueDate(task.dueDate)}</div>

                  {/* Status Dropdown */}
                  <div className="px-4">
                    <select
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                      className="text-xs border border-gray-200 rounded-md px-2 py-1 bg-white shadow-sm"
                    >
                      <option value="todo">To Do</option>
                      <option value="inprogress">In Progress</option>
                      <option value="review">In Review</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}