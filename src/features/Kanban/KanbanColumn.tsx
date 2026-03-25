import TaskCard from "./TaskCard";
import { useTaskStore } from "../../store/useTaskStore";

interface Props { title: string; tasks: any[]; statusKey: string; }

export default function KanbanColumn({ title, tasks, statusKey }: Props) {
  const draggingTaskId = useTaskStore((s) => s.draggingTaskId);
  const hoverColumn = useTaskStore((s) => s.hoverColumn);

  return (
    <div
      data-column-key={statusKey}
      className={`flex flex-col rounded-2xl h-full transition-all duration-200
        ${hoverColumn === statusKey ? "bg-blue-50 border border-blue-300 shadow-inner" : "bg-white shadow-lg"}`}
    >
      {/* Column Header */}
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="font-semibold text-gray-700">{title}</h2>
        <span className="text-gray-500 font-medium">{tasks.length}</span>
      </div>

      {/* Scrollable Tasks */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-3">
        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-6 border-dashed border-2 border-gray-300 rounded-xl text-gray-400 text-sm">
            <svg className="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-6h6v6m2 4H7a2 2 0 01-2-2V7a2 2 0 012-2h3m10 0h-3a2 2 0 00-2 2v12a2 2 0 002 2h3a2 2 0 002-2V7a2 2 0 00-2-2z"/>
            </svg>
            No tasks in this column
          </div>
        )}

        {tasks.map((task) =>
          task.id === draggingTaskId ? (
            <div key={task.id} style={{ height: task._height || 80 }}
              className="bg-gray-200 rounded-xl border-2 border-dashed" />
          ) : (
            <TaskCard key={task.id} task={task} />
          )
        )}
      </div>
    </div>
  );
}