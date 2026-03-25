import { useTaskStore } from "../../store/useTaskStore";
import { useRef, useState, useEffect } from "react";

const DAY_WIDTH = 40;
const TASK_COL_WIDTH = 220;
const ROW_HEIGHT = 56;
const BUFFER = 5;

function getDaysInMonth() {
  const now = new Date();
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return Array.from({ length: days }, (_, i) => i + 1);
}

function getDatePosition(date?: string) {
  return date ? new Date(date).getDate() : 1;
}

function getPriorityColor(priority?: string) {
  if (priority === "high") return "bg-red-500";
  if (priority === "medium") return "bg-yellow-500";
  return "bg-green-500";
}

export default function TimelineView() {
  const filteredTasks = useTaskStore((s) => s.filteredTasks) || [];
  const days = getDaysInMonth();

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(600);

  useEffect(() => {
    setContainerHeight(containerRef.current?.clientHeight || 600);
  }, []);

  const onScroll = () => setScrollTop(containerRef.current?.scrollTop || 0);

  if (!filteredTasks.length) {
    return <div className="flex items-center justify-center h-[60vh] text-gray-400">No timeline data</div>;
  }

  const totalHeight = filteredTasks.length * ROW_HEIGHT;
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const visibleTasks = filteredTasks.slice(startIndex, startIndex + Math.ceil(containerHeight / ROW_HEIGHT) + BUFFER * 2);

  const today = new Date().getDate();

  return (
    <div className="h-full p-6 bg-gradient-to-br from-gray-50 to-gray-100 overflow-auto">
      <div className="overflow-auto rounded-xl border bg-white shadow-md min-w-[100%]">
        <div className="relative min-w-[calc(220px+40px*31)]">
          <div className="flex border-b sticky top-0 bg-gray-50 z-10">
            <div className="p-3 font-medium border-r bg-white sticky left-0 z-20" style={{ width: TASK_COL_WIDTH }}>
              Task
            </div>
            {days.map((d) => (
              <div key={d} style={{ width: DAY_WIDTH }} className={`text-xs text-center border-l py-2 relative ${d === today ? "bg-orange-100" : ""}`}>
                {d}
                {d === today && <div className="absolute top-0 left-1/2 h-full w-[2px] bg-orange-500"></div>}
              </div>
            ))}
          </div>

          <div ref={containerRef} onScroll={onScroll} className="relative overflow-y-auto" style={{ height: 500 }}>
            <div style={{ height: totalHeight }}>
              {visibleTasks.map((task, i) => {
                const index = startIndex + i;
                const start = getDatePosition(task.startDate || task.dueDate);
                const end = getDatePosition(task.dueDate);

                return (
                  <div key={task.id} className="flex border-b absolute left-0 right-0" style={{ top: index * ROW_HEIGHT, height: ROW_HEIGHT }}>
                    <div className="px-3 flex items-center border-r bg-white sticky left-0 z-10" style={{ width: TASK_COL_WIDTH }}>
                      {task.title}
                    </div>
                    <div className="relative flex-1">
                      <div
                        className={`absolute top-3 h-8 rounded text-white text-xs px-2 flex items-center ${getPriorityColor(task.priority)}`}
                        style={{ left: (start - 1) * DAY_WIDTH, width: Math.max((end - start + 1) * DAY_WIDTH, DAY_WIDTH) }}
                      >
                        {task.title}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}