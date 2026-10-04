import { useEffect, useState } from "react";
import { Network } from "lucide-react";

export function SplashIntro() {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  const dismiss = () => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(() => setVisible(false), 650);
  };

  useEffect(() => {
    const timer = window.setTimeout(dismiss, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`splash-stage ${leaving ? "splash-stage-exit" : ""}`}
      role="dialog"
      aria-label="Introducing Stocky AI"
    >
      <div className="splash-grid" aria-hidden="true" />
      <button type="button" onClick={dismiss} className="splash-skip">
        Skip Intro
      </button>
      <div className="splash-content">
        <div className="splash-node" aria-hidden="true">
          <Network className="h-9 w-9" strokeWidth={1.5} />
        </div>
        <p className="splash-kicker">Introducing</p>
        <h1 className="splash-title">STOCKY AI</h1>
        <p className="splash-tagline" aria-label="Institutional Intelligence. Real-World Financial Inclusion.">
          Institutional Intelligence. Real-World Financial Inclusion.
        </p>
      </div>
    </div>
  );
}