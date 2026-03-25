export type Task = {
  id: string;
  title: string;
  status: string;
  assignee?: string;
  dueDate?: string;
  startDate?: string;
  priority?: string;
};