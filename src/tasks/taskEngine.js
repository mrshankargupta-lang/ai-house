export const TaskState = {
  BACKLOG: "BACKLOG",
  PLANNED: "PLANNED",
  IN_PROGRESS: "IN_PROGRESS",
  TESTING: "TESTING",
  VERIFIED: "VERIFIED"
};

export class TaskEngine {
  constructor() { this.tasks = new Map(); }
  createTask(id, description, assignedAgent = "Architect") {
    const task = { id, description, assignedAgent, state: TaskState.BACKLOG, history: [] };
    this.tasks.set(id, task);
    return task;
  }
  transition(id, newState, reason = "") {
    const task = this.tasks.get(id);
    if (task) {
      task.state = newState;
      task.history.push({ state: newState, reason, timestamp: new Date().toISOString() });
    }
    return task;
  }
  getAllTasks() { return Array.from(this.tasks.values()); }
}
