import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Currency = "USD" | "INR" | "EUR";
export const CURRENCIES: Record<Currency, { symbol: string; rate: number; label: string }> = {
  USD: { symbol: "$", rate: 1, label: "USD $" },
  INR: { symbol: "₹", rate: 83.5, label: "INR ₹" },
  EUR: { symbol: "€", rate: 0.92, label: "EUR €" },
};

type AppState = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  money: (usd: number, digits?: number) => string;
  chartContext: string;
  setChartContext: (c: string) => void;
  tutorOpen: boolean;
  setTutorOpen: (o: boolean) => void;
  pendingPrompt: string | null;
  ask: (prompt: string) => void;
  clearPrompt: () => void;
  equity: number;
};

const Ctx = createContext<AppState | null>(null);
export const PORTFOLIO_EVENT = "stocky-portfolio";

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>("USD");
  const [chartContext, setChartContext] = useState("");
  const [tutorOpen, setTutorOpen] = useState(false);
  const [pendingPrompt, setPending] = useState<string | null>(null);
  const [equity, setEquity] = useState(100_000);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("stocky-currency") as Currency | null;
      if (saved && saved in CURRENCIES) setCurrency(saved);
      const p = JSON.parse(localStorage.getItem("stocky-portfolio-v2") ?? "null") as {
        history?: { v: number }[];
      } | null;
      const last = p?.history?.[p.history.length - 1]?.v;
      if (typeof last === "number") setEquity(last);
    } catch (error) {
      console.warn("Could not restore saved app state:", error);
    }
    const onEquity = (e: Event) => setEquity((e as CustomEvent<number>).detail);
    window.addEventListener(PORTFOLIO_EVENT, onEquity);
    return () => window.removeEventListener(PORTFOLIO_EVENT, onEquity);
  }, []);

  const changeCurrency = useCallback((c: Currency) => {
    setCurrency(c);
    localStorage.setItem("stocky-currency", c);
  }, []);
  const money = useCallback(
    (usd: number, digits = 0) => {
      const c = CURRENCIES[currency];
      return `${c.symbol}${(usd * c.rate).toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: digits })}`;
    },
    [currency],
  );
  const ask = useCallback((prompt: string) => {
    setPending(prompt);
    setTutorOpen(true);
  }, []);

  const value = useMemo(
    () => ({
      currency,
      setCurrency: changeCurrency,
      money,
      chartContext,
      setChartContext,
      tutorOpen,
      setTutorOpen,
      pendingPrompt,
      ask,
      clearPrompt: () => setPending(null),
      equity,
    }),
    [currency, changeCurrency, money, chartContext, tutorOpen, pendingPrompt, ask, equity],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppState must be used inside AppStateProvider");
  return v;
}
