import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/predict', label: 'Predict Price' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/models', label: 'Models' },
  { to: '/history', label: 'History' },
];

export function Navbar({ health }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E8E1D7] bg-[#F5F1E9]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Left: Brand Identity */}
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9CBB9] bg-white font-serif text-base font-bold text-[#B96743] transition-colors group-hover:border-[#B96743]">
            U
          </div>
          <div>
            <div className="font-serif text-base font-semibold tracking-tight text-[#292923] sm:text-lg">
              Used Car Price Precision
            </div>
            <div className="hidden text-[11px] tracking-wide text-[#77766D] sm:block">
              Smarter Predictions. Better Car Deals.
            </div>
          </div>
        </Link>

        {/* Right: Desktop Navigation */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#B96743]'
                    : 'text-[#292923]/80 hover:text-[#B96743]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#B96743]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-[#E8E1D7] bg-white p-2 text-[#292923] transition-colors hover:border-[#B96743] md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E8E1D7] bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-l-2 border-[#B96743] bg-[#F5F1E9] text-[#B96743]'
                      : 'text-[#292923] hover:bg-[#F5F1E9]'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          {health?.best_model && (
            <div className="mt-3 border-t border-[#E8E1D7] pt-2.5 text-xs text-[#77766D]">
              Active Engine: {health.best_model}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
