export function label(value = "") {
  return value.replaceAll("_", " ").toLowerCase().replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());
}

export function compactId(value = "") {
  return value.slice(0, 8).toUpperCase();
}

export function formatTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function formatDate(value) {
  if (!value) return "No due date";
  return new Date(value).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

export function confidence(value) {
  return `${Math.round((value || 0) * 100)}%`;
}

export function statusTone(value = "") {
  if (["RESOLVED", "DONE"].includes(value)) return "success";
  if (["NEEDS_APPROVAL", "PRD_DRAFT", "VALIDATING"].includes(value)) return "warning";
  if (["ESCALATED", "BLOCKED"].includes(value)) return "danger";
  return "info";
}

export function statusSummary(value = "") {
  const summaries = {
    GATHERING_CONTEXT: "Context gathering",
    CLASSIFIED: "Path selected",
    INVESTIGATING: "Evidence in progress",
    PRD_DRAFT: "PRD ready for review",
    NEEDS_APPROVAL: "Human review needed",
    VALIDATING: "Validation running",
    RESOLVED: "Outcome validated",
    REOPENED: "Needs another pass",
    ESCALATED: "Human escalation"
  };
  return summaries[value] || label(value);
}
