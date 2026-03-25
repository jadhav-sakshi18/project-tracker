import { useTaskStore } from "../../store/useTaskStore";

export default function PresenceBar() {
  const users = useTaskStore((s) => s.users);
  const activeUsers = users.filter((u) => u.currentTaskId);

  if (!activeUsers.length) return null;

  return (
    <div className="flex items-center gap-3 px-6 py-2 bg-gray-50 border-b border-gray-200 shadow-sm z-20 sticky top-[64px]">
      <div className="flex -space-x-3">
        {activeUsers.slice(0, 3).map((u) => (
          <div
            key={u.id}
            className={`w-8 h-8 rounded-full border-2 border-white text-white text-xs flex items-center justify-center ${u.color} shadow-sm`}
            title={u.name}
          >
            {u.name[0]}
          </div>
        ))}
        {activeUsers.length > 3 && (
          <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-700 text-xs flex items-center justify-center border-2 border-white shadow-sm">
            +{activeUsers.length - 3}
          </div>
        )}
      </div>
      <span className="text-gray-600 text-sm font-medium">
        {activeUsers.length} {activeUsers.length === 1 ? "person is" : "people are"} viewing this board
      </span>
    </div>
  );
}