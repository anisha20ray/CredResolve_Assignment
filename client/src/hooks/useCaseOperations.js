import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";

export function useCaseOperations() {
  const [cases, setCases] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState("");
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = async (caseId = selectedId) => {
    const [rows, systemHealth] = await Promise.all([api.listCases(), api.health()]);
    setCases(rows);
    setHealth(systemHealth);
    if (caseId) setSelected(await api.getCase(caseId));
  };

  useEffect(() => {
    refresh().catch((err) => setError(err.message));
  }, []);

  const current = selected || cases.find((item) => item.id === selectedId);
  const stats = useMemo(() => ({
    total: cases.length,
    open: cases.filter((item) => !["RESOLVED", "ESCALATED"].includes(item.status)).length,
    approvals: cases.filter((item) => item.status === "NEEDS_APPROVAL").length,
    resolved: cases.filter((item) => item.status === "RESOLVED").length
  }), [cases]);

  async function run(task) {
    setLoading(true);
    setError("");
    try {
      const updated = await task();
      if (updated?.id) {
        setSelectedId(updated.id);
        setSelected(updated);
      }
      await refresh(updated?.id || selectedId);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function createCase(message) { return run(() => api.createCase(message)); }
  function sendMessage(event) {
    event.preventDefault();
    if (!draft.trim() || !current) return;
    const message = draft.trim();
    setDraft("");
    return run(() => api.sendMessage(current.id, message));
  }
  function selectCase(id) {
    setSelectedId(id);
    api.getCase(id).then(setSelected).catch((err) => setError(err.message));
  }
  function performAction(action) {
    if (!current) return;
    const actions = {
      submitApproval: () => api.submitApproval(current.id),
      approve: () => api.approve(current.id),
      reject: () => api.reject(current.id, "Reviewer requested more evidence"),
      validate: () => api.validate(current.id),
      ticket: () => api.createTicket(current.id, current.title, "Follow up on the investigation artifact and proposed resolution.")
    };
    return run(actions[action]);
  }
  function createFollowUp(message, dueAt) {
    if (!current || !message.trim()) return;
    return run(() => api.createFollowUp(current.id, message.trim(), dueAt || null));
  }
  function completeFollowUp(followUpId) {
    if (!current) return;
    return run(() => api.completeFollowUp(current.id, followUpId));
  }
  function updateTicketStatus(ticketId, status) {
    if (!current) return;
    return run(() => api.updateTicket(current.id, ticketId, status));
  }
  function goHome() {
    setSelected(null);
    setSelectedId(null);
  }

  return { cases, current, draft, setDraft, health, loading, error, setError, stats, createCase, sendMessage, selectCase, performAction, createFollowUp, completeFollowUp, updateTicketStatus, goHome };
}
