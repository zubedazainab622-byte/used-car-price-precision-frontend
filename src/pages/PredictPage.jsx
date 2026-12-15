import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Info,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { fetchCatalog, predictPrice } from '../services/api';
import { getCarImage } from '../utils/carImages';

const PRESETS = [
  {
    label: '2017 Maruti Swift (Diesel)',
    brand: 'Maruti',
    model: 'Swift',
    year: 2017,
    km_driven: 48000,
    fuel: 'Diesel',
    transmission: 'Manual',
    owner: 'First Owner',
    seller_type: 'Individual',
  },
  {
    label: '2018 Hyundai Creta (Auto)',
    brand: 'Hyundai',
    model: 'Creta',
    year: 2018,
    km_driven: 35000,
    fuel: 'Diesel',
    transmission: 'Automatic',
    owner: 'First Owner',
    seller_type: 'Dealer',
  },
  {
    label: '2016 Honda City (Petrol)',
    brand: 'Honda',
    model: 'City',
    year: 2016,
    km_driven: 55000,
    fuel: 'Petrol',
    transmission: 'Manual',
    owner: 'Second Owner',
    seller_type: 'Individual',
  },
  {
    label: '2017 Tata Indigo (Petrol)',
    brand: 'Tata',
    model: 'Indigo',
    year: 2017,
    km_driven: 50000,
    fuel: 'Petrol',
    transmission: 'Manual',
    owner: 'First Owner',
    seller_type: 'Individual',
  },
  {
    label: '2018 BMW 3 Series (Luxury)',
    brand: 'BMW',
    model: '3 Series',
    year: 2018,
    km_driven: 29000,
    fuel: 'Diesel',
    transmission: 'Automatic',
    owner: 'First Owner',
    seller_type: 'Trustmark Dealer',
  },
];

const inputClass =
  'w-full rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/45 px-4 py-2.5 text-sm font-medium text-[#292923] outline-none transition-colors focus:border-[#B96743] focus:bg-white';

const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#77766D]';

export function PredictPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const incomingPreset = location.state?.preset;

  const [catalog, setCatalog] = useState({});
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState(() => ({
    brand: incomingPreset?.brand || 'Maruti',
    model: incomingPreset?.model || 'Swift',
    year: incomingPreset?.year || 2017,
    km_driven: incomingPreset?.km_driven || 48000,
    fuel: incomingPreset?.fuel || 'Diesel',
    transmission: incomingPreset?.transmission || 'Manual',
    owner: incomingPreset?.owner || 'First Owner',
    seller_type: incomingPreset?.seller_type || 'Individual',
    mileage_kmpl: '',
    engine_cc: '',
    max_power_bhp: '',
    seats: '',
  }));

  useEffect(() => {
    let active = true;
    fetchCatalog()
      .then((data) => {
        if (!active) return;
        const cat = data.catalog || {};
        setCatalog(cat);
        const initBrand = incomingPreset?.brand || 'Maruti';
        const initModel = incomingPreset?.model || 'Swift';
        const initFuel = incomingPreset?.fuel || 'Diesel';
        const specs = cat[initBrand]?.models?.[initModel]?.typical_specs?.[initFuel];
        if (specs) {
          setForm((prev) => ({
            ...prev,
            mileage_kmpl: specs.mileage_kmpl,
            engine_cc: specs.engine_cc,
            max_power_bhp: specs.max_power_bhp,
            seats: specs.seats,
          }));
        }
      })
      .catch((err) => {
        if (active) setError(`Failed to load vehicle catalog: ${err.message}`);
      })
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });
    return () => {
      active = false;
    };
  }, [incomingPreset]);

  const brands = useMemo(() => Object.keys(catalog).sort(), [catalog]);

  const modelsForBrand = useMemo(() => {
    const b = catalog[form.brand];
    return b ? Object.keys(b.models).sort() : [];
  }, [catalog, form.brand]);

  const modelMeta = catalog[form.brand]?.models?.[form.model];
  const validFuels = modelMeta?.fuels?.length ? modelMeta.fuels : ['Petrol', 'Diesel', 'CNG', 'LPG'];
  const currentYear = new Date().getFullYear();
  const validMinYear = modelMeta?.valid_min_year || 1994;
  const validMaxYear = modelMeta?.valid_max_year || currentYear;
  const datasetMaxYear = modelMeta?.max_year || 2020;

  const previewImage = getCarImage(form.brand, form.model);

  const syncSpecsForSelection = (brand, model, fuel, currentCatalog = catalog) => {
    const m = currentCatalog[brand]?.models?.[model];
    if (!m) return {};
    const resolvedFuel = m.fuels?.includes(fuel) ? fuel : m.fuels?.[0] || fuel;
    const specs = m.typical_specs?.[resolvedFuel];
    const minY = m.valid_min_year || 1994;
    const maxY = m.valid_max_year || currentYear;
    const currentY = Number(form.year);
    const clampedYear =
      !Number.isNaN(currentY) && currentY >= minY && currentY <= maxY
        ? currentY
        : Math.min(maxY, Math.max(minY, m.max_year || minY));
    return {
      year: clampedYear,
      fuel: resolvedFuel,
      transmission: m.transmissions?.includes(form.transmission)
        ? form.transmission
        : m.transmissions?.[0] || 'Manual',
      mileage_kmpl: specs?.mileage_kmpl ?? '',
      engine_cc: specs?.engine_cc ?? '',
      max_power_bhp: specs?.max_power_bhp ?? '',
      seats: specs?.seats ?? '',
    };
  };

  const handleBrandChange = (newBrand) => {
    const newModels = Object.keys(catalog[newBrand]?.models || {}).sort();
    const firstModel = newModels[0] || '';
    const synced = syncSpecsForSelection(newBrand, firstModel, form.fuel);
    setForm((prev) => ({
      ...prev,
      brand: newBrand,
      model: firstModel,
      ...synced,
    }));
  };

  const handleModelChange = (newModel) => {
    const synced = syncSpecsForSelection(form.brand, newModel, form.fuel);
    setForm((prev) => ({
      ...prev,
      model: newModel,
      ...synced,
    }));
  };

  const handleFuelChange = (newFuel) => {
    const synced = syncSpecsForSelection(form.brand, form.model, newFuel);
    setForm((prev) => ({
      ...prev,
      ...synced,
      fuel: newFuel,
    }));
  };

  const applyPreset = (preset) => {
    const specs = catalog[preset.brand]?.models?.[preset.model]?.typical_specs?.[preset.fuel];
    setForm({
      ...preset,
      mileage_kmpl: specs?.mileage_kmpl ?? '',
      engine_cc: specs?.engine_cc ?? '',
      max_power_bhp: specs?.max_power_bhp ?? '',
      seats: specs?.seats ?? '',
    });
    setError('');
  };

  const validateForm = () => {
    if (!form.brand || !form.model) return 'Please select a valid Car Brand and Car Model.';
    const yr = Number(form.year);
    if (!Number.isInteger(yr) || yr < validMinYear || yr > validMaxYear) {
      return `Invalid manufacturing year for ${form.brand} ${form.model}. Available years: ${validMinYear}–${validMaxYear}.`;
    }
    const km = Number(form.km_driven);
    if (Number.isNaN(km) || km < 100 || km > 600000) {
      return 'Kilometres Driven must be between 100 and 600,000 km.';
    }
    if (form.mileage_kmpl !== '' && (Number(form.mileage_kmpl) <= 2 || Number(form.mileage_kmpl) > 50)) {
      return 'Mileage must be between 2 and 50 kmpl.';
    }
    if (form.engine_cc !== '' && (Number(form.engine_cc) < 500 || Number(form.engine_cc) > 6500)) {
      return 'Engine capacity must be between 500 and 6,500 CC.';
    }
    if (form.max_power_bhp !== '' && (Number(form.max_power_bhp) < 25 || Number(form.max_power_bhp) > 800)) {
      return 'Maximum power must be between 25 and 800 bhp.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validateForm();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const payload = {
        brand: form.brand,
        model: form.model,
        year: Number(form.year),
        km_driven: Number(form.km_driven),
        fuel: form.fuel,
        transmission: form.transmission,
        owner: form.owner,
        seller_type: form.seller_type,
        mileage_kmpl: form.mileage_kmpl !== '' ? Number(form.mileage_kmpl) : null,
        engine_cc: form.engine_cc !== '' ? Number(form.engine_cc) : null,
        max_power_bhp: form.max_power_bhp !== '' ? Number(form.max_power_bhp) : null,
        seats: form.seats !== '' ? Number(form.seats) : null,
      };
      const result = await predictPrice(payload);
      sessionStorage.setItem('latestPrediction', JSON.stringify(result));
      navigate('/results', { state: { prediction: result } });
    } catch (err) {
      setError(err.message || 'Prediction request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F1E9] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Heading */}
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B96743]">
              VEHICLE APPRAISAL WORKSHEET
            </div>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#292923] sm:text-4xl">
              Let&apos;s Find Your Car&apos;s Market Value.
            </h1>
            <p className="mt-2 text-sm text-[#77766D] sm:text-base">
              Tell us a little about your vehicle to receive an intelligent resale estimate.
            </p>
          </div>
        </div>

        {/* Quick Sample Presets */}
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#77766D]">
            <Sparkles className="h-3.5 w-3.5 text-[#B96743]" />
            Quick Benchmark Vehicles
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="rounded-lg border border-[#D9CBB9] bg-white px-3 py-1.5 text-xs font-medium text-[#292923] transition-colors hover:border-[#B96743] hover:text-[#B96743]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main White Form Container */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#E8E1D7] bg-white p-6 shadow-[0_4px_20px_rgba(41,41,35,0.04)] sm:p-9"
        >
          {error && (
            <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Selected Model Editorial Preview */}
          <div className="mb-8 grid items-center gap-5 rounded-xl border border-[#E8E1D7] bg-[#F5F1E9]/60 p-4 sm:grid-cols-12">
            <div className="overflow-hidden rounded-lg bg-[#EEE8DE] sm:col-span-5">
              <img
                src={previewImage}
                alt={`${form.brand} ${form.model}`}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <div className="sm:col-span-7">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B96743]">
                Selected Vehicle Profile
              </div>
              <div className="mt-1 font-serif text-2xl font-semibold text-[#292923]">
                {form.year} {form.brand} {form.model}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#77766D]">
                {Number(form.km_driven || 0).toLocaleString('en-IN')} km · {form.fuel} ·{' '}
                {form.transmission} · {form.owner} · {form.seller_type}
              </p>
              {modelMeta && (
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[#77766D]">
                  <span className="rounded-md border border-[#E8E1D7] bg-white px-2.5 py-1">
                    {modelMeta.count} dataset records ({modelMeta.min_year}–{modelMeta.max_year})
                  </span>
                  <span className="rounded-md border border-[#E8E1D7] bg-white px-2.5 py-1">
                    {form.engine_cc || '—'} CC · {form.max_power_bhp || '—'} bhp
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* SECTION A - VEHICLE DETAILS */}
          <div className="border-b border-[#E8E1D7] pb-8">
            <div className="mb-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B96743]">
                Section A
              </span>
              <h2 className="font-serif text-xl font-semibold text-[#292923]">Vehicle Details</h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Car Brand</label>
                <select
                  value={form.brand}
                  onChange={(e) => handleBrandChange(e.target.value)}
                  disabled={loadingCatalog}
                  className={inputClass}
                >
                  {brands.length === 0 ? (
                    <option value={form.brand}>{form.brand}</option>
                  ) : (
                    brands.map((b) => (
                      <option key={b} value={b}>
                        {b} ({catalog[b]?.count})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className={labelClass}>Car Model</label>
                <select
                  value={form.model}
                  onChange={(e) => handleModelChange(e.target.value)}
                  disabled={loadingCatalog}
                  className={inputClass}
                >
                  {modelsForBrand.length === 0 ? (
                    <option value={form.model}>{form.model}</option>
                  ) : (
                    modelsForBrand.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#77766D]">
                  <span>Manufacturing Year</span>
                  <span className="font-normal normal-case text-[#77766D]">
                    Valid availability: {validMinYear} – {validMaxYear}
                  </span>
                </label>
                <input
                  type="number"
                  min={validMinYear}
                  max={validMaxYear}
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className={inputClass}
                  required
                />
                {Number(form.year) > datasetMaxYear && (
                  <p className="mt-1.5 text-[11px] text-[#8A5A2B]">
                    Note: {form.year} is newer than historical {form.brand} {form.model} listings (
                    {modelMeta?.min_year}–{datasetMaxYear}); valuation applies 2026 vehicle age to
                    trained CarDekho depreciation curves.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* SECTION B - USAGE DETAILS */}
          <div className="border-b border-[#E8E1D7] py-8">
            <div className="mb-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B96743]">
                Section B
              </span>
              <h2 className="font-serif text-xl font-semibold text-[#292923]">Usage Details</h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Kilometres Driven</label>
                <input
                  type="number"
                  min={100}
                  max={600000}
                  step={500}
                  value={form.km_driven}
                  onChange={(e) => setForm({ ...form, km_driven: e.target.value })}
                  placeholder="e.g. 48000"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Number of Previous Owners</label>
                <select
                  value={form.owner}
                  onChange={(e) => setForm({ ...form, owner: e.target.value })}
                  className={inputClass}
                >
                  <option value="First Owner">First Owner (Code 0)</option>
                  <option value="Second Owner">Second Owner (Code 1)</option>
                  <option value="Third Owner">Third Owner (Code 2)</option>
                  <option value="Fourth & Above Owner">Fourth &amp; Above Owner (Code 3)</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Fuel Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {['Petrol', 'Diesel', 'CNG', 'LPG'].map((fuelOpt) => {
                    const supported = validFuels.includes(fuelOpt);
                    const active = form.fuel === fuelOpt;
                    return (
                      <button
                        key={fuelOpt}
                        type="button"
                        disabled={!supported}
                        onClick={() => handleFuelChange(fuelOpt)}
                        className={`rounded-lg border px-2.5 py-2.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#B96743] bg-[#B96743] text-white'
                            : supported
                            ? 'border-[#E8E1D7] bg-[#F5F1E9]/40 text-[#292923] hover:border-[#B96743]'
                            : 'cursor-not-allowed border-[#E8E1D7] bg-[#EEE8DE]/50 text-[#77766D] opacity-45'
                        }`}
                      >
                        {fuelOpt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className={labelClass}>Transmission</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Manual', 'Automatic'].map((transOpt) => {
                    const active = form.transmission === transOpt;
                    return (
                      <button
                        key={transOpt}
                        type="button"
                        onClick={() => setForm({ ...form, transmission: transOpt })}
                        className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                          active
                            ? 'border-[#B96743] bg-[#B96743] text-white'
                            : 'border-[#E8E1D7] bg-[#F5F1E9]/40 text-[#292923] hover:border-[#B96743]'
                        }`}
                      >
                        {transOpt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION C - TECHNICAL SPECIFICATIONS */}
          <div className="border-b border-[#E8E1D7] py-8">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B96743]">
                  Section C
                </span>
                <h2 className="font-serif text-xl font-semibold text-[#292923]">
                  Technical Specifications
                </h2>
              </div>
              <span className="text-xs text-[#77766D]">
                Pre-populated from CarDekho catalog medians
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Engine Capacity (CC)</label>
                <input
                  type="number"
                  step="1"
                  value={form.engine_cc}
                  onChange={(e) => setForm({ ...form, engine_cc: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Maximum Power (bhp)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.max_power_bhp}
                  onChange={(e) => setForm({ ...form, max_power_bhp: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Mileage (kmpl)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.mileage_kmpl}
                  onChange={(e) => setForm({ ...form, mileage_kmpl: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Seating Capacity</label>
                <input
                  type="number"
                  min={2}
                  max={14}
                  value={form.seats}
                  onChange={(e) => setForm({ ...form, seats: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* SECTION D - SELLER DETAILS */}
          <div className="py-8">
            <div className="mb-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B96743]">
                Section D
              </span>
              <h2 className="font-serif text-xl font-semibold text-[#292923]">Seller Details</h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {['Individual', 'Dealer', 'Trustmark Dealer'].map((sellerOpt) => {
                const active = form.seller_type === sellerOpt;
                return (
                  <button
                    key={sellerOpt}
                    type="button"
                    onClick={() => setForm({ ...form, seller_type: sellerOpt })}
                    className={`rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#B96743] bg-[#F6EAE4] font-semibold text-[#292923]'
                        : 'border-[#E8E1D7] bg-[#F5F1E9]/40 text-[#77766D] hover:border-[#D9CBB9] hover:text-[#292923]'
                    }`}
                  >
                    {sellerOpt}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/60 px-3.5 py-2.5 text-xs text-[#77766D]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B96743]" />
              <span>
                Valuations are generated directly from vehicle specifications, age in 2026,
                odometer usage, and ownership history without requiring original showroom MSRP.
              </span>
            </div>
          </div>

          {/* Submit Footer */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-[#E8E1D7] pt-6 sm:flex-row">
            <div className="text-xs text-[#77766D]">
              Ready to appraise:{' '}
              <strong className="text-[#292923]">
                {form.year} {form.brand} {form.model}
              </strong>
            </div>

            <button
              type="submit"
              disabled={submitting || loadingCatalog}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B96743] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#A25635] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Calculating Valuation...</span>
                </>
              ) : (
                <>
                  <span>Calculate My Car&apos;s Value</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
