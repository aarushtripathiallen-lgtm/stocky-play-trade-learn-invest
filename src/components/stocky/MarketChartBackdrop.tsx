const CANDLES = [
  { x: 42, high: 645, low: 752, open: 716, close: 680 },
  { x: 92, high: 622, low: 726, open: 672, close: 705 },
  { x: 142, high: 640, low: 780, open: 700, close: 744 },
  { x: 192, high: 666, low: 760, open: 742, close: 690 },
  { x: 242, high: 610, low: 718, open: 690, close: 632 },
  { x: 292, high: 590, low: 694, open: 634, close: 670 },
  { x: 342, high: 610, low: 750, open: 670, close: 724 },
  { x: 392, high: 655, low: 735, open: 720, close: 674 },
  { x: 442, high: 600, low: 700, open: 674, close: 620 },
  { x: 492, high: 566, low: 674, open: 620, close: 648 },
  { x: 542, high: 580, low: 715, open: 648, close: 690 },
  { x: 592, high: 610, low: 700, open: 690, close: 632 },
  { x: 642, high: 548, low: 660, open: 632, close: 575 },
  { x: 692, high: 530, low: 642, open: 575, close: 610 },
  { x: 742, high: 552, low: 680, open: 610, close: 656 },
  { x: 792, high: 570, low: 660, open: 656, close: 590 },
  { x: 842, high: 520, low: 620, open: 590, close: 548 },
  { x: 892, high: 505, low: 610, open: 548, close: 580 },
  { x: 942, high: 520, low: 635, open: 580, close: 620 },
  { x: 992, high: 550, low: 632, open: 620, close: 570 },
  { x: 1042, high: 485, low: 590, open: 570, close: 510 },
  { x: 1092, high: 470, low: 570, open: 510, close: 540 },
  { x: 1142, high: 485, low: 600, open: 540, close: 582 },
  { x: 1192, high: 500, low: 590, open: 582, close: 530 },
  { x: 1242, high: 445, low: 555, open: 530, close: 475 },
  { x: 1292, high: 430, low: 540, open: 475, close: 505 },
  { x: 1342, high: 450, low: 575, open: 505, close: 548 },
  { x: 1392, high: 465, low: 555, open: 548, close: 485 },
  { x: 1442, high: 405, low: 520, open: 485, close: 430 },
  { x: 1492, high: 390, low: 490, open: 430, close: 455 },
] as const;

/** Decorative market-chart artwork. It is intentionally not presented as live market data. */
export function MarketChartBackdrop() {
  return (
    <div className="stocky-market-backdrop" aria-hidden="true">
      <svg
        className="stocky-market-svg"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <linearGradient id="stocky-market-cyan" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.05" />
            <stop offset="48%" stopColor="#22d3ee" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#67e8f9" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="stocky-market-green" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.04" />
            <stop offset="55%" stopColor="#34d399" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="stocky-market-red" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.02" />
            <stop offset="50%" stopColor="#fb7185" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#fb7185" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        <g className="stocky-market-candles">
          {CANDLES.map((candle) => {
            const rising = candle.close >= candle.open;
            const color = rising ? "#34d399" : "#fb7185";
            return (
              <g key={candle.x}>
                <line
                  x1={candle.x}
                  y1={candle.high}
                  x2={candle.x}
                  y2={candle.low}
                  stroke={color}
                  strokeWidth="2"
                />
                <rect
                  x={candle.x - 7}
                  y={Math.min(candle.open, candle.close)}
                  width="14"
                  height={Math.max(9, Math.abs(candle.close - candle.open))}
                  rx="2"
                  fill={color}
                />
              </g>
            );
          })}
        </g>

        <path
          className="stocky-market-line stocky-market-line--main"
          d="M-40 438 C35 432 52 390 112 402 S190 470 250 435 S334 350 402 372 S484 450 546 407 S638 305 710 328 S802 412 866 365 S950 270 1020 294 S1110 382 1172 342 S1260 245 1328 262 S1420 340 1480 294 S1550 225 1640 238"
          fill="none"
          stroke="url(#stocky-market-cyan)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          className="stocky-market-line stocky-market-line--secondary"
          d="M-40 555 C48 530 78 574 146 548 S248 484 318 515 S410 590 476 555 S568 470 634 488 S728 564 796 526 S894 438 960 458 S1058 540 1128 502 S1222 420 1292 445 S1390 510 1450 465 S1540 410 1640 425"
          fill="none"
          stroke="url(#stocky-market-green)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          className="stocky-market-line stocky-market-line--tertiary"
          d="M-40 300 C44 325 78 278 142 292 S242 354 308 322 S402 250 470 268 S562 336 628 306 S716 228 782 246 S878 316 942 282 S1034 208 1100 228 S1190 292 1256 260 S1348 190 1410 208 S1512 270 1640 224"
          fill="none"
          stroke="url(#stocky-market-red)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        <g className="stocky-market-axis-labels" fill="currentColor">
          <text x="72" y="130">MARKET FLOW</text>
          <text x="1360" y="820">PRICE ACTION</text>
          <text x="72" y="842">LEARN · ANALYZE · PRACTICE</text>
        </g>
      </svg>
      <div className="stocky-market-edge-fade" />
    </div>
  );
}
