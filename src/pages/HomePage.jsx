import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CarFront,
  Check,
  Cpu,
  FileCheck2,
  SlidersHorizontal,
} from 'lucide-react';
import { FEATURED_BRAND_VEHICLES, HERO_CAR_IMAGE } from '../utils/carImages';

export function HomePage({ health, modelsData }) {
  const bestModel = modelsData?.models?.[0];
  const datasetRecords = health?.dataset_records;
  const modelsCount = modelsData?.models?.length;

  return (
    <div className="bg-[#F5F1E9]">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pb-20 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy */}
          <div className="space-y-6 lg:col-span-6">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B96743]">
              THE SMARTER WAY TO VALUE YOUR CAR
            </div>

            <h1 className="font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#292923] sm:text-5xl lg:text-[3.4rem]">
              Every Car Has a Story.{' '}
              <span className="block italic text-[#B96743]">
                Discover What Yours Is Worth.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#77766D] sm:text-[17px]">
              Get a smarter, data-driven resale valuation powered by machine learning, vehicle
              specifications and real used-car market data.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/predict"
                className="inline-flex items-center gap-2.5 rounded-lg bg-[#B96743] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#A25635]"
              >
                <span>Get My Car Valuation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/analytics"
                className="inline-flex items-center gap-2 rounded-lg border border-[#D9CBB9] bg-white px-5 py-3.5 text-sm font-semibold text-[#292923] transition-colors hover:bg-[#EEE8DE]"
              >
                <BarChart3 className="h-4 w-4 text-[#B96743]" />
                <span>Explore Market Insights</span>
              </Link>
            </div>
          </div>

          {/* Right Editorial Photography */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-[#E8E1D7] bg-white p-2.5 shadow-[0_8px_28px_rgba(41,41,35,0.06)]">
              <div className="overflow-hidden rounded-lg">
                <img
                  src={HERO_CAR_IMAGE}
                  alt="Modern SUV parked alongside a mountain river valley"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between px-1.5 text-xs text-[#77766D]">
                <span>Market-Calibrated Indian Resale Valuation</span>
                <span className="font-medium text-[#292923]">
                  {bestModel ? `${bestModel.name} · R² ${bestModel.r2.toFixed(3)}` : 'CarDekho v3 Data'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Statistics Strip Below Hero */}
        <div className="mt-14 grid gap-4 rounded-xl border border-[#E8E1D7] bg-white px-6 py-6 shadow-[0_2px_12px_rgba(41,41,35,0.03)] sm:grid-cols-3 sm:divide-x sm:divide-[#E8E1D7]">
          <div className="sm:pr-6">
            <div className="font-serif text-3xl font-semibold text-[#292923]">
              {datasetRecords ? datasetRecords.toLocaleString('en-IN') : '—'}
            </div>
            <div className="mt-1 text-xs font-medium uppercase tracking-wider text-[#77766D]">
              Cleaned Market Listings Analyzed
            </div>
          </div>
          <div className="sm:px-6">
            <div className="font-serif text-3xl font-semibold text-[#B96743]">
              {bestModel ? bestModel.r2.toFixed(4) : '—'}
            </div>
            <div className="mt-1 text-xs font-medium uppercase tracking-wider text-[#77766D]">
              Held-Out Test-Set R² Score
            </div>
          </div>
          <div className="sm:pl-6">
            <div className="font-serif text-3xl font-semibold text-[#292923]">
              {modelsCount || '—'}
            </div>
            <div className="mt-1 text-xs font-medium uppercase tracking-wider text-[#77766D]">
              Regression Models Evaluated
            </div>
          </div>
        </div>
      </section>

      {/* Featured Vehicles Section */}
      <section className="border-y border-[#E8E1D7] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B96743]">
                CURATED MARKET BENCHMARKS
              </div>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#292923] sm:text-4xl">
                Explore the Cars That Drive India
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#77766D]">
              Select any signature nameplate below to pre-populate the valuation calculator with
              dataset-backed specifications.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_BRAND_VEHICLES.map((item) => (
              <Link
                key={item.brandLabel}
                to="/predict"
                state={{ preset: item.preset }}
                className="group overflow-hidden rounded-xl border border-[#E8E1D7] bg-[#F5F1E9]/45 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D9CBB9] hover:bg-white hover:shadow-[0_10px_24px_rgba(41,41,35,0.06)]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#EEE8DE]">
                  <img
                    src={item.image}
                    alt={`${item.brandLabel} — ${item.modelTitle}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#77766D]">
                    <span>{item.brandLabel}</span>
                    <span>{item.segment}</span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#292923]">
                    {item.modelTitle}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#77766D]">{item.note}</p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B96743] group-hover:gap-2 transition-all">
                    <span>Value this model</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B96743]">
              TRANSPARENT METHODOLOGY
            </div>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#292923] sm:text-4xl">
              From Vehicle Details to a Smarter Valuation
            </h2>
          </div>
          <Link
            to="/models"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B96743] hover:text-[#A25635]"
          >
            <span>Inspect Model Validation</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: SlidersHorizontal,
              title: 'Tell Us About Your Car',
              desc: "Enter the vehicle's brand, model, year, kilometres driven and ownership history.",
            },
            {
              step: '02',
              icon: Cpu,
              title: 'Our ML Model Analyses It',
              desc: "The machine learning system evaluates the vehicle's specifications, usage and market patterns.",
            },
            {
              step: '03',
              icon: FileCheck2,
              title: 'Discover Its Estimated Value',
              desc: 'Receive a predicted resale price, expected price range and explanation of important valuation factors.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.step}
                className="rounded-xl border border-[#E8E1D7] bg-white p-7 shadow-[0_2px_12px_rgba(41,41,35,0.03)]"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E8E1D7] bg-[#F5F1E9] text-[#B96743]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-serif text-2xl font-medium text-[#D9CBB9]">
                    {card.step}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#292923]">{card.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#77766D]">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Buyer & Seller Editorial Guide */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#E8E1D7] bg-white p-7">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#B96743]">
              Buyer Appraisal Guide
            </div>
            <h3 className="mt-2 font-serif text-2xl font-semibold text-[#292923]">
              Negotiate with Market Evidence
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#77766D]">
              {[
                'Compare any seller asking price against our statistically validated 80% price range.',
                'Measure the real rupee impact of prior owner transfers (First through Fourth Owner).',
                'Check Petrol vs Diesel and Manual vs Automatic market differentials before shortlisting.',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B96743]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#E8E1D7] bg-white p-7">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#77766D]">
              Seller Advisory
            </div>
            <h3 className="mt-2 font-serif text-2xl font-semibold text-[#292923]">
              Time Your Sale &amp; Set a Fair Listing
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#77766D]">
              {[
                'Preview expected 1-year value retention if you keep the vehicle another 12 months.',
                'Review age-matched CarDekho comparables rather than misleading all-year medians.',
                'Save valuation scenarios to History and compare ownership tiers side-by-side.',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CarFront className="mt-0.5 h-4 w-4 shrink-0 text-[#B96743]" />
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
