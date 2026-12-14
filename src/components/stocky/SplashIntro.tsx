import { useCallback, useEffect, useRef, useState } from "react";
import { Network } from "lucide-react";
import { Button } from "@/components/ui/button";

const SESSION_KEY = "stocky-splash-seen";

export function SplashIntro() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const exitTimer = useRef<number | undefined>(undefined);
  const dismissed = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissed.current) return;
    dismissed.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, "true");
    } catch {
      /* Storage may be blocked. */
    }
    setLeaving(true);
    exitTimer.current = window.setTimeout(() => setVisible(false), 650);
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "true") return;
    } catch {
      /* Still allow the intro to be skipped. */
    }
    setVisible(true);
    const timer = window.setTimeout(dismiss, 3000);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(exitTimer.current);
    };
  }, [dismiss]);

  if (!visible) return null;

  return (
    <div
      className={`splash-stage ${leaving ? "splash-stage-exit" : ""}`}
      role="dialog"
      aria-label="Introducing Stocky AI"
    >
      <div className="splash-grid" aria-hidden="true" />
      <Button variant="ghost" type="button" onClick={dismiss} className="splash-skip">
        Skip Intro
      </Button>
      <div className="splash-content">
        <div className="splash-node" aria-hidden="true">
          <Network className="h-9 w-9" strokeWidth={1.5} />
        </div>
        <p className="splash-kicker">Introducing</p>
        <h1 className="splash-title">STOCKY AI</h1>
        <p
          className="splash-tagline"
          aria-label="Institutional Intelligence. Real-World Financial Inclusion."
        >
          Institutional Intelligence. Real-World Financial Inclusion.
        </p>
      </div>
    </div>
  );
}
