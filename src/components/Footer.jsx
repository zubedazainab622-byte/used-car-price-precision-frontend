import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-[#E8E1D7] bg-[#EEE8DE]/60 py-10 text-sm text-[#77766D]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <div className="font-serif text-base font-semibold text-[#292923]">
            Used Car Price Precision
          </div>
          <p className="mt-1 text-xs text-[#77766D]">
            Editorial Indian automotive valuation grounded in CarDekho market listings and
            monotonic machine learning.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#292923]">
          <Link to="/predict" className="hover:text-[#B96743]">
            Valuation Calculator
          </Link>
          <Link to="/analytics" className="hover:text-[#B96743]">
            Market Analytics
          </Link>
          <Link to="/models" className="hover:text-[#B96743]">
            Model Benchmarks
          </Link>
          <Link to="/history" className="hover:text-[#B96743]">
            History Log
          </Link>
        </div>
      </div>
    </footer>
  );
}
