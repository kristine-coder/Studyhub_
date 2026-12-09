const {
  STATUS,
  MESSAGES,
  validateCreateTask,
} = require('../server/src/services/tasks');

class Group {
  constructor(name, members) {
    this.name = name;
    this.members = new Set(members);
    this.tasks = [];
  }

  createTask({ title, description = '', dueDate, assignee = null, today, confirmPastDueDate = false }) {
    const validation = validateCreateTask({ title, dueDate, today, confirmPastDueDate });
    if (!validation.ok) {
      return {
        saved: false,
        needsConfirmation: Boolean(validation.needsConfirmation),
        message: validation.message,
      };
    }

    const task = {
      title: title.trim(),
      description,
      dueDate,
      assignee,
      status: STATUS.TODO,
    };
    this.tasks.push(task);
    return { saved: true, task };
  }

  dashboardFor(member) {
    return this.tasks.filter((task) => task.assignee === member);
  }
}

module.exports = { Group, STATUS, MESSAGES };
