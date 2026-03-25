// src/features/kanban/Kanban.tsx
import { useEffect } from "react";
import KanbanColumn from "./KanbanColumn";
import { useTaskStore } from "../../store/useTaskStore";

const columns = [
  { key: "todo", title: "To Do" },
  { key: "inprogress", title: "In Progress" },
  { key: "review", title: "In Review" },
  { key: "done", title: "Done" },
];

export default function Kanban() {
  const tasks = useTaskStore((s) => s.filteredTasks) || [];
  const moveUsers = useTaskStore((s) => s.moveUsersRandomly);

  useEffect(() => {
    const interval = setInterval(moveUsers, 2000);
    return () => clearInterval(interval);
  }, [moveUsers]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 h-full min-h-0">
  {columns.map((col) => {
    const columnTasks = tasks.filter((t) => t.status === col.key);
    return (
      <KanbanColumn
        key={col.key}
        title={col.title}
        tasks={columnTasks}
        statusKey={col.key}
      />
    );
  })}
</div>
  );
}