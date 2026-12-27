import { useMemo, useState } from "react";
import {
  Area,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type HistoryPoint = { t: number; close: number };
type Horizon = "1D" | "1W" | "1M" | "1Y";

type ForecastPoint = {
  step: number;
  label: string;
  projected: number;
  lower: number;
  upper: number;
  band: number;
};

const HORIZONS: {
  label: Horizon;
  points: { step: number; label: string }[];
}[] = [
  {
    label: "1D",
    points: [
      { step: 0, label: "Now" },
      { step: 1, label: "In 1 day" },
    ],
  },
  {
    label: "1W",
    points: [
      { step: 0, label: "Now" },
      { step: 1, label: "Day 1" },
      { step: 2, label: "Day 2" },
      { step: 3, label: "Day 3" },
      { step: 4, label: "Day 4" },
      { step: 5, label: "Day 5" },
    ],
  },
  {
    label: "1M",
    points: [
      { step: 0, label: "Now" },
      { step: 5, label: "Week 1" },
      { step: 10, label: "Week 2" },
      { step: 15, label: "Week 3" },
      { step: 21, label: "Week 4" },
    ],
  },
  {
    label: "1Y",
    points: [
      { step: 0, label: "Now" },
      { step: 21, label: "Month 1" },
      { step: 42, label: "Month 2" },
      { step: 63, label: "Month 3" },
      { step: 84, label: "Month 4" },
      { step: 105, label: "Month 5" },
      { step: 126, label: "Month 6" },
      { step: 147, label: "Month 7" },
      { step: 168, label: "Month 8" },
      { step: 189, label: "Month 9" },
      { step: 210, label: "Month 10" },
      { step: 231, label: "Month 11" },
      { step: 252, label: "Month 12" },
    ],
  },
];

const tooltipStyle = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 10,
    fontSize: 12,
    boxShadow: "0 10px 30px rgba(0,0,0,.18)",
  },
  labelStyle: { color: "var(--foreground)", fontWeight: 600 },
};

function formatPrice(value: number) {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: value < 1 ? 3 : 2,
    maximumFractionDigits: value < 1 ? 5 : 2,
  });
}

function median(values: number[]) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]!
    : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

/**
 * Builds a deliberately conservative scenario from recent daily log returns.
 * This is a statistical illustration, not a trained forecasting model.
 */
function buildForecast(
  history: HistoryPoint[],
  currentPrice: number,
  horizon: Horizon,
): ForecastPoint[] {
  const usable = history
    .filter(
      (point) =>
        Number.isFinite(point.t) &&
        Number.isFinite(point.close) &&
        point.close > 0,
    )
    .sort((a, b) => a.t - b.t)
    .slice(-126);

  if (
    usable.length < 20 ||
    !Number.isFinite(currentPrice) ||
    currentPrice <= 0
  ) {
    return [];
  }

  const returns: number[] = [];
  for (let index = 1; index < usable.length; index += 1) {
    const previous = usable[index - 1]!.close;
    const next = usable[index]!.close;
    if (previous > 0 && next > 0) {
      returns.push(Math.log(next / previous));
    }
  }

  if (returns.length < 19) return [];

  // Winsorise extreme one-off moves using a robust median/MAD scale so a
  // single bad print is less likely to make the forecast cone dominate the UI.
  const center = median(returns);
  const mad = median(returns.map((value) => Math.abs(value - center)));
  const robustSigma = Math.max(mad * 1.4826, 0.0005);
  const clip = 3.5 * robustSigma;
  const stableReturns = returns.map((value) =>
    Math.max(center - clip, Math.min(center + clip, value)),
  );

  const mean =
    stableReturns.reduce((sum, value) => sum + value, 0) /
    stableReturns.length;
  const variance =
    stableReturns.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
    Math.max(1, stableReturns.length - 1);
  const dailyVolatility = Math.sqrt(Math.max(variance, 0));

  // Use only a small fraction of the observed drift and cap it to avoid
  // projecting a recent short-term run indefinitely.
  const dailyDrift = Math.max(-0.001, Math.min(0.001, mean * 0.2));
  const selected = HORIZONS.find((item) => item.label === horizon)!;

  return selected.points.map(({ step, label }) => {
    const projected = currentPrice * Math.exp(dailyDrift * step);
    // Approximate central 80% scenario envelope (1.28 standard deviations).
    const uncertainty = 1.28 * dailyVolatility * Math.sqrt(step);
    const lower = projected * Math.exp(-uncertainty);
    const upper = projected * Math.exp(uncertainty);

    return {
      step,
      label,
      projected,
      lower,
      upper,
      band: Math.max(0, upper - lower),
    };
  });
}

function ForecastTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload?: ForecastPoint }[];
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-xl">
      <p className="mb-2 text-xs font-semibold text-foreground">
        {point.label}
      </p>
      <div className="space-y-1 font-mono text-xs">
        <p className="flex items-center justify-between gap-5">
          <span className="text-muted-foreground">Central scenario</span>
          <span className="font-semibold text-primary">
            {formatPrice(point.projected)}
          </span>
        </p>
        <p className="flex items-center justify-between gap-5">
          <span className="text-muted-foreground">Lower scenario</span>
          <span>{formatPrice(point.lower)}</span>
        </p>
        <p className="flex items-center justify-between gap-5">
          <span className="text-muted-foreground">Upper scenario</span>
          <span>{formatPrice(point.upper)}</span>
        </p>
      </div>
    </div>
  );
}

export function ForecastChart({
  symbol,
  currentPrice,
  historyPoints,
}: {
  symbol: string;
  currentPrice: number;
  historyPoints: HistoryPoint[];
}) {
  const [horizon, setHorizon] = useState<Horizon>("1M");
  const data = useMemo(
    () => buildForecast(historyPoints, currentPrice, horizon),
    [historyPoints, currentPrice, horizon],
  );

  const finalPoint = data[data.length - 1];
  const changePercent = finalPoint
    ? ((finalPoint.projected / currentPrice) - 1) * 100
    : 0;
  const domain = useMemo(() => {
    if (!data.length) return [0, 1] as [number, number];
    const low = Math.min(...data.map((point) => point.lower));
    const high = Math.max(...data.map((point) => point.upper));
    const padding = Math.max((high - low) * 0.08, currentPrice * 0.005);
    return [Math.max(0, low - padding), high + padding] as [number, number];
  }, [data, currentPrice]);

  return (
    <section className="mt-8 border-t border-border pt-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-primary">
              Forecast lab
            </span>
            <span className="text-[10px] text-muted-foreground">
              {symbol}
            </span>
          </div>
          <h3 className="mt-2 text-lg font-semibold tracking-tight">
            Future price scenario
          </h3>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            A conservative projection using recent daily returns and volatility.
            The shaded area shows an approximate range of possible outcomes.
          </p>
        </div>

        <div
          className="flex rounded-lg border border-border bg-muted/70 p-1"
          role="group"
          aria-label="Forecast horizon"
        >
          {HORIZONS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setHorizon(item.label)}
              aria-pressed={horizon === item.label}
              className={`rounded-md px-3 py-1.5 font-mono text-xs transition ${
                horizon === item.label
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {data.length === 0 || !finalPoint ? (
        <div className="mt-5 rounded-xl border border-border bg-muted/20 p-5">
          <p className="text-sm font-medium text-foreground">
            Forecast unavailable
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            At least 20 valid daily price observations are needed to estimate a
            scenario for {symbol}.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-muted/20 p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Current price
              </p>
              <p className="mt-1.5 font-mono text-base font-semibold tabular-nums">
                {formatPrice(currentPrice)}
              </p>
            </div>
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Central scenario · {horizon}
              </p>
              <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-primary">
                {formatPrice(finalPoint.projected)}
              </p>
              <p
                className={`mt-1 text-[11px] font-medium ${
                  changePercent > 0.01
                    ? "text-bull"
                    : changePercent < -0.01
                      ? "text-bear"
                      : "text-muted-foreground"
                }`}
              >
                {changePercent > 0 ? "+" : ""}
                {changePercent.toFixed(2)}% from current
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/20 p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Approximate scenario range
              </p>
              <p className="mt-1.5 font-mono text-sm font-semibold tabular-nums">
                {formatPrice(finalPoint.lower)}
                <span className="px-1.5 text-muted-foreground">–</span>
                {formatPrice(finalPoint.upper)}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Not a guaranteed price interval
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-border bg-card/40 p-2 pt-3 sm:p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="text-xs font-medium text-foreground">
                Projected price path
              </p>
              <div className="flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 rounded bg-primary" />
                  Central scenario
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-4 rounded-sm bg-chart-3/30 ring-1 ring-chart-3/30" />
                  Scenario range
                </span>
              </div>
            </div>

            <div className="h-64 w-full sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data}
                  margin={{ top: 10, right: 8, bottom: 4, left: 8 }}
                >
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                    tickLine={false}
                    axisLine={{ stroke: "var(--border)" }}
                    interval="preserveStartEnd"
                    minTickGap={18}
                  />
                  <YAxis
                    domain={domain}
                    orientation="right"
                    width={76}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                    tickFormatter={(value: number) =>
                      Number(value).toLocaleString(undefined, {
                        notation: "compact",
                        maximumFractionDigits: 2,
                      })
                    }
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    {...tooltipStyle}
                    content={<ForecastTooltip />}
                    cursor={{
                      stroke: "var(--muted-foreground)",
                      strokeDasharray: "3 4",
                    }}
                  />
                  <ReferenceLine
                    y={currentPrice}
                    stroke="var(--muted-foreground)"
                    strokeDasharray="4 5"
                    strokeOpacity={0.65}
                  />

                  {/* Stacked areas create a true band between lower and upper values. */}
                  <Area
                    dataKey="lower"
                    stackId="scenario"
                    stroke="none"
                    fill="transparent"
                    isAnimationActive={false}
                    tooltipType="none"
                  />
                  <Area
                    dataKey="band"
                    stackId="scenario"
                    stroke="none"
                    fill="var(--chart-3)"
                    fillOpacity={0.2}
                    isAnimationActive={false}
                    name="Scenario range"
                  />
                  <Line
                    dataKey="projected"
                    name="Central scenario"
                    type="monotone"
                    stroke="var(--primary)"
                    strokeWidth={2.5}
                    strokeDasharray="7 4"
                    dot={{ r: 2.5, fill: "var(--primary)", strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: "var(--primary)", stroke: "var(--background)", strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Educational scenario only. It extrapolates a small portion of recent
            average returns and uses historical volatility to illustrate a
            possible range. It is not an AI prediction, target price or
            investment recommendation. Real prices can move outside the shaded
            range, and past returns do not predict future performance.
          </p>
        </>
      )}
    </section>
  );
}
