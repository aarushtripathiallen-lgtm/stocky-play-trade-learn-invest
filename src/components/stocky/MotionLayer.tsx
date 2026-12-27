
import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";

/* ============================================================
   CUSTOM BITCOIN COIN
   Vector-drawn logo instead of a font-dependent Unicode glyph.
   ============================================================ */

function BitcoinCoin({ className = "" }: { className?: string }) {
  return (
    <div
      data-motion-coin
      className={`absolute z-[1] h-14 w-14 drop-shadow-[0_0_22px_rgba(245,158,11,0.65)] sm:h-[4.5rem] sm:w-[4.5rem] ${className}`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <defs>
          <linearGradient id="stocky-bitcoin-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff3a3" />
            <stop offset="28%" stopColor="#fbbf24" />
            <stop offset="65%" stopColor="#e99a08" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>

          <linearGradient id="stocky-bitcoin-shine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".75" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <filter id="stocky-bitcoin-glow">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Coin body */}
        <circle cx="50" cy="50" r="47" fill="#8a4b06" />
        <circle cx="50" cy="48" r="44" fill="url(#stocky-bitcoin-metal)" />

        {/* Engraved rim */}
        <circle
          cx="50"
          cy="48"
          r="37"
          fill="none"
          stroke="#fff0a3"
          strokeWidth="2"
          opacity=".75"
        />

        <circle
          cx="50"
          cy="48"
          r="32"
          fill="none"
          stroke="#8a4b06"
          strokeWidth=".8"
          opacity=".4"
        />

        {/* Custom Bitcoin B */}
        <path
          d="M34 19 H56 C74 19 84 28 84 42 C84 51 79 57 71 61 C82 64 88 72 88 84 C88 101 76 110 56 110 H34 Z M49 34 V51 H57 C66 51 71 48 71 42 C71 36 66 34 57 34 Z M49 67 V94 H58 C69 94 74 90 74 81 C74 72 68 67 58 67 Z"
          fill="#713f12"
          fillRule="evenodd"
          transform="translate(0 -9) scale(1 0.94)"
        />

        {/* Bitcoin's two distinctive vertical strokes */}
        <path
          d="M42 18 V84 M59 18 V84"
          stroke="#713f12"
          strokeWidth="4"
          strokeLinecap="round"
          filter="url(#stocky-bitcoin-glow)"
        />

        {/* Metallic reflection */}
        <path
          d="M18 31 C24 17 38 8 52 8"
          fill="none"
          stroke="url(#stocky-bitcoin-shine)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".8"
        />
      </svg>
    </div>
  );
}

/* ============================================================
   BULL ILLUSTRATION
   Two inward-facing vector bulls with neon outlines.
   ============================================================ */

function BullMark({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 280 180"
      className="h-full w-full overflow-visible"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <filter id={mirrored ? "stocky-bull-glow-right" : "stocky-bull-glow-left"}>
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g
        transform={mirrored ? "translate(280 0) scale(-1 1)" : undefined}
        filter={mirrored ? "url(#stocky-bull-glow-right)" : "url(#stocky-bull-glow-left)"}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {/* Tail */}
        <path
          d="M49 73 C29 67 22 50 28 34 M28 34 C31 27 37 28 35 36"
          fill="none"
          strokeWidth="5"
        />

        {/* Main body and shoulders */}
        <path
          d="M45 81 C42 57 59 43 83 39 C112 32 148 34 170 45 C185 52 195 65 198 79 L214 81 L231 69 L248 74 L240 91 L220 101 L204 100 C199 118 181 130 158 133 L155 160 L140 160 L135 135 L96 135 L89 160 L74 160 L76 124 C54 117 44 102 45 81 Z"
          fill="currentColor"
          fillOpacity=".22"
        />

        {/* Front shoulder / neck shape */}
        <path
          d="M157 47 C175 37 196 43 205 61 C211 72 209 91 200 103 C192 115 177 121 163 122 L150 102 Z"
          fill="currentColor"
          fillOpacity=".25"
        />

        {/* Head and muzzle */}
        <path
          d="M192 61 C206 56 224 61 238 72 L250 73 L240 91 L219 101 L202 98"
          fill="currentColor"
          fillOpacity=".36"
        />

        {/* Horns */}
        <path
          d="M181 49 C188 37 186 27 177 18 C173 14 179 9 185 13 C200 23 205 39 194 56"
          fill="none"
          strokeWidth="6"
        />

        <path
          d="M199 53 C211 43 214 32 207 19 C205 14 211 10 216 15 C228 31 222 48 207 63"
          fill="none"
          strokeWidth="6"
        />

        {/* Legs */}
        <path d="M77 113 L73 157 H88 L98 117" fill="currentColor" />
        <path d="M127 124 L128 157 H143 L149 119" fill="currentColor" />

        {/* Hooves */}
        <path d="M71 156 H90 L88 164 H69 Z" fill="currentColor" />
        <path d="M126 156 H146 L146 164 H128 Z" fill="currentColor" />

        {/* Eye and nostril */}
        <circle cx="214" cy="76" r="3" fill="currentColor" stroke="none" />
        <circle cx="238" cy="82" r="2.5" fill="currentColor" stroke="none" />

        {/* Body highlights */}
        <path
          d="M73 69 C93 51 131 48 157 58"
          fill="none"
          strokeWidth="2"
          opacity=".5"
        />
      </g>
    </svg>
  );
}

/* ============================================================
   GLOBAL MOTION LAYER
   ============================================================ */

export function MotionLayer() {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const layer = layerRef.current;

    if (!layer) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) return;

    const animations: Array<{ revert: () => void }> = [];

    // ---------------------------------------------------------
    // 1. Scroll-triggered reveals
    // ---------------------------------------------------------

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const element = entry.target as HTMLElement;

          revealObserver.unobserve(element);

          const animation = animate(element, {
            opacity: [0, 1],
            translateY: [42, 0],
            scale: [0.975, 1],
            filter: ["blur(9px)", "blur(0px)"],
            duration: 900,
            ease: "out(4)",
          });

          animations.push(animation);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -7% 0px",
      },
    );

    const registerReveal = (element: HTMLElement) => {
      if (element.dataset["motionObserved"] === "true") return;

      element.dataset["motionObserved"] = "true";
      element.style.opacity = "0";

      revealObserver.observe(element);
    };

    const observeRevealElements = (root: ParentNode) => {
      if (
        root instanceof HTMLElement &&
        root.matches("[data-scroll-reveal], .reveal")
      ) {
        registerReveal(root);
      }

      root
        .querySelectorAll<HTMLElement>("[data-scroll-reveal], .reveal")
        .forEach(registerReveal);
    };

    observeRevealElements(document);

    // Discover elements rendered after route changes.
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            observeRevealElements(node);
          }
        });
      });
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    // ---------------------------------------------------------
    // 2. Brighter, continuously drawing market paths
    // ---------------------------------------------------------

    const chartLines = layer.querySelectorAll<SVGPathElement>(
      "[data-market-line]",
    );

    chartLines.forEach((line, index) => {
      const animation = animate(line, {
        strokeDashoffset: [100, 0],
        duration: index === 0 ? 11000 : 14500,
        delay: index * 500,
        alternate: true,
        loop: true,
        ease: "linear",
      });

      animations.push(animation);
    });

    // ---------------------------------------------------------
    // 3. Metallic Bitcoin coins
    // ---------------------------------------------------------

    const coins = layer.querySelectorAll<HTMLElement>(
      "[data-motion-coin]",
    );

    const coinAnimation = animate(coins, {
      translateY: [-16, 16],
      rotate: [-9, 9],
      scale: [0.96, 1.05],
      delay: stagger(420),
      duration: 3600,
      alternate: true,
      loop: true,
      ease: "inOut(2)",
    });

    animations.push(coinAnimation);

    // ---------------------------------------------------------
    // 4. Bulls charging toward each other
    // ---------------------------------------------------------

    const leftBull = layer.querySelector<HTMLElement>(
      "[data-motion-bull-left]",
    );

    const rightBull = layer.querySelector<HTMLElement>(
      "[data-motion-bull-right]",
    );

    if (leftBull) {
      const animation = animate(leftBull, {
        translateX: [-34, 24],
        rotate: [-2, 2],
        scale: [0.98, 1.035],
        duration: 2700,
        alternate: true,
        loop: true,
        ease: "inOut(3)",
      });

      animations.push(animation);
    }

    if (rightBull) {
      const animation = animate(rightBull, {
        translateX: [34, -24],
        rotate: [2, -2],
        scale: [0.98, 1.035],
        duration: 2700,
        alternate: true,
        loop: true,
        ease: "inOut(3)",
      });

      animations.push(animation);
    }

    // ---------------------------------------------------------
    // 5. Ambient glowing particles
    // ---------------------------------------------------------

    const particles = layer.querySelectorAll<HTMLElement>(
      "[data-motion-particle]",
    );

    const particleAnimation = animate(particles, {
      translateY: [-15, 15],
      translateX: [-8, 8],
      opacity: [0.25, 0.95],
      scale: [0.8, 1.5],
      delay: stagger(180),
      duration: 3200,
      alternate: true,
      loop: true,
      ease: "inOut(2)",
    });

    animations.push(particleAnimation);

    return () => {
      revealObserver.disconnect();
      mutationObserver.disconnect();

      animations.forEach((animation) => {
        animation.revert();
      });
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Main ambient atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.12),transparent_58%)]" />

      <div className="bg-grid absolute inset-0 opacity-35" />

      {/* Glowing market orbs */}
      <div className="absolute -left-48 top-[12%] h-[32rem] w-[32rem] rounded-full bg-primary/15 blur-[125px]" />

      <div className="absolute -right-48 top-[45%] h-[34rem] w-[34rem] rounded-full bg-bull/15 blur-[135px]" />

      <div className="absolute bottom-[-15rem] left-[28%] h-[30rem] w-[30rem] rounded-full bg-splash-indigo/10 blur-[130px]" />

      {/* ======================================================
          MARKET LINES
          A more visible, glowing uptrend and downtrend.
         ====================================================== */}

      <svg
        className="absolute left-0 top-[8%] h-[54vh] w-full opacity-[0.42]"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="motion-market-green" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.15" />
            <stop offset="45%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#86efac" stopOpacity="0.8" />
          </linearGradient>

          <linearGradient id="motion-market-red" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#f87171" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0.8" />
          </linearGradient>

          <filter id="motion-chart-glow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Rising market path */}
        <path
          data-market-line
          pathLength={100}
          d="M0 300 L80 280 L150 315 L220 230 L300 250 L380 175 L450 205 L520 145 L610 185 L690 105 L760 130 L850 70 L920 110 L1010 55 L1090 95 L1170 45 L1270 80 L1360 22 L1440 48"
          fill="none"
          stroke="url(#motion-market-green)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="100"
          strokeDashoffset="100"
          filter="url(#motion-chart-glow)"
        />

        {/* Falling market path */}
        <path
          data-market-line
          pathLength={100}
          d="M0 85 L100 110 L180 70 L260 145 L350 120 L430 190 L520 155 L610 225 L700 180 L790 260 L880 220 L960 295 L1050 260 L1140 330 L1230 280 L1330 355 L1440 310"
          fill="none"
          stroke="url(#motion-market-red)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="100"
          strokeDashoffset="100"
          filter="url(#motion-chart-glow)"
        />
      </svg>

      {/* ======================================================
          BULL VS BULL
          Two large, inward-facing neon bull illustrations.
         ====================================================== */}

      <div className="absolute left-1/2 top-[73%] flex w-[min(94vw,1100px)] -translate-x-1/2 -translate-y-1/2 items-center justify-between opacity-[0.46]">
        <div
          data-motion-bull-left
          className="h-[110px] w-[165px] text-bull drop-shadow-[0_0_18px_rgba(34,197,94,0.8)] sm:h-[170px] sm:w-[260px]"
        >
          <BullMark />
        </div>

        <div
          data-motion-bull-right
          className="h-[110px] w-[165px] text-primary drop-shadow-[0_0_18px_rgba(6,182,212,0.8)] sm:h-[170px] sm:w-[260px]"
        >
          <BullMark mirrored />
        </div>
      </div>

      {/* Small collision glow */}
      <div className="absolute left-1/2 top-[73%] h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bull/20 blur-2xl" />

      {/* ======================================================
          FLOATING BITCOIN COINS
          Positioned at the edges to avoid covering headings.
         ====================================================== */}

      <BitcoinCoin className="left-[4%] top-[68%] h-12 w-12 sm:h-[4.5rem] sm:w-[4.5rem]" />

      <BitcoinCoin className="right-[4%] top-[32%] h-[3.75rem] w-[3.75rem] sm:h-20 sm:w-20" />

      <BitcoinCoin className="bottom-[9%] left-[17%] h-10 w-10 sm:h-14 sm:w-14" />

      <BitcoinCoin className="bottom-[11%] right-[18%] h-12 w-12 sm:h-16 sm:w-16" />

      {/* ======================================================
          AMBIENT PARTICLES
         ====================================================== */}

      {Array.from({ length: 18 }).map((_, index) => (
        <span
          key={index}
          data-motion-particle
          className="absolute h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_14px_hsl(var(--primary))]"
          style={{
            left: `${(index * 37 + 11) % 100}%`,
            top: `${(index * 53 + 7) % 100}%`,
            opacity: 0.45,
          }}
        />
      ))}

      {/* Floating financial symbols */}
      <span className="absolute right-[8%] top-[57%] font-mono text-5xl font-bold text-bull/20 drop-shadow-[0_0_12px_rgba(34,197,94,0.5)]">
        $
      </span>

      <span className="absolute bottom-[32%] left-[5%] font-mono text-4xl font-bold text-primary/20 drop-shadow-[0_0_12px_rgba(6,182,212,0.5)]">
        $
      </span>
    </div>
  );
}