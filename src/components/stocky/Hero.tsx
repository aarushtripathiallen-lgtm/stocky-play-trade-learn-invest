
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, GraduationCap, Globe2, ShieldCheck } from "lucide-react";

const candleData = Array.from({ length: 100 }, (_, index) => {
  const x = index * 30;
  const mid =
    340 -
    Math.sin(index * 0.31) * 48 -
    index * 0.65 +
    Math.sin(index * 1.17) * 15;
  const open = mid + Math.sin(index * 1.91) * 15;
  const close = mid + Math.cos(index * 1.37) * 19;

  return {
    x,
    open,
    close,
    high: Math.min(open, close) - 12,
    low: Math.max(open, close) + 12,
  };
});

function MarketChartBackdrop() {
  return (
    <div className="stocky-market-backdrop" aria-hidden="true">
      <svg viewBox="0 0 3000 720" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="stockyChartGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#16c9a5" stopOpacity="0.08" />
            <stop offset="50%" stopColor="#16d7bc" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#55a8ff" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        <g className="stocky-chart-candles">
          {[0, 1500].map((offset) => (
            <g key={offset} transform={`translate(${offset},0)`}>
              {candleData.map((candle, index) => {
                const rising = candle.close < candle.open;
                const color = rising ? "#16c9a5" : "#ef5969";
                const top = Math.min(candle.open, candle.close);
                const height = Math.max(5, Math.abs(candle.close - candle.open));

                return (
                  <g key={index} opacity="0.65">
                    <line
                      x1={candle.x + 5}
                      x2={candle.x + 5}
                      y1={candle.high}
                      y2={candle.low}
                      stroke={color}
                      strokeWidth="2"
                    />
                    <rect
                      x={candle.x}
                      y={top}
                      width="10"
                      height={height}
                      rx="1"
                      fill={color}
                    />
                  </g>
                );
              })}
            </g>
          ))}
        </g>

        <path
          className="stocky-chart-line"
          d="M0 470 C100 420 140 490 230 435 S350 390 430 420 S540 350 640 375 S760 420 850 330 S970 300 1060 335 S1170 370 1260 280 S1390 245 1470 270 S1580 320 1680 240 S1810 190 1900 225 S2020 270 2110 180 S2250 150 2340 185 S2460 225 2550 145 S2700 105 2790 130 S2900 100 3000 65"
          fill="none"
          stroke="url(#stockyChartGradient)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/* Original stylized bull artwork, drawn specifically for Stocky. */
function Bull({ side }: { side: "left" | "right" }) {
  return (
    <div className={`stocky-bull stocky-bull-${side}`} aria-hidden="true">
      <svg viewBox="0 0 600 390" role="presentation">
        <defs>
          <linearGradient id={`bull-${side}-gradient`} x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor={side === "left" ? "#d8edff" : "#ffe4b4"} />
            <stop offset="45%" stopColor={side === "left" ? "#6caee9" : "#e6a34e"} />
            <stop offset="100%" stopColor={side === "left" ? "#28547e" : "#86501f"} />
          </linearGradient>
        </defs>

        <g fill={`url(#bull-${side}-gradient)`} stroke="#0b101b" strokeWidth="7" strokeLinejoin="round">
          {/* Tail */}
          <path d="M105 158 Q55 120 38 168 Q28 193 55 198 Q70 184 83 190 L115 205" />
          {/* Main body */}
          <path d="M105 139 Q130 83 218 82 L340 91 Q393 94 424 135 L446 203 Q438 251 392 265 L181 268 Q125 252 103 211 Q84 180 105 139Z" />
          {/* Rear leg */}
          <path d="M151 228 Q143 278 139 327 L131 357 L181 357 L190 326 L205 267Z" />
          {/* Front leg */}
          <path d="M351 239 Q348 280 365 323 L359 357 L405 357 L416 328 L404 247Z" />
          {/* Second rear leg */}
          <path d="M207 245 L218 296 L205 351 L245 357 L264 321 L258 259Z" />
          {/* Second front leg */}
          <path d="M385 228 L410 286 L414 347 L455 350 L460 322 L443 252Z" />
          {/* Shoulder and neck */}
          <path d="M355 98 Q405 66 451 94 L487 140 L461 217 Q425 247 390 225 L355 183Z" />
          {/* Head */}
          <path d="M429 96 Q461 54 509 76 L546 111 L562 153 L542 193 L498 209 L463 182 L442 148Z" />
          {/* Muzzle */}
          <path d="M519 151 Q552 141 575 165 L568 190 L536 204 L506 185Z" />
          {/* Horns */}
          <path d="M465 83 Q430 37 397 40 Q415 77 453 103Z" fill="#f5f0e5" />
          <path d="M516 77 Q544 30 580 38 Q566 75 536 102Z" fill="#f5f0e5" />
          {/* Ear */}
          <path d="M453 105 Q410 80 394 108 Q418 136 455 132Z" />
          {/* Shoulder muscle */}
          <path d="M365 110 Q403 111 420 158 Q412 195 383 211 Q351 185 365 110Z" opacity="0.7" />
        </g>

        <g fill="none" stroke={side === "left" ? "#c9e8ff" : "#ffe0a6"} strokeWidth="5" opacity="0.65">
          <path d="M127 146 Q190 102 275 119" />
          <path d="M161 223 Q190 245 234 235" />
          <path d="M445 118 Q474 100 498 116" />
        </g>

        <circle cx="529" cy="130" r="7" fill="#101522" />
        <circle cx="531" cy="128" r="2.5" fill="#ffffff" />
      </svg>
    </div>
  );
}

export function Hero() {
  const [introComplete, setIntroComplete] = useState(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      setIntroComplete(true);
      return;
    }

    const timeout = window.setTimeout(() => {
      setIntroComplete(true);
    }, 6900);

    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <section className={`stocky-hero ${introComplete ? "stocky-intro-complete" : ""}`}>
      <style>{`
        .stocky-hero {
          position: relative;
          isolation: isolate;
          min-height: 760px;
          overflow: hidden;
          background: #080d17;
          color: #f8fafc;
        }

        .stocky-market-backdrop {
          position: absolute;
          inset: 0;
          overflow: hidden;
          opacity: 0.45;
          pointer-events: none;
          mask-image: linear-gradient(to bottom, transparent 2%, black 25%, black 78%, transparent);
        }

        .stocky-market-backdrop svg {
          width: 100%;
          height: 100%;
          min-width: 1200px;
        }

        .stocky-chart-candles {
          animation: stocky-chart-scroll 55s linear infinite;
        }

        .stocky-chart-line {
          stroke-dasharray: 3200;
          stroke-dashoffset: 3200;
          animation: stocky-line-draw 5s ease-out forwards, stocky-line-glow 3s ease-in-out 5s infinite alternate;
        }

        .stocky-bull {
          position: absolute;
          z-index: 4;
          top: 22%;
          width: min(47vw, 600px);
          opacity: 0;
          filter: drop-shadow(0 20px 35px rgba(0,0,0,.55));
          will-change: transform, opacity;
        }

        .stocky-bull svg {
          display: block;
          width: 100%;
          overflow: visible;
        }

        .stocky-bull-left {
          left: -55%;
          transform: translateX(-20vw);
          animation: stocky-charge-left 3.1s cubic-bezier(.15,.75,.2,1) .55s forwards;
        }

        .stocky-bull-right {
          right: -55%;
          transform: translateX(20vw) scaleX(-1);
          animation: stocky-charge-right 3.1s cubic-bezier(.15,.75,.2,1) .55s forwards;
        }

        .stocky-bull-left::after,
        .stocky-bull-right::after {
          content: "";
          position: absolute;
          bottom: 5%;
          left: 10%;
          width: 85%;
          height: 14px;
          background: currentColor;
          filter: blur(22px);
          opacity: .25;
        }

        .stocky-bull-left::after { color: #55aaff; }
        .stocky-bull-right::after { color: #ffb45e; }

        .stocky-intro-impact {
          position: absolute;
          z-index: 5;
          top: 46%;
          left: 50%;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #fff8df;
          box-shadow: 0 0 25px 15px #fff2c4, 0 0 90px 50px #ffad45;
          opacity: 0;
          transform: translate(-50%,-50%) scale(.1);
          animation: stocky-impact 1.3s ease-out 3.35s forwards;
        }

        .stocky-intro-ring {
          position: absolute;
          z-index: 3;
          top: 46%;
          left: 50%;
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255,205,132,.95);
          border-radius: 50%;
          opacity: 0;
          transform: translate(-50%,-50%);
          animation: stocky-ring 1.6s cubic-bezier(.1,.65,.2,1) 3.4s forwards;
        }

        .stocky-dust {
          position: absolute;
          z-index: 4;
          top: 38%;
          left: 50%;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #b99570;
          opacity: 0;
          filter: blur(12px);
          box-shadow:
            -110px 70px 45px 35px rgba(165,127,89,.32),
            100px 50px 50px 30px rgba(165,127,89,.28),
            0 100px 55px 45px rgba(165,127,89,.2);
          animation: stocky-dust-burst 2.5s ease-out 3.5s forwards;
        }

        .stocky-sparks {
          position: absolute;
          z-index: 6;
          top: 45%;
          left: 50%;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #ffe0a0;
          opacity: 0;
          box-shadow:
            40px -65px #ffe0a0,
            -55px -35px #ffbd66,
            80px 15px #fff1c7,
            -90px 40px #ffad45,
            25px 80px #ffbd66,
            -30px -90px #fff1c7;
          animation: stocky-sparks-burst 1.3s ease-out 3.5s forwards;
        }

        .stocky-intro-brand {
          position: absolute;
          z-index: 10;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          opacity: 0;
          animation: stocky-brand-reveal 1.1s ease-out 4.45s forwards;
          pointer-events: none;
        }

        .stocky-intro-title {
          font-size: clamp(4.5rem, 12vw, 9rem);
          font-weight: 1000;
          line-height: .9;
          letter-spacing: -.085em;
          color: #fff;
          text-shadow: 0 8px 45px rgba(0,0,0,.5);
        }

        .stocky-intro-tagline {
          margin-top: 20px;
          font-size: clamp(1rem, 2.5vw, 1.65rem);
          font-weight: 600;
          letter-spacing: .02em;
        }

        .stocky-intro-motto {
          margin-top: 16px;
          color: #b9c6d9;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .32em;
        }

        .stocky-intro-motto span {
          color: #20d5b1;
          padding: 0 8px;
        }

        .stocky-intro-skip {
          position: absolute;
          z-index: 20;
          top: 25px;
          right: 28px;
          border: 1px solid rgba(255,255,255,.22);
          border-radius: 999px;
          background: rgba(10,15,26,.7);
          padding: 10px 17px;
          color: white;
          font-size: 12px;
          cursor: pointer;
          transition: background .2s ease;
        }

        .stocky-intro-skip:hover {
          background: rgba(255,255,255,.15);
        }

        .stocky-hero-content {
          position: relative;
          z-index: 2;
          display: flex;
          min-height: 760px;
          max-width: 1280px;
          margin: auto;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 130px 24px 100px;
          text-align: center;
          opacity: 0;
          transform: translateY(18px);
          animation: stocky-content-reveal .9s ease-out 5.3s forwards;
        }

        .stocky-hero-kicker {
          color: #20d5b1;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .22em;
          text-transform: uppercase;
        }

        .stocky-hero-heading {
          margin-top: 22px;
          max-width: 1000px;
          font-size: clamp(3rem, 7.2vw, 6rem);
          font-weight: 900;
          line-height: .99;
          letter-spacing: -.065em;
        }

        .stocky-hero-heading span {
          display: block;
          color: #20d5b1;
        }

        .stocky-hero-description {
          max-width: 660px;
          margin-top: 26px;
          color: #aab5c6;
          font-size: 17px;
          line-height: 1.8;
        }

        .stocky-hero-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 15px;
          margin-top: 34px;
        }

        .stocky-hero-primary,
        .stocky-hero-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          border-radius: 12px;
          padding: 16px 25px;
          font-weight: 700;
          text-decoration: none;
          transition: transform .25s ease, background .25s ease;
        }

        .stocky-hero-primary {
          background: #17c9a5;
          color: #06130f;
        }

        .stocky-hero-secondary {
          border: 1px solid rgba(255,255,255,.2);
          color: white;
        }

        .stocky-hero-primary:hover,
        .stocky-hero-secondary:hover {
          transform: translateY(-4px);
        }

        .stocky-hero-features {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 25px;
          margin-top: 35px;
          color: #aab5c6;
          font-size: 12px;
        }

        .stocky-hero-features span {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .stocky-hero-features svg {
          width: 16px;
          height: 16px;
          color: #20d5b1;
        }

        .stocky-hero-signature {
          margin-top: 42px;
          color: #8d9aaf;
          font-family: monospace;
          font-size: 10px;
          letter-spacing: .25em;
          text-transform: uppercase;
        }

        .stocky-hero-signature span {
          color: #20d5b1;
        }

        .stocky-intro-complete .stocky-bull,
        .stocky-intro-complete .stocky-intro-impact,
        .stocky-intro-complete .stocky-intro-ring,
        .stocky-intro-complete .stocky-dust,
        .stocky-intro-complete .stocky-sparks,
        .stocky-intro-complete .stocky-intro-brand,
        .stocky-intro-complete .stocky-intro-skip {
          display: none;
        }

        .stocky-intro-complete .stocky-hero-content {
          animation: none;
          opacity: 1;
          transform: none;
        }

        @keyframes stocky-charge-left {
          0% { opacity: 0; transform: translateX(-20vw) scale(.8); }
          15% { opacity: 1; }
          78% { transform: translateX(53vw) scale(1.05); }
          88% { transform: translateX(48vw) scale(.94); }
          100% { opacity: 0; transform: translateX(48vw) scale(.94); }
        }

        @keyframes stocky-charge-right {
          0% { opacity: 0; transform: translateX(20vw) scaleX(-1) scale(.8); }
          15% { opacity: 1; }
          78% { transform: translateX(-53vw) scaleX(-1) scale(1.05); }
          88% { transform: translateX(-48vw) scaleX(-1) scale(.94); }
          100% { opacity: 0; transform: translateX(-48vw) scaleX(-1) scale(.94); }
        }

        @keyframes stocky-impact {
          0% { opacity: 0; transform: translate(-50%,-50%) scale(.1); }
          15% { opacity: 1; transform: translate(-50%,-50%) scale(2.5); }
          100% { opacity: 0; transform: translate(-50%,-50%) scale(0); }
        }

        @keyframes stocky-ring {
          0% { opacity: .95; width: 40px; height: 40px; }
          100% { opacity: 0; width: min(130vw,1500px); height: min(130vw,1500px); }
        }

        @keyframes stocky-dust-burst {
          0% { opacity: 0; transform: translate(-50%,-50%) scale(.2); }
          20% { opacity: .7; }
          100% { opacity: 0; transform: translate(-50%,-50%) scale(12); }
        }

        @keyframes stocky-sparks-burst {
          0% { opacity: 0; transform: translate(-50%,-50%) scale(.3); }
          20% { opacity: 1; }
          100% { opacity: 0; transform: translate(-50%,-50%) scale(7); }
        }

        @keyframes stocky-brand-reveal {
          from { opacity: 0; transform: translateY(22px) scale(.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes stocky-content-reveal {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes stocky-chart-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-1500px); }
        }

        @keyframes stocky-line-draw {
          to { stroke-dashoffset: 0; }
        }

        @keyframes stocky-line-glow {
          from { opacity: .55; }
          to { opacity: 1; }
        }

        @media (max-width: 640px) {
          .stocky-hero { min-height: 700px; }
          .stocky-hero-content { min-height: 700px; padding-top: 110px; }
          .stocky-bull { top: 25%; width: 75vw; }
          .stocky-hero-description { font-size: 14px; }
          .stocky-hero-features { gap: 13px; }
          .stocky-hero-actions { width: 100%; flex-direction: column; }
          .stocky-hero-primary, .stocky-hero-secondary { width: 100%; }
        }

        @media (prefers-reduced-motion: reduce) {
          .stocky-bull,
          .stocky-intro-impact,
          .stocky-intro-ring,
          .stocky-dust,
          .stocky-sparks,
          .stocky-intro-brand,
          .stocky-hero-content {
            animation: none !important;
          }
          .stocky-bull,
          .stocky-intro-impact,
          .stocky-intro-ring,
          .stocky-dust,
          .stocky-sparks,
          .stocky-intro-brand {
            display: none !important;
          }
          .stocky-hero-content { opacity: 1; transform: none; }
        }
      `}</style>

      <MarketChartBackdrop />

      {!introComplete && (
        <>
          <Bull side="left" />
          <Bull side="right" />
          <div className="stocky-intro-impact" />
          <div className="stocky-intro-ring" />
          <div className="stocky-dust" />
          <div className="stocky-sparks" />

          <div className="stocky-intro-brand">
            <div className="stocky-intro-title">STOCKY</div>
            <div className="stocky-intro-tagline">Where Money Meets Momentum.</div>
            <div className="stocky-intro-motto">
              LEARN <span>·</span> ANALYZE <span>·</span> PRACTICE
            </div>
          </div>

          <button
            type="button"
            className="stocky-intro-skip"
            onClick={() => setIntroComplete(true)}
          >
            Skip Intro <span aria-hidden="true">››</span>
          </button>
        </>
      )}

      <div className="stocky-hero-content">
        <p className="stocky-hero-kicker">
          AI-powered financial learning platform
        </p>

        <h1 className="stocky-hero-heading">
          Learn the markets.
          <span>Master your next move.</span>
        </h1>

        <p className="stocky-hero-description">
          Build investing confidence with AI-powered learning, market intelligence
          and a $100,000 paper-trading sandbox. Practice first. Take on the
          markets with knowledge.
        </p>

        <div className="stocky-hero-actions">
          <Link to="/markets" className="stocky-hero-primary">
            Launch Terminal <ArrowRight size={17} />
          </Link>

          <Link to="/sandbox" className="stocky-hero-secondary">
            Explore Paper Trading <span>↗</span>
          </Link>
        </div>

        <div className="stocky-hero-features">
          <span><ShieldCheck /> Risk-free practice</span>
          <span><Globe2 /> Global market insights</span>
          <span><GraduationCap /> Learn at your pace</span>
        </div>

        <p className="stocky-hero-signature">
          STOCKY <span>/</span> Where Money Meets Momentum.
        </p>
      </div>
    </section>
  );
}
