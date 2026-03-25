// src/store/useTaskStore.ts
import { create } from "zustand";

// ----------------------
// TYPES
// ----------------------
export type Task = {
  id: string;
  title: string;
  status: "todo" | "inprogress" | "review" | "done";
  priority: "high" | "medium" | "low";
  assignee: string;
  startDate?: string;
  dueDate: string;
  _height?: number;
};

export type SimUser = {
  id: string;
  name: string;
  color: string;
  currentTaskId: string | null;
};

export type Filters = {
  status: string[];
  priority: string[];
  assignee: string[];
  dueFrom: string;
  dueTo: string;
};

type TaskStore = {
  tasks: Task[];
  filteredTasks: Task[];
  filters: Filters;
  draggingTaskId: string | null;
  hoverColumn: string | null;
  users: SimUser[];
  setDraggingTask: (id: string | null) => void;
  setHoverColumn: (col: string | null) => void;
  updateTaskStatus: (id: string, status: string) => void;
  moveUsersRandomly: () => void;
  setFilters: (newFilters: Partial<Filters>) => void;
  clearFilters: () => void;
  applyFilters: () => void;
};

// ----------------------
// DATA GENERATOR
// ----------------------
const NAMES = ["Sakshi", "John", "Alice", "Bob", "Mia", "Leo"];
const STATUSES: Task["status"][] = ["todo", "inprogress", "review", "done"];
const PRIORITIES: Task["priority"][] = ["high", "medium", "low"];

function randomDate(start: Date, end: Date) {
  const d = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return d.toISOString().split("T")[0]; // yyyy-mm-dd
}

function generateTasks(count: number): Task[] {
  return Array.from({ length: count }, (_, i) => {
    const hasStartDate = Math.random() > 0.2; // 20% missing startDate
    const startDate = hasStartDate ? randomDate(new Date(2026, 2, 1), new Date(2026, 2, 15)) : undefined;
    const dueDate = randomDate(new Date(2026, 2, 1), new Date(2026, 2, 31));
    return {
      id: String(i + 1),
      title: `Task ${i + 1}`,
      status: STATUSES[i % STATUSES.length],
      priority: PRIORITIES[i % PRIORITIES.length],
      assignee: NAMES[i % NAMES.length],
      startDate,
      dueDate,
    };
  });
}

// ----------------------
// INITIAL TASKS & USERS
// ----------------------
const initialTasks = generateTasks(500);

const initialUsers: SimUser[] = NAMES.map((n, idx) => ({
  id: `u${idx + 1}`,
  name: n,
  color: ["bg-red-500", "bg-blue-500", "bg-green-500", "bg-purple-500", "bg-yellow-500", "bg-pink-500"][idx],
  currentTaskId: String(idx + 1),
}));

// ----------------------
// ZUSTAND STORE
// ----------------------
export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: initialTasks,
  filteredTasks: initialTasks,
  filters: { status: [], priority: [], assignee: [], dueFrom: "", dueTo: "" },
  draggingTaskId: null,
  hoverColumn: null,
  users: initialUsers,

  // ----------------------
  // Drag & Hover
  // ----------------------
  setDraggingTask: (id) => set({ draggingTaskId: id }),
  setHoverColumn: (col) => set({ hoverColumn: col }),

  // ----------------------
  // Update Task
  // ----------------------
  updateTaskStatus: (id, status) => {
    const updatedTasks = get().tasks.map((t) =>
      t.id === id ? { ...t, status } : t
    );
    set({ tasks: updatedTasks });
    get().applyFilters();
  },

  // ----------------------
  // Simulate users moving
  // ----------------------
  moveUsersRandomly: () => {
    const taskIds = get().tasks.map((t) => t.id);
    set((state) => {
      const activeCount = Math.floor(Math.random() * 3) + 2;
      const shuffled = [...state.users].sort(() => 0.5 - Math.random()).slice(0, activeCount);
      return {
        users: state.users.map((u) => ({
          ...u,
          currentTaskId: shuffled.find((s) => s.id === u.id)
            ? taskIds[Math.floor(Math.random() * taskIds.length)]
            : null,
        })),
      };
    });
  },

  // ----------------------
  // Filters
  // ----------------------
  setFilters: (newFilters) => {
    set((state) => ({ filters: { ...state.filters, ...newFilters } }));
    get().applyFilters();
  },

  clearFilters: () => {
    set({
      filters: { status: [], priority: [], assignee: [], dueFrom: "", dueTo: "" },
      filteredTasks: get().tasks,
    });
  },

  applyFilters: () => {
    const { tasks, filters } = get();
    const filtered = tasks.filter((t) => {
      if (filters.status.length && !filters.status.includes(t.status)) return false;
      if (filters.priority.length && !filters.priority.includes(t.priority)) return false;
      if (filters.assignee.length && !filters.assignee.includes(t.assignee)) return false;
      if (filters.dueFrom && t.dueDate < filters.dueFrom) return false;
      if (filters.dueTo && t.dueDate > filters.dueTo) return false;
      return true;
    });
    set({ filteredTasks: filtered });
  },
}));