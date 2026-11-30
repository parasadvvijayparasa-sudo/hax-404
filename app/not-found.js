import RecoveryPanel from "../components/RecoveryPanel.js";
import SignalPuzzle from "../components/SignalPuzzle.js";

export default function NotFound() {
  return (
    <div className="page-stack not-found-stack">
      <RecoveryPanel />
      <SignalPuzzle />
    </div>
  );
}
