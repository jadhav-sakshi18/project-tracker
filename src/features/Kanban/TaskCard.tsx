import { useState, useRef } from "react";
import { useTaskStore } from "../../store/useTaskStore";

export default function TaskCard({ task }: any) {
  const users = useTaskStore((s) => s.users);
  const activeUsers = users.filter((u) => u.currentTaskId === task.id);
  const updateTaskStatus = useTaskStore((s) => s.updateTaskStatus);
  const setDraggingTask = useTaskStore((s) => s.setDraggingTask);
  const setHoverColumn = useTaskStore((s) => s.setHoverColumn);

  const [isDragging, setIsDragging] = useState(false);
  const [isDropping, setIsDropping] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragStyle, setDragStyle] = useState({ top: 0, left: 0, width: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    task._height = rect.height;
    setDraggingTask(task.id);
    setIsDragging(true);
    document.body.style.userSelect = "none";

    setDragStyle({ top: rect.top + window.scrollY, left: rect.left + window.scrollX, width: rect.width });

    const pointerMove = (moveEvent: PointerEvent) => {
      setDragStyle({
        top: moveEvent.clientY - rect.height / 2 + window.scrollY,
        left: moveEvent.clientX - rect.width / 2 + window.scrollX,
        width: rect.width,
      });
      const el = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
      const column = el?.closest("[data-column-key]") as HTMLElement;
      setHoverColumn(column?.dataset.columnKey || null);
    };

    const pointerUp = (upEvent: PointerEvent) => {
      setIsDragging(false);
      const el = document.elementFromPoint(upEvent.clientX, upEvent.clientY);
      const column = el?.closest("[data-column-key]") as HTMLElement;
      if (column) updateTaskStatus(task.id, column.dataset.columnKey!);
      else {
        setIsDropping(true);
        setTimeout(() => setIsDropping(false), 200);
      }
      setDraggingTask(null);
      setHoverColumn(null);
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("pointerup", pointerUp);
    };

    window.addEventListener("pointermove", pointerMove);
    window.addEventListener("pointerup", pointerUp);
  };

  const renderDueDate = (date?: string) => {
    if (!date) return null;
    const diff = Math.floor((new Date().getTime() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
    if (diff > 7) return <span className="text-red-600 font-medium">{diff} days overdue</span>;
    if (diff > 0) return <span className="text-red-500">Overdue</span>;
    if (diff === 0) return <span className="text-orange-500">Due Today</span>;
    return <span className="text-gray-500">Due {new Date(date).toLocaleDateString()}</span>;
  };

  return (
    <>
      {/* Drag preview */}
      {isDragging && (
        <div className="fixed z-50 p-4 rounded-xl shadow-2xl bg-white/95 backdrop-blur border opacity-90 scale-105 pointer-events-none"
          style={{ top: dragStyle.top, left: dragStyle.left, width: dragStyle.width }}>
          <div className="text-sm font-medium">{task.title}</div>
        </div>
      )}

      {/* Card */}
      <div
        ref={cardRef}
        onPointerDown={handlePointerDown}
        className={`bg-white p-4 rounded-xl border border-gray-200 shadow-md
          ${isDragging ? "opacity-30 scale-95 cursor-grabbing" : "cursor-grab"}
          ${isDropping ? "transition-all duration-200" : ""}
          hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200`}
      >
        <div className="text-sm font-semibold text-gray-800 mb-2">{task.title}</div>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-medium">
              {task.assignee?.slice(0, 2).toUpperCase()}
            </div>
            <span className="text-xs text-gray-600">{task.assignee}</span>
          </div>

          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            task.priority === "high" ? "bg-red-200 text-red-600" :
            task.priority === "medium" ? "bg-yellow-200 text-yellow-700" :
            "bg-green-200 text-green-600"}`}>
            {task.priority}
          </span>
        </div>

        <div className="text-xs mt-3">{renderDueDate(task.dueDate)}</div>

        {/* Live Collaboration Avatars */}
        {activeUsers.length > 0 && (
          <div className="relative mt-3 h-6">
            {activeUsers.slice(0, 2).map((u, i) => (
              <div key={u.id} className={`absolute w-6 h-6 rounded-full text-white text-[10px] flex items-center justify-center ${u.color} border-2 border-white shadow-sm`}
                style={{ left: `${i * 14}px`, transition: "left 0.4s ease, transform 0.4s ease" }}>
                {u.name[0]}
              </div>
            ))}
            {activeUsers.length > 2 && (
              <div key="more" className="absolute w-6 h-6 rounded-full bg-gray-300 text-[10px] flex items-center justify-center border-2 border-white shadow-sm"
                style={{ left: `${2 * 14}px`, transition: "left 0.4s ease, transform 0.4s ease, opacity 0.3s ease" }}>
                +{activeUsers.length - 2}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}