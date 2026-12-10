import React from 'react';

export function CarIllustration({ className = '' }) {
  return (
    <div className={`relative select-none ${className}`}>
      {/* Subtle radial glow behind car */}
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-sky-500/20 via-cyan-400/10 to-transparent blur-2xl" />

      <div className="relative overflow-hidden rounded-2xl border border-sky-500/20 bg-gradient-to-br from-[#0d1629] via-[#09101f] to-[#070b14] p-6 shadow-2xl">
        {/* Telemetry grid header */}
        <div className="mb-4 flex items-center justify-between text-xs font-medium text-slate-400">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="tracking-wider uppercase text-sky-300">ML Valuation Telemetry</span>
          </div>
          <span className="rounded-full border border-slate-700/80 bg-slate-800/60 px-2.5 py-0.5 text-[11px] text-slate-300">
            CarDekho Real Market Data
          </span>
        </div>

        {/* High-precision vector sedan silhouette & aerodynamic wireframe */}
        <svg
          viewBox="0 0 640 250"
          className="w-full h-auto drop-shadow-[0_12px_28px_rgba(14,165,233,0.22)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Automotive valuation silhouette illustration"
        >
          <defs>
            <linearGradient id="bodyGrad" x1="60" y1="80" x2="580" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#172554" />
            </linearGradient>
            <linearGradient id="accentStroke" x1="40" y1="120" x2="600" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#0ea5e9" stopOpacity="1" />
              <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="glassGrad" x1="190" y1="65" x2="430" y2="115" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          {/* Ground shadow & scan baseline */}
          <ellipse cx="320" cy="206" rx="265" ry="12" fill="#0ea5e9" fillOpacity="0.12" />
          <line x1="36" y1="206" x2="604" y2="206" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="4 4" />

          {/* Measurement markers */}
          <line x1="72" y1="44" x2="566" y2="44" stroke="#38bdf8" strokeOpacity="0.25" strokeWidth="1" />
          <line x1="72" y1="38" x2="72" y2="50" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1" />
          <line x1="566" y1="38" x2="566" y2="50" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1" />
          <text x="319" y="38" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontFamily="Inter, sans-serif" opacity="0.75">
            MULTI-FACTOR FEATURE EXTRACTION · AGE · USAGE · POWERTRAIN
          </text>

          {/* Main Sedan Body */}
          <path
            d="M72 162 C68 148, 76 130, 108 122 L176 112 C208 82, 250 64, 315 63 C382 62, 434 78, 476 110 L548 118 C572 122, 584 136, 582 154 L578 168 C576 174, 568 178, 558 178 L522 178 C518 148, 496 132, 468 132 C440 132, 418 148, 414 178 L224 178 C220 148, 198 132, 170 132 C142 132, 120 148, 116 178 L86 178 C76 178, 72 170, 72 162 Z"
            fill="url(#bodyGrad)"
            stroke="url(#accentStroke)"
            strokeWidth="2.2"
          />

          {/* Cabin Windows */}
          <path
            d="M192 110 C222 83, 258 72, 314 71 C364 70, 410 82, 452 109 L192 110 Z"
            fill="url(#glassGrad)"
            stroke="#38bdf8"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <line x1="318" y1="71" x2="310" y2="110" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.5" />

          {/* Character & Beltline */}
          <path d="M126 134 C225 128, 390 126, 526 132" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="1.2" />

          {/* LED Headlight & Taillight */}
          <path d="M84 136 L118 132 L106 144 L80 144 Z" fill="#38bdf8" fillOpacity="0.9" />
          <path d="M556 128 L576 132 L572 142 L546 138 Z" fill="#f43f5e" fillOpacity="0.85" />

          {/* Front Wheel */}
          <circle cx="170" cy="176" r="32" fill="#070b14" stroke="#38bdf8" strokeWidth="2.5" />
          <circle cx="170" cy="176" r="21" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="170" cy="176" r="7" fill="#38bdf8" />
          <line x1="170" y1="155" x2="170" y2="197" stroke="#94a3b8" strokeOpacity="0.5" strokeWidth="1.4" />
          <line x1="149" y1="176" x2="191" y2="176" stroke="#94a3b8" strokeOpacity="0.5" strokeWidth="1.4" />

          {/* Rear Wheel */}
          <circle cx="468" cy="176" r="32" fill="#070b14" stroke="#38bdf8" strokeWidth="2.5" />
          <circle cx="468" cy="176" r="21" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="468" cy="176" r="7" fill="#38bdf8" />
          <line x1="468" y1="155" x2="468" y2="197" stroke="#94a3b8" strokeOpacity="0.5" strokeWidth="1.4" />
          <line x1="447" y1="176" x2="489" y2="176" stroke="#94a3b8" strokeOpacity="0.5" strokeWidth="1.4" />
        </svg>

        {/* Bottom telemetry callouts */}
        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-3 text-center">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Pipeline</div>
            <div className="text-xs font-semibold text-slate-200">5 Tuned Regressors</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Calibration</div>
            <div className="text-xs font-semibold text-sky-400">80% Conformal CI</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Currency</div>
            <div className="text-xs font-semibold text-slate-200">Indian Rupees (₹)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
