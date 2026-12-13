import { useState } from "react";
import { Icon } from "./icons.jsx";
import { Badge, Button, Eyebrow, Panel, PanelHeader } from "./ui.jsx";
import { confidence, formatDate, formatTime, label, statusSummary } from "./formatters.js";

export default function CaseWorkspace({ current, draft, setDraft, onSend, onAction, onFollowUp, onCompleteFollowUp, onTicketStatus, loading, onBack }) {
  const latest = current.decisions?.at(-1);
  const artifact = current.artifacts?.at(-1);
  return <section className="case-page">
    <button className="back-link" onClick={onBack}><Icon name="arrow" size={15} /> Back to command center</button>
    <header className="case-header"><div><div className="case-kicker"><span>CASE {current.id.slice(0, 8).toUpperCase()}</span><i />{label(current.classification || "Awaiting classification")}</div><h2>{current.title}</h2><p>Opened {formatDate(current.createdAt)} · Last updated {formatTime(current.updatedAt)}</p></div><Badge>{current.status}</Badge></header>
    <div className="case-stats"><div><span>Confidence</span><strong>{confidence(current.confidence)}</strong></div><div><span>Evidence items</span><strong>{current.decisions?.reduce((sum, decision) => sum + (decision.evidence?.length || 0), 0) || 0}</strong></div><div><span>Actions taken</span><strong>{current.actions?.length || 0}</strong></div><div><span>Owner</span><strong>{current.owner || "Unassigned"}</strong></div></div>

    <div className="case-grid">
      <Panel className="conversation-panel">
        <PanelHeader eyebrow="WORKING SESSION" title="Agent conversation" action={<span className="session-status"><i /> Session active</span>} />
        <div className="message-stack">{current.messages.map((message) => <Message key={message.id} message={message} />)}{loading && <div className="thinking"><span className="thinking-dots"><i /><i /><i /></span>IssuePilot is checking context and evidence…</div>}</div>
        <form className="message-composer" onSubmit={onSend}><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Add context or answer the agent…" disabled={loading} /><Button type="submit" icon="arrow" disabled={loading || !draft.trim()}>Send</Button></form>
      </Panel>
      <aside className="case-rail">
        <Panel className="decision-panel"><PanelHeader eyebrow="DECISION LAYER" title="Current read" /><div className="decision-class"><span className="decision-symbol"><Icon name={current.classification === "feature" ? "trend" : current.classification === "configuration" ? "shield" : "pulse"} size={21} /></span><span><strong>{label(current.classification || "Unclassified")}</strong><small>{confidence(current.confidence)} confidence</small></span></div><div className="confidence-bar"><span style={{ width: `${(current.confidence || 0) * 100}%` }} /></div>{latest?.reasoning && <p className="reasoning-copy">{latest.reasoning}</p>}</Panel>
        <Panel className="next-panel"><Eyebrow>NEXT BEST ACTION</Eyebrow><h3>{latest?.nextQuestion || statusSummary(current.status)}</h3>{latest?.actions?.length ? <div className="action-chips">{latest.actions.slice(0, 4).map((action) => <span key={action}><Icon name="check" size={13} />{label(action)}</span>)}</div> : <p className="muted">The agent will surface the next missing fact.</p>}</Panel>
        {artifact && <ArtifactCard artifact={artifact} />}
      </aside>
    </div>

    <WorkflowActions current={current} onAction={onAction} onFollowUp={onFollowUp} onCompleteFollowUp={onCompleteFollowUp} onTicketStatus={onTicketStatus} />
    <Timeline events={current.timeline || []} />
  </section>;
}

function Message({ message }) {
  const user = message.role === "user";
  return <div className={`message-row ${user ? "message-user" : "message-agent"}`}><span className="message-avatar">{user ? "OP" : <Icon name="spark" size={15} />}</span><div className="message-body"><span className="message-label">{user ? "You" : "IssuePilot"}<small>{formatTime(message.createdAt)}</small></span><p>{message.content}</p></div></div>;
}

function ArtifactCard({ artifact }) {
  const title = artifact.title || label(artifact.type || "Artifact");
  const highlights = [artifact.rootCause, artifact.proposedFix, artifact.problemStatement, artifact.approval].filter(Boolean).slice(0, 2);
  return <Panel className="artifact-panel"><PanelHeader eyebrow="LATEST ARTIFACT" title={title} /><span className="artifact-type">{label(artifact.type || "decision")}</span>{highlights.map((highlight) => <p className="artifact-highlight" key={highlight}><Icon name="check" size={13} />{highlight}</p>)}</Panel>;
}

function WorkflowActions({ current, onAction, onFollowUp, onCompleteFollowUp, onTicketStatus }) {
  const [followUp, setFollowUp] = useState("");
  const [dueAt, setDueAt] = useState("");
  const canSubmit = ["PRD_DRAFT", "INVESTIGATING"].includes(current.status);
  function submitFollowUp(event) {
    event.preventDefault();
    if (!followUp.trim()) return;
    onFollowUp(followUp, dueAt);
    setFollowUp("");
    setDueAt("");
  }
  return <div className="ownership-section"><Panel className="action-panel"><div><Eyebrow>OWNERSHIP</Eyebrow><h3>Keep the outcome moving</h3><p>Every decision and handoff is recorded for the next person.</p></div><div className="action-group">{canSubmit && <Button icon="shield" onClick={() => onAction("submitApproval")}>Request approval</Button>}{current.status === "NEEDS_APPROVAL" && <><Button icon="check" onClick={() => onAction("approve")}>Approve for validation</Button><Button variant="secondary" onClick={() => onAction("reject")}>Reject and reopen</Button></>}{current.status === "VALIDATING" && <Button icon="pulse" onClick={() => onAction("validate")}>Run validation</Button>}{["ESCALATED", "REOPENED", "RESOLVED"].includes(current.status) && <Button variant="secondary" icon="ticket" onClick={() => onAction("ticket")}>Create ticket</Button>}</div></Panel><div className="ownership-grid"><Panel><PanelHeader eyebrow="FOLLOW-UPS" title="Next checkpoints" /><form className="followup-form" onSubmit={submitFollowUp}><input value={followUp} onChange={(event) => setFollowUp(event.target.value)} placeholder="Add a blocker, owner check, or next step" /><div><input type="date" value={dueAt} onChange={(event) => setDueAt(event.target.value)} /><Button type="submit" disabled={!followUp.trim()}>Add checkpoint</Button></div></form><div className="followup-list">{(current.followUps || []).length ? current.followUps.map((item) => <label className={`followup-row ${item.status === "COMPLETED" ? "is-complete" : ""}`} key={item.id}><input type="checkbox" checked={item.status === "COMPLETED"} onChange={() => item.status !== "COMPLETED" && onCompleteFollowUp(item.id)} /><span><strong>{item.message}</strong><small>{item.status === "COMPLETED" ? "Completed" : item.dueAt ? `Due ${formatDate(item.dueAt)}` : "No due date"}</small></span></label>) : <p className="muted">No checkpoints added yet.</p>}</div></Panel><Panel><PanelHeader eyebrow="ENGINEERING HANDOFF" title="Tickets" /><TicketList current={current} onTicketStatus={onTicketStatus} /></Panel></div></div>;
}

function TicketList({ current, onTicketStatus }) {
  const tickets = (current.artifacts || []).filter((artifact) => artifact.type === "engineering_ticket");
  if (!tickets.length) return <p className="muted empty-ticket">Create a ticket when the case needs a human engineering handoff.</p>;
  return <div className="ticket-list">{tickets.map((ticket) => <div className="ticket-row" key={ticket.id}><span className="ticket-id">{ticket.id}</span><strong>{ticket.title}</strong><select value={ticket.status} onChange={(event) => onTicketStatus(ticket.id, event.target.value)}><option value="OPEN">Open</option><option value="IN_PROGRESS">In progress</option><option value="BLOCKED">Blocked</option><option value="DONE">Done</option></select></div>)}</div>;
}

function Timeline({ events }) {
  return <Panel className="timeline-panel"><PanelHeader eyebrow="AUDIT TRAIL" title="Decision timeline" action={<span className="panel-count">{events.length} events</span>} />{events.length ? <div className="timeline-list">{events.map((event, index) => <div className="timeline-item" key={event.id}><span className={`timeline-marker ${index === events.length - 1 ? "current" : ""}`}><Icon name={event.type.includes("approval") ? "shield" : event.type.includes("validation") ? "check" : "pulse"} size={13} /></span><span><strong>{event.summary}</strong><small>{label(event.type)} · {formatTime(event.createdAt)}</small></span></div>)}</div> : <p className="muted">The first event will appear here.</p>}</Panel>;
}
