import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  Database,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { CarIllustration } from '../components/CarIllustration';

export function HomePage({ health, modelsData }) {
  const bestModel = modelsData?.models?.[0];
  const datasetRecords = health?.dataset_records;

  return (
    <div className="automotive-grid-bg">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              ML-Powered Automotive Valuation
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Used Car Price{' '}
              <span className="bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">
                Precision
              </span>
            </h1>

            <p className="text-xl font-medium text-sky-200/90">
              Smarter Predictions. Better Car Deals.
            </p>

            <p className="max-w-xl text-base leading-relaxed text-slate-300">
              An end-to-end Machine Learning valuation system trained on real Indian used-car
              transactions from CarDekho. Estimate fair resale prices in Indian Rupees (₹), analyze
              depreciation trajectories, and compare models with statistically calibrated
              uncertainty intervals.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/predict"
                className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/30 transition-all hover:from-sky-400 hover:to-blue-500 hover:shadow-sky-400/40"
              >
                Predict Your Car's Price
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/analytics"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-sky-500/50 hover:text-white"
              >
                <BarChart3 className="h-4 w-4 text-sky-400" />
                Explore Market Analytics
              </Link>
            </div>

            {/* Live KPI Strip */}
            <div className="grid grid-cols-3 gap-4 border-t border-slate-800/80 pt-6">
              <div>
                <div className="text-2xl font-bold text-white">
                  {bestModel ? `${(bestModel.r2 * 100).toFixed(1)}%` : '—'}
                </div>
                <div className="text-xs text-slate-400">Test R² Accuracy</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-sky-400">
                  {datasetRecords ? datasetRecords.toLocaleString('en-IN') : '—'}
                </div>
                <div className="text-xs text-slate-400">Cleaned Market Listings</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">
                  {modelsData?.models?.length || '—'}
                </div>
                <div className="text-xs text-slate-400">ML Models Compared</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <CarIllustration />
          </div>
        </div>
      </section>

      {/* How It Works - White Surfaces on Dark Navy */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              How the Valuation Pipeline Works
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Leak-free preprocessing, tuned ensemble regression, and SQLite audit history.
            </p>
          </div>
          <Link
            to="/models"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-sky-300"
          >
            View Model Benchmarks
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: Database,
              title: 'Vehicle Specification & Feature Engineering',
              desc: 'Enter brand, model, year, odometer reading, fuel, transmission, ownership, and seller type. The pipeline computes vehicle age, annual usage rate, and resolves model powertrain specs.',
            },
            {
              step: '02',
              icon: Cpu,
              title: 'Trained ML Regression Inference',
              desc: 'Inputs flow through the saved Scikit-learn ColumnTransformer (StandardScaler, OneHotEncoder, cross-fitted TargetEncoder) into the top-validated log-target regressor.',
            },
            {
              step: '03',
              icon: ShieldCheck,
              title: 'Fair Deal Range & Depreciation Analytics',
              desc: 'Receive an instant INR valuation alongside an 80% empirical conformal interval, counterfactual price drivers, and a 1-year depreciation forecast.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group rounded-2xl bg-white p-6 text-slate-900 shadow-xl shadow-black/25 transition-all duration-200 hover:-translate-y-1"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold tracking-widest text-slate-400">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Buyer & Seller Benefits */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-7 text-slate-900 shadow-xl shadow-black/25">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
              <Zap className="h-3.5 w-3.5" />
              For Used Car Buyers
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              Avoid Overpaying on Listed Vehicles
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              {[
                'Compare asking price against statistically fair market range (80% conformal interval).',
                'See exact impact of high odometer mileage or multiple prior owners.',
                'Compare Petrol vs Diesel and Manual vs Automatic market premiums instantly.',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white p-7 text-slate-900 shadow-xl shadow-black/25">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              <TrendingDown className="h-3.5 w-3.5 text-sky-600" />
              For Car Sellers
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              Time Your Sale & Price Competitively
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              {[
                'Estimate expected value loss if you hold the vehicle for another year (+12,000 km).',
                'Understand segment depreciation retention curves from 0 to 15 years.',
                'Save and revisit multiple car valuation scenarios in SQLite prediction history.',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
