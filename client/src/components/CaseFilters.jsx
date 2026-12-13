import { Icon } from "./icons.jsx";
import { label } from "./formatters.js";

const filters = ["ALL", "NEEDS_APPROVAL", "RESOLVED"];

export default function CaseFilters({ query, onQuery, status, onStatus }) {
  return <div className="queue-controls"><label className="queue-search"><Icon name="search" size={13} /><input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Find a case" /></label><div className="filter-chips">{filters.map((filter) => <button className={status === filter ? "selected" : ""} key={filter} onClick={() => onStatus(filter)}>{filter === "ALL" ? "All" : label(filter)}</button>)}</div></div>;
}
