const STATUS = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
};

const MESSAGES = {
  titleMissing: 'Please enter a title',
  confirmPastDueDate: 'The due date is in the past. Do you want to save the task anyway?',
};

function validateCreateTask({ title, dueDate, today, confirmPastDueDate = false }) {
  if (!title || String(title).trim() === '') {
    return { ok: false, message: MESSAGES.titleMissing };
  }
  if (dueDate && today && dueDate < today && !confirmPastDueDate) {
    return { ok: false, needsConfirmation: true, message: MESSAGES.confirmPastDueDate };
  }
  return { ok: true };
}

module.exports = { STATUS, MESSAGES, validateCreateTask };
