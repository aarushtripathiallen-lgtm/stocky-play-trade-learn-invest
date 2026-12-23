import { useCallback, useEffect, useRef, useState } from "react";

const SESSION_KEY = "stocky-cinematic-intro-v3";
const INTRO_DURATION_MS = 6200;

function BullArtwork({ side }: { side: "left" | "right" }) {
  const gradientId = `stocky-bull-metal-${side}`;
  const highlightId = `stocky-bull-highlight-${side}`;

  return (
    <div
      className={`stocky-intro-bull stocky-intro-bull--${side}`}
      aria-hidden="true"
    >
      <svg
        className="stocky-bull-svg"
        viewBox="0 0 480 300"
        role="presentation"
        focusable="false"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="var(--bull-light)" />
            <stop offset="42%" stopColor="var(--bull-mid)" />
            <stop offset="100%" stopColor="var(--bull-dark)" />
          </linearGradient>
          <linearGradient id={highlightId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.02" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        <g fill={`url(#${gradientId})`} stroke="rgba(255,255,255,.13)" strokeWidth="1.2" strokeLinejoin="round">
          {/* Tail */}
          <path d="M93 130 C63 125 44 108 49 91 C52 81 61 77 68 83 C58 88 59 99 68 105 C77 112 88 113 103 112 Z" />
          <path d="M53 86 C42 79 34 83 30 94 C39 91 45 96 49 105 Z" />

          {/* Rear legs */}
          <path className="stocky-bull-leg stocky-bull-leg--rear-far" d="M126 169 C124 193 116 220 108 246 L101 265 C97 275 105 280 119 275 L135 264 L150 211 L158 181 Z" />
          <path className="stocky-bull-leg stocky-bull-leg--rear-near" d="M157 176 C164 199 165 222 161 249 L157 268 C155 280 167 283 180 274 L188 260 L185 214 L188 182 Z" />

          {/* Front legs */}
          <path className="stocky-bull-leg stocky-bull-leg--front-far" d="M275 165 C282 191 280 219 275 246 L269 266 C267 278 278 282 292 275 L306 262 L309 213 L310 176 Z" />
          <path className="stocky-bull-leg stocky-bull-leg--front-near" d="M305 158 C315 184 325 207 329 232 L333 260 C335 274 348 276 359 265 L357 249 L347 211 L339 169 Z" />

          {/* Main body and shoulder */}
          <path d="M83 139 C80 108 99 83 132 69 C163 55 218 53 256 67 C284 77 307 95 322 119 C329 132 330 149 322 166 C312 190 292 207 264 214 C234 223 205 218 181 209 C153 199 125 190 105 172 C92 161 86 151 83 139 Z" />
          <path d="M250 83 C277 83 302 98 320 119 C334 136 341 157 333 177 C326 195 311 205 291 209 C301 184 300 158 289 136 C278 114 264 98 250 83 Z" opacity="0.78" />

          {/* Neck, lowered head and muzzle */}
          <path d="M292 102 C316 88 345 88 367 103 C383 114 388 132 399 140 C412 143 427 144 440 151 C450 157 448 169 435 174 L405 184 C385 189 365 180 350 165 C342 183 330 195 315 201 C319 178 315 155 306 137 Z" />
          <path d="M389 144 C410 143 430 148 440 155 C449 161 444 171 432 175 C412 182 392 179 375 169 Z" opacity="0.76" />

          {/* Horns */}
          <path d="M352 111 C346 94 339 80 326 73 C330 91 333 103 340 116 C345 119 350 117 352 111 Z" />
          <path d="M375 113 C382 94 395 84 411 85 C400 95 394 107 391 122 C385 125 379 121 375 113 Z" />

          {/* Hooves */}
          <path d="M99 264 C109 262 125 263 135 260 L132 272 C121 281 104 281 98 274 Z" fill="#26313a" />
          <path d="M157 264 C166 264 178 263 187 259 L185 272 C175 282 160 283 154 276 Z" fill="#26313a" />
          <path d="M269 263 C281 262 296 263 306 259 L304 272 C292 282 276 282 268 275 Z" fill="#26313a" />
          <path d="M333 258 C342 259 352 255 359 250 L363 264 C355 276 339 280 332 271 Z" fill="#26313a" />
        </g>

        {/* Restrained muscle and face detailing */}
        <g fill="none" stroke={`url(#${highlightId})`} strokeLinecap="round" strokeWidth="3">
          <path d="M117 113 C147 80 207 74 251 91" />
          <path d="M133 158 C158 181 191 190 218 188" />
          <path d="M274 112 C294 128 301 153 292 177" />
          <path d="M351 134 C367 139 380 149 389 161" />
        </g>
        <g fill="#17212b">
          <ellipse cx="389" cy="137" rx="4.5" ry="3.8" />
          <ellipse cx="433" cy="160" rx="3.2" ry="2.2" />
        </g>
        <path d="M408 176 C418 180 429 178 437 173" fill="none" stroke="rgba(20,28,38,.65)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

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
      // The intro can still be dismissed if storage is unavailable.
    }
    setLeaving(true);
    exitTimer.current = window.setTimeout(() => setVisible(false), 650);
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "true") return;
    } catch {
      // Continue with the intro if session storage is blocked.
    }

    setVisible(true);
    const timer = window.setTimeout(dismiss, INTRO_DURATION_MS);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(exitTimer.current);
    };
  }, [dismiss]);

  if (!visible) return null;

  return (
    <div
      className={`stocky-cinematic-intro${leaving ? " stocky-cinematic-intro--leaving" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Introducing Stocky"
    >
      <div className="stocky-intro-wash" />
      <button className="stocky-intro-skip" type="button" onClick={dismiss}>
        Skip intro <span aria-hidden="true">↗</span>
      </button>

      <div className="stocky-collision-scene" aria-hidden="true">
        <div className="stocky-scene-speedline stocky-scene-speedline--one" />
        <div className="stocky-scene-speedline stocky-scene-speedline--two" />
        <BullArtwork side="left" />
        <BullArtwork side="right" />

        <div className="stocky-impact-burst">
          <span className="stocky-impact-core" />
          <span className="stocky-impact-ring stocky-impact-ring--one" />
          <span className="stocky-impact-ring stocky-impact-ring--two" />
          <span className="stocky-impact-dust stocky-impact-dust--one" />
          <span className="stocky-impact-dust stocky-impact-dust--two" />
          <span className="stocky-impact-dust stocky-impact-dust--three" />
          <span className="stocky-impact-dust stocky-impact-dust--four" />
          <span className="stocky-impact-dust stocky-impact-dust--five" />
        </div>
      </div>

      <div className="stocky-intro-brand" aria-live="polite">
        <h1>STOCKY</h1>
        <p className="stocky-intro-tagline">Where Money Meets Momentum.</p>
        <p className="stocky-intro-pillars">LEARN <span>·</span> ANALYZE <span>·</span> PRACTICE</p>
      </div>
    </div>
  );
}
