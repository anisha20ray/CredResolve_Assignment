import { Icon } from "./icons.jsx";

export default function LoadingState({ label = "Working" }) {
  return <span className="loading-state"><Icon name="pulse" size={14} />{label}<i /><i /><i /></span>;
}
