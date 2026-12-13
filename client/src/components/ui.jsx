import { Icon } from "./icons.jsx";
import { label, statusTone } from "./formatters.js";

export function Eyebrow({ children }) {
  return <span className="eyebrow">{children}</span>;
}

export function Badge({ children, tone }) {
  return <span className={`badge badge-${tone || statusTone(children)}`}>{label(children)}</span>;
}

export function Button({ children, icon, variant = "primary", type = "button", disabled = false, onClick }) {
  return <button className={`button button-${variant}`} type={type} disabled={disabled} onClick={onClick}>{icon && <Icon name={icon} size={16} />}{children}</button>;
}

export function Panel({ children, className = "" }) {
  return <section className={`panel ${className}`}>{children}</section>;
}

export function PanelHeader({ eyebrow, title, action }) {
  return <div className="panel-header"><div>{eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}{title && <h3>{title}</h3>}</div>{action}</div>;
}

export function EmptyState({ icon = "spark", title, detail }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name={icon} size={20} /></span><strong>{title}</strong><p>{detail}</p></div>;
}
