import React from 'react';
import { CarFront } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#070b14] py-8 text-sm text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <CarFront className="h-4 w-4 text-sky-400" />
          <span className="font-semibold text-slate-200">Used Car Price Precision</span>
          <span className="hidden text-slate-600 sm:inline">·</span>
          <span className="hidden sm:inline">Trained on CarDekho Market Dataset</span>
        </div>
        <div className="text-xs text-slate-500">
          Scikit-learn · XGBoost · FastAPI · SQLite · React · Recharts
        </div>
      </div>
    </footer>
  );
}
