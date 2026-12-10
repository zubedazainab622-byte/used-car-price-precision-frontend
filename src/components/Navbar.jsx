import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  CarFront,
  Calculator,
  BarChart3,
  Cpu,
  History,
  Menu,
  X,
  Activity,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: CarFront },
  { to: '/predict', label: 'Predict Price', icon: Calculator },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/models', label: 'Models', icon: Cpu },
  { to: '/history', label: 'History', icon: History },
];

export function Navbar({ health }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const modelReady = health?.model_loaded;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg shadow-sky-500/25 transition-transform group-hover:scale-105">
            <CarFront className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white sm:text-base">
              Used Car Price <span className="text-sky-400">Precision</span>
            </div>
            <div className="hidden text-[11px] text-slate-400 sm:block">
              Smarter Predictions. Better Car Deals.
            </div>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1.5 md:flex">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Status badge & Mobile toggle */}
        <div className="flex items-center gap-3">
          <div
            className={`hidden items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium lg:flex ${
              modelReady
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>{modelReady ? `${health.best_model || 'ML Ready'}` : 'Connecting API...'}</span>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-white md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-800 bg-[#0b1221] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
