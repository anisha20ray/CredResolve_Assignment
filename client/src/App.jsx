import { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";
import { Icon } from "./components/icons.jsx";
import Dashboard from "./components/Dashboard.jsx";
import CaseWorkspace from "./components/CaseWorkspace.jsx";
import { Eyebrow } from "./components/ui.jsx";

const samples = [
  "The collection dashboard is showing incorrect numbers.",
  "We need AI to improve agent productivity.",
  "The system is not allowing agents to call customers after 7 PM."
];

export default function App() {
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

  function createCase(message) {
    return run(() => api.createCase(message));
  }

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

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Icon name="spark" size={17} /></span><span>IssuePilot</span><small>OPS OS</small></div>
      <button className="new-case-button" onClick={goHome}><span><Icon name="plus" size={16} /></span>New case <kbd>N</kbd></button>
      <nav className="primary-nav"><Eyebrow>WORKSPACE</Eyebrow><button className="nav-link active" onClick={goHome}><Icon name="grid" size={16} />Overview<span>{cases.length}</span></button><button className="nav-link" onClick={goHome}><Icon name="layers" size={16} />All cases<span>↗</span></button><button className="nav-link" onClick={goHome}><Icon name="pulse" size={16} />Evaluations</button></nav>
      <div className="sidebar-bottom"><div className="operator-card"><span className="operator-avatar">OP</span><span><strong>Operator mode</strong><small>Human-in-the-loop</small></span><span className="operator-dot" /></div><div className="sidebar-note"><Icon name="shield" size={15} /><span>Safe by design. Every autonomous path ends at a reviewable decision.</span></div></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="topbar-context"><span className="topbar-icon"><Icon name={current ? "message" : "grid"} size={16} /></span><div><Eyebrow>{current ? "CASE WORKSPACE" : "ENGINEERING OPERATIONS"}</Eyebrow><h1>{current ? "Investigation workspace" : "Command center"}</h1></div></div><div className="topbar-actions"><span className="environment"><i />Demo environment</span><button className="help-button"><Icon name="pulse" size={16} />System status</button><span className="profile-chip">OP</span></div></header>
      {error && <div className="error-banner"><Icon name="close" size={16} /><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss error"><Icon name="close" size={14} /></button></div>}
      {current ? <CaseWorkspace current={current} draft={draft} setDraft={setDraft} onSend={sendMessage} onAction={performAction} onFollowUp={createFollowUp} onCompleteFollowUp={completeFollowUp} onTicketStatus={updateTicketStatus} loading={loading} onBack={goHome} /> : <Dashboard stats={stats} samples={samples} cases={cases} health={health} onCreate={createCase} onSelect={selectCase} />}
    </main>
  </div>;
}
