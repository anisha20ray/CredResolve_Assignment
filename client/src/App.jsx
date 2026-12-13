import Dashboard from "./components/Dashboard.jsx";
import CaseWorkspace from "./components/CaseWorkspace.jsx";
import AppShell from "./components/AppShell.jsx";
import { useCaseOperations } from "./hooks/useCaseOperations.js";

const samples = [
  "The collection dashboard is showing incorrect numbers.",
  "We need AI to improve agent productivity.",
  "The system is not allowing agents to call customers after 7 PM."
];

export default function App() {
  const operations = useCaseOperations();
  const { current, cases, error, setError, goHome } = operations;
  return <AppShell cases={cases} current={current} error={error} onHome={goHome} onDismiss={() => setError("")}>
    {current ? <CaseWorkspace current={current} draft={operations.draft} setDraft={operations.setDraft} onSend={operations.sendMessage} onAction={operations.performAction} onFollowUp={operations.createFollowUp} onCompleteFollowUp={operations.completeFollowUp} onTicketStatus={operations.updateTicketStatus} loading={operations.loading} onBack={goHome} /> : <Dashboard stats={operations.stats} samples={samples} cases={cases} health={operations.health} loading={operations.loading} onCreate={operations.createCase} onSelect={operations.selectCase} />}
  </AppShell>;
}
