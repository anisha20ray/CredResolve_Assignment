import { Icon } from "./icons.jsx";

export default function MetricCard({ icon, label, value, detail, tone = "blue" }) {
  return <div className={`metric-card metric-${tone}`}><span className="metric-icon"><Icon name={icon} size={18} /></span><span className="metric-label">{label}</span><strong>{value}</strong><small>{detail}</small></div>;
}
