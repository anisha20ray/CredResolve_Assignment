import { Icon } from "./icons.jsx";
import { Eyebrow } from "./ui.jsx";

export default function AppShell({ cases, current, error, onHome, onDismiss, children }) {
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Icon name="spark" size={17} /></span><span>IssuePilot</span><small>OPS OS</small></div>
      <button className="new-case-button" onClick={onHome}><span><Icon name="plus" size={16} /></span>New case <kbd>N</kbd></button>
      <nav className="primary-nav"><Eyebrow>WORKSPACE</Eyebrow><button className="nav-link active" onClick={onHome}><Icon name="grid" size={16} />Overview<span>{cases.length}</span></button><button className="nav-link" onClick={onHome}><Icon name="layers" size={16} />All cases<span>↗</span></button><button className="nav-link" onClick={onHome}><Icon name="pulse" size={16} />Evaluations</button></nav>
      <div className="sidebar-bottom"><div className="operator-card"><span className="operator-avatar">OP</span><span><strong>Operator mode</strong><small>Human-in-the-loop</small></span><span className="operator-dot" /></div><div className="sidebar-note"><Icon name="shield" size={15} /><span>Safe by design. Every autonomous path ends at a reviewable decision.</span></div></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="topbar-context"><span className="topbar-icon"><Icon name={current ? "message" : "grid"} size={16} /></span><div><Eyebrow>{current ? "CASE WORKSPACE" : "ENGINEERING OPERATIONS"}</Eyebrow><h1>{current ? "Investigation workspace" : "Command center"}</h1></div></div><div className="topbar-actions"><span className="environment"><i />Demo environment</span><button className="help-button"><Icon name="pulse" size={16} />System status</button><span className="profile-chip">OP</span></div></header>
      {error && <div className="error-banner"><Icon name="close" size={16} /><span>{error}</span><button onClick={onDismiss} aria-label="Dismiss error"><Icon name="close" size={14} /></button></div>}
      {children}
    </main>
  </div>;
}
