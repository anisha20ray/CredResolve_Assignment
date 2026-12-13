import { useMemo, useState } from "react";
import { Icon } from "./icons.jsx";
import { Badge, Button, EmptyState, Eyebrow, Panel, PanelHeader } from "./ui.jsx";
import LoadingState from "./LoadingState.jsx";
import CaseFilters from "./CaseFilters.jsx";
import { compactId, label, statusSummary } from "./formatters.js";

const stages = [
  { icon: "message", title: "Understand", detail: "Capture the real problem" },
  { icon: "search", title: "Investigate", detail: "Use authorised evidence" },
  { icon: "shield", title: "Review", detail: "Keep humans in control" },
  { icon: "trend", title: "Own outcome", detail: "Validate and follow through" }
];

export default function Dashboard({ stats, cases, samples, health, loading, onCreate, onSelect }) {
  const [question, setQuestion] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const visibleCases = useMemo(() => cases.filter((item) => {
    const matchesQuery = !query.trim() || item.title.toLowerCase().includes(query.trim().toLowerCase());
    const matchesStatus = status === "ALL" || item.status === status;
    return matchesQuery && matchesStatus;
  }).slice(0, 6), [cases, query, status]);

  function submit(event) {
    event.preventDefault();
    if (!question.trim()) return;
    onCreate(question.trim());
    setQuestion("");
  }

  return <section className="dashboard-page">
    <div className="hero-card">
      <div className="hero-copy">
        <Eyebrow>AI OPERATIONS CONTROL ROOM</Eyebrow>
        <h2>Make the next action <em>obvious.</em></h2>
        <p>IssuePilot turns an incomplete request into a defensible decision, an evidence trail, and an owned outcome.</p>
        <div className="hero-tags"><span><Icon name="spark" size={14} />Context-aware</span><span><Icon name="shield" size={14} />Human-gated</span><span><Icon name="pulse" size={14} />Auditable</span></div>
      </div>
      <div className="hero-orbit"><span className="orbit-core"><Icon name="spark" size={27} /></span><i className="orbit-ring ring-one" /><i className="orbit-ring ring-two" /></div>
    </div>

    <div className="metric-grid">
      <Metric icon="layers" label="Total cases" value={stats.total} detail="Across all workflows" />
      <Metric icon="pulse" label="Active work" value={stats.open} detail="Still moving forward" tone="cyan" />
      <Metric icon="shield" label="Awaiting review" value={stats.approvals} detail="Human decisions needed" tone="amber" />
      <Metric icon="check" label="Resolved" value={stats.resolved} detail="Validated outcomes" tone="violet" />
    </div>

    <div className="dashboard-grid">
      <Panel className="composer-panel">
        <PanelHeader eyebrow="START A WORKFLOW" title="What needs attention?" action={<span className="shortcut">⌘ ↵</span>} />
        <p className="panel-intro">Describe a bug, a product idea, or an operational concern. The agent will choose the right path.</p>
        <form className="composer-form" onSubmit={submit}>
          <textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Example: The collection dashboard is showing incorrect numbers…" rows="5" />
          <div className="composer-footer"><span className="helper"><Icon name="spark" size={14} /> The agent asks only what is missing</span>{loading ? <LoadingState label="Opening case" /> : <Button type="submit" icon="arrow" disabled={!question.trim()}>Open case</Button>}</div>
        </form>
        <div className="sample-grid"><Eyebrow>TRY A SCENARIO</Eyebrow>{samples.map((sample) => <button className="sample-card" disabled={loading} key={sample} onClick={() => onCreate(sample)}><span className="sample-icon"><Icon name={sample.includes("productivity") ? "trend" : sample.includes("7 PM") ? "shield" : "pulse"} size={16} /></span><span>{sample}</span><Icon name="arrow" size={15} /></button>)}</div>
      </Panel>

      <Panel className="pulse-panel">
        <PanelHeader eyebrow="SYSTEM PULSE" title="Operational readiness" action={<span className="pulse-live"><i /> Live</span>} />
        <div className="readiness-score"><div><strong>98</strong><span>/ 100</span></div><Badge tone="success">Healthy</Badge></div>
        <div className="pulse-line"><span><i className="dot dot-green" />API orchestration</span><b>Online</b></div>
        <div className="pulse-line"><span><i className="dot dot-green" />Case memory</span><b>{health?.storage || "file"}</b></div>
        <div className="pulse-line"><span><i className="dot dot-amber" />Semantic search</span><b>{health?.semanticSearch ? "Ready" : "Fallback"}</b></div>
        <div className="pulse-callout"><Icon name="shield" size={17} /><span><strong>Human checkpoints enabled</strong><small>Production changes always require approval.</small></span></div>
      </Panel>
    </div>

    <div className="lower-grid">
      <Panel className="queue-panel">
        <PanelHeader eyebrow="WORK QUEUE" title="Recent cases" action={<span className="panel-count">{cases.length} total</span>} />
        {cases.length ? <><CaseFilters query={query} onQuery={setQuery} status={status} onStatus={setStatus} /><div className="case-queue">{visibleCases.map((item) => <button className="queue-row" key={item.id} onClick={() => onSelect(item.id)}><span className={`queue-class queue-${item.classification || "pending"}`}><Icon name={item.classification === "feature" ? "trend" : item.classification === "configuration" ? "shield" : "pulse"} size={17} /></span><span className="queue-main"><strong>{item.title}</strong><small>{compactId(item.id)} · {label(item.classification || "gathering context")}</small></span><span className="queue-status"><Badge>{item.status}</Badge><small>{statusSummary(item.status)}</small></span><Icon name="chevron" size={17} className="queue-arrow" /></button>)}</div>{!visibleCases.length && <EmptyState icon="search" title="No matching cases" detail="Try another search or clear the status filter." />}</> : <EmptyState icon="layers" title="Your queue is clear" detail="Open a scenario above to start the first workflow." />}
      </Panel>
      <Panel className="method-panel">
        <PanelHeader eyebrow="HOW IT WORKS" title="From signal to outcome" />
        <div className="method-list">{stages.map((stage, index) => <div className="method-step" key={stage.title}><span className="method-number">0{index + 1}</span><span className="method-icon"><Icon name={stage.icon} size={17} /></span><span><strong>{stage.title}</strong><small>{stage.detail}</small></span></div>)}</div>
        <div className="method-note"><Icon name="bolt" size={16} /><span>Decision quality improves with every resolved case added to memory.</span></div>
      </Panel>
    </div>
  </section>;
}

function Metric({ icon, label, value, detail, tone = "blue" }) {
  return <div className={`metric-card metric-${tone}`}><span className="metric-icon"><Icon name={icon} size={18} /></span><span className="metric-label">{label}</span><strong>{value}</strong><small>{detail}</small></div>;
}
