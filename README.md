# Project Tracker

A responsive project management application built with **React** and **TypeScript**. Track tasks using Kanban, List, and Timeline views, with live collaboration indicators and virtual scrolling for large datasets.

---

## Features

- **Kanban View** – Drag-and-drop tasks between columns (To Do, In Progress, Review, Done)
- **List View** – Virtualized list of tasks with sorting by title, priority, and due date
- **Timeline View** – Visualize task schedules across the month
- **Filters** – Filter tasks by status, priority, assignee, and due dates
- **Live Collaboration** – Simulated users working on tasks with avatars
- **Responsive Design** – Works on desktop and tablet

---

## Tech Stack

- **Framework:** React + TypeScript  
- **Styling:** Tailwind CSS  
- **State Management:** Zustand  
- **No UI libraries:** All buttons, dropdowns, badges, and modals are custom-built  
- **No drag-and-drop libraries** – Drag-and-drop implemented manually  
- **Virtual Scrolling** – Custom implementation for performance

---

State Management Decision

Zustand was chosen for simplicity and performance. It allows centralized state management without boilerplate, making it easy to update tasks, filters, and simulate live collaboration. Zustand is also lightweight, which helps with fast re-renders and virtual scrolling.

Virtual Scrolling
Both ListView and TimelineView use a custom virtual scroll technique.
Only the visible portion of the list or timeline is rendered at any time.
This reduces DOM nodes, keeping performance smooth even with 500+ tasks.
Scroll calculations account for buffer rows above and below to prevent flickering.

Drag-and-Drop Approach
Dragging is implemented with pointer events (pointerdown, pointermove, pointerup).
A drag preview follows the cursor while the original task placeholder maintains layout.
Layout shift is prevented by reserving the original space for the task during dragging.
Dropping updates the task's status in the store, and filters are reapplied automatically.

Challenges & Refactoring

Hardest UI problem: Implementing drag-and-drop with a live placeholder without causing layout shift.

How it was solved: Using absolute positioning for the drag preview and reserving space in the column for the original task.

Refactor: With more time, I would implement multi-column drag-and-drop with snapping and improve keyboard accessibility.



