export const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "BLOCKED", "DONE"];

export const TERMINAL_CASE_STATUSES = ["RESOLVED", "ESCALATED"];

export function isTerminalCase(status) {
  return TERMINAL_CASE_STATUSES.includes(status);
}
