import { useTaskStore } from "../../store/useTaskStore";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

export default function FilterBar() {
  const { filters, setFilters, clearFilters, tasks } = useTaskStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [assignees] = useState([...new Set(tasks.map(t => t.assignee))]);

  // Load filters from URL
  useEffect(() => {
    const urlFilters: any = {
      status: searchParams.getAll("status"),
      priority: searchParams.getAll("priority"),
      assignee: searchParams.getAll("assignee"),
      dueFrom: searchParams.get("dueFrom") || "",
      dueTo: searchParams.get("dueTo") || "",
    };
    setFilters(urlFilters);
  }, []);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    filters.status.forEach(s => params.append("status", s));
    filters.priority.forEach(p => params.append("priority", p));
    filters.assignee.forEach(a => params.append("assignee", a));
    if (filters.dueFrom) params.set("dueFrom", filters.dueFrom);
    if (filters.dueTo) params.set("dueTo", filters.dueTo);
    setSearchParams(params);
  }, [filters]);

  const toggleFilter = (key: "status" | "priority" | "assignee", value: string) => {
    const current = filters[key];
    setFilters({
      [key]: current.includes(value) ? current.filter(v => v !== value) : [...current, value],
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 px-6 py-3 bg-white border-b border-gray-200 shadow-sm">
      {/* Status */}
      {["todo", "inprogress", "review", "done"].map(s => (
        <button
          key={s}
          onClick={() => toggleFilter("status", s)}
          className={`px-2 py-1 text-xs rounded-full font-medium transition ${
            filters.status.includes(s) ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          {s}
        </button>
      ))}

      {/* Priority */}
      {["high", "medium", "low"].map(p => (
        <button
          key={p}
          onClick={() => toggleFilter("priority", p)}
          className={`px-2 py-1 text-xs rounded-full font-medium transition ${
            filters.priority.includes(p)
              ? p === "high" ? "bg-red-500 text-white"
              : p === "medium" ? "bg-yellow-400 text-white"
              : "bg-green-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          {p}
        </button>
      ))}

      {/* Assignee */}
      {assignees.map(a => (
        <button
          key={a}
          onClick={() => toggleFilter("assignee", a)}
          className={`px-2 py-1 text-xs rounded-full font-medium transition ${
            filters.assignee.includes(a) ? "bg-purple-500 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          {a}
        </button>
      ))}

      {/* Due Date */}
      <input
        type="date"
        value={filters.dueFrom}
        onChange={e => setFilters({ dueFrom: e.target.value })}
        className="px-2 py-1 border rounded text-xs"
        placeholder="From"
      />
      <input
        type="date"
        value={filters.dueTo}
        onChange={e => setFilters({ dueTo: e.target.value })}
        className="px-2 py-1 border rounded text-xs"
        placeholder="To"
      />

      {/* Clear */}
      {Object.values(filters).some(f => Array.isArray(f) ? f.length > 0 : f) && (
        <button
          onClick={clearFilters}
          className="ml-auto px-3 py-1 text-xs rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200"
        >
          Clear
        </button>
      )}
    </div>
  );
}