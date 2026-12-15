import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calculator,
  Car,
  ChevronDown,
  ChevronUp,
  Gauge,
  Info,
  Loader2,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { fetchCatalog, predictPrice } from '../services/api';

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
    label: '2018 Hyundai Creta (Automatic)',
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
    km_driven: 62000,
    fuel: 'Petrol',
    transmission: 'Manual',
    owner: 'Second Owner',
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

export function PredictPage() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState({});
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showSpecs, setShowSpecs] = useState(false);

  const [form, setForm] = useState({
    brand: 'Maruti',
    model: 'Swift',
    year: 2017,
    km_driven: 48000,
    fuel: 'Diesel',
    transmission: 'Manual',
    owner: 'First Owner',
    seller_type: 'Individual',
    mileage_kmpl: '',
    engine_cc: '',
    max_power_bhp: '',
    seats: '',
  });

  useEffect(() => {
    let active = true;
    fetchCatalog()
      .then((data) => {
        if (!active) return;
        const cat = data.catalog || {};
        setCatalog(cat);
        if (cat.Maruti?.models?.Swift) {
          const specs = cat.Maruti.models.Swift.typical_specs?.Diesel;
          if (specs) {
            setForm((prev) => ({
              ...prev,
              mileage_kmpl: specs.mileage_kmpl,
              engine_cc: specs.engine_cc,
              max_power_bhp: specs.max_power_bhp,
              seats: specs.seats,
            }));
          }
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
  }, []);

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
      return 'Kilometers Driven must be between 100 and 600,000 km.';
    }
    if (form.mileage_kmpl !== '' && (Number(form.mileage_kmpl) <= 2 || Number(form.mileage_kmpl) > 50)) {
      return 'Mileage must be between 2 and 50 kmpl.';
    }
    if (form.engine_cc !== '' && (Number(form.engine_cc) < 500 || Number(form.engine_cc) > 6500)) {
      return 'Engine displacement must be between 500 and 6,500 CC.';
    }
    if (form.max_power_bhp !== '' && (Number(form.max_power_bhp) < 25 || Number(form.max_power_bhp) > 800)) {
      return 'Max power must be between 25 and 800 bhp.';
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
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
          <Calculator className="h-3.5 w-3.5" />
          Live ML Valuation Engine
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
          Predict Your Car&apos;s Resale Price
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Enter vehicle details below. Predictions are generated live by the trained ML model and
          saved automatically to SQLite history.
        </p>
      </div>

      {/* Quick Test Presets */}
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-sky-400" />
          Quick Sample Vehicles
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-500/50 hover:bg-sky-500/10 hover:text-sky-300"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main White Form Surface */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white p-6 text-slate-900 shadow-2xl shadow-black/35 sm:p-8"
      >
        {error && (
          <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Car Brand */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Car Brand
            </label>
            <div className="relative">
              <select
                value={form.brand}
                onChange={(e) => handleBrandChange(e.target.value)}
                disabled={loadingCatalog}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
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
          </div>

          {/* Car Model */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Car Model
            </label>
            <select
              value={form.model}
              onChange={(e) => handleModelChange(e.target.value)}
              disabled={loadingCatalog}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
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

          {/* Manufacturing Year */}
          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-600">
              <span>Manufacturing Year</span>
              <span className="font-normal normal-case text-slate-400">
                Valid: {validMinYear} – {validMaxYear}
              </span>
            </label>
            <input
              type="number"
              min={validMinYear}
              max={validMaxYear}
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
              required
            />
            {Number(form.year) > datasetMaxYear && (
              <p className="mt-1 text-[11px] text-amber-700">
                Note: Training data covers up to {datasetMaxYear}; predictions for {form.year} extrapolate beyond observed listings.
              </p>
            )}
            {modelMeta && modelMeta.count < 10 && (
              <p className="mt-1 text-[11px] text-amber-700">
                Limited dataset coverage: only {modelMeta.count} cleaned listing(s) exist for {form.brand} {form.model}.
              </p>
            )}
          </div>

          {/* Kilometers Driven */}
          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-600">
              <span>Kilometers Driven</span>
              <span className="font-normal normal-case text-slate-400">100 – 600,000 km</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min={100}
                max={600000}
                step={1}
                value={form.km_driven}
                onChange={(e) => setForm({ ...form, km_driven: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 pr-12 text-sm font-medium text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
                required
              />
              <span className="pointer-events-none absolute right-4 top-3.5 text-xs font-semibold text-slate-400">
                km
              </span>
            </div>
          </div>

          {/* Fuel Type */}
          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-600">
              <span>Fuel Type</span>
              <span className="font-normal normal-case text-slate-400">
                Available: {validFuels.join(', ')}
              </span>
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {['Petrol', 'Diesel', 'CNG', 'LPG'].map((fuelOpt) => {
                const active = form.fuel === fuelOpt;
                const supported = validFuels.includes(fuelOpt);
                return (
                  <button
                    key={fuelOpt}
                    type="button"
                    disabled={!supported}
                    onClick={() => handleFuelChange(fuelOpt)}
                    title={
                      supported
                        ? `Select ${fuelOpt}`
                        : `${fuelOpt} is not available for ${form.brand} ${form.model}`
                    }
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      active
                        ? 'border-sky-500 bg-sky-600 text-white shadow-sm'
                        : supported
                        ? 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-400'
                        : 'cursor-not-allowed border-slate-200 bg-slate-100/70 text-slate-400 opacity-45'
                    }`}
                  >
                    {fuelOpt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transmission */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Transmission
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['Manual', 'Automatic'].map((transOpt) => {
                const active = form.transmission === transOpt;
                return (
                  <button
                    key={transOpt}
                    type="button"
                    onClick={() => setForm({ ...form, transmission: transOpt })}
                    className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'border-sky-500 bg-sky-600 text-white shadow-sm'
                        : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-400'
                    }`}
                  >
                    {transOpt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Previous Owners */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Number of Previous Owners
            </label>
            <select
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
            >
              <option value="First Owner">First Owner (Code 0)</option>
              <option value="Second Owner">Second Owner (Code 1)</option>
              <option value="Third Owner">Third Owner (Code 2)</option>
              <option value="Fourth & Above Owner">Fourth &amp; Above Owner (Code 3)</option>
            </select>
          </div>

          {/* Seller Type */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Seller Type
            </label>
            <select
              value={form.seller_type}
              onChange={(e) => setForm({ ...form, seller_type: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
            >
              <option value="Individual">Individual</option>
              <option value="Dealer">Dealer</option>
              <option value="Trustmark Dealer">Trustmark Dealer</option>
            </select>
          </div>
        </div>

        {/* Auto-populated Technical Specs Toggle */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <button
            type="button"
            onClick={() => setShowSpecs((prev) => !prev)}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2.5">
              <Settings2 className="h-4 w-4 text-sky-600" />
              <div>
                <div className="text-sm font-semibold text-slate-800">
                  Technical Specifications (Auto-Populated from Model)
                </div>
                <div className="text-xs text-slate-500">
                  Engine {form.engine_cc || '—'} CC · {form.max_power_bhp || '—'} bhp ·{' '}
                  {form.mileage_kmpl || '—'} kmpl · {form.seats || '—'} seats
                </div>
              </div>
            </div>
            {showSpecs ? (
              <ChevronUp className="h-4 w-4 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500" />
            )}
          </button>

          {showSpecs && (
            <div className="mt-4 grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Engine (CC)
                </label>
                <input
                  type="number"
                  step="1"
                  value={form.engine_cc}
                  onChange={(e) => setForm({ ...form, engine_cc: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Max Power (bhp)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={form.max_power_bhp}
                  onChange={(e) => setForm({ ...form, max_power_bhp: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Mileage (kmpl)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={form.mileage_kmpl}
                  onChange={(e) => setForm({ ...form, mileage_kmpl: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Seats</label>
                <input
                  type="number"
                  min={2}
                  max={14}
                  value={form.seats}
                  onChange={(e) => setForm({ ...form, seats: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Dataset Note */}
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-sky-50/70 px-3.5 py-2.5 text-xs text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
          <span>
            Note: The CarDekho v3 dataset predicts directly from vehicle identity, age, usage, and
            engine/powertrain specifications without requiring manual entry of original showroom MSRP.
          </span>
        </div>

        {/* Submit Button */}
        <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Car className="h-4 w-4 text-sky-600" />
            <span>
              Selected:{' '}
              <strong className="text-slate-800">
                {form.year} {form.brand} {form.model}
              </strong>{' '}
              ({form.fuel}, {form.transmission})
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || loadingCatalog}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition-all hover:from-sky-400 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Running ML Model...
              </>
            ) : (
              <>
                <Gauge className="h-4 w-4" />
                Predict Price
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
