import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Calculator,
  ChevronDown,
  ChevronUp,
  History,
  Loader2,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import {
  compareOwners,
  deleteHistoryItem,
  fetchHistory,
  formatDateTime,
  formatINR,
  formatLakhs,
} from '../services/api';
import { getCarImage } from '../utils/carImages';

const OWNER_CODES = {
  'First Owner': 0,
  'Second Owner': 1,
  'Third Owner': 2,
  'Fourth & Above Owner': 3,
};

function resolveOwnerCode(item) {
  if (item.owner_code !== undefined && item.owner_code !== null) {
    return Number(item.owner_code);
  }
  return OWNER_CODES[item.owner] ?? 0;
}

export function HistoryPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [fuelFilter, setFuelFilter] = useState('All');
  const [expandedId, setExpandedId] = useState(null);
  const [comparisons, setComparisons] = useState({});
  const [comparingId, setComparingId] = useState(null);

  const loadHistory = () => {
    setLoading(true);
    fetchHistory(200)
      .then((res) => setItems(res.items || []))
      .catch((err) => setError(err.message || 'Failed to fetch prediction history'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (ownerFilter !== 'All' && item.owner !== ownerFilter) return false;
      if (fuelFilter !== 'All' && item.fuel !== fuelFilter) return false;
      if (!q) return true;
      return `${item.year} ${item.brand} ${item.model} ${item.fuel} ${item.transmission} ${item.owner}`
        .toLowerCase()
        .includes(q);
    });
  }, [items, query, ownerFilter, fuelFilter]);

  const handleOpenDetails = (item) => {
    if (!item.details?.result) return;
    const payload = {
      id: item.id,
      request: item.details.request,
      ...item.details.result,
    };
    sessionStorage.setItem('latestPrediction', JSON.stringify(payload));
    navigate('/results', { state: { prediction: payload } });
  };

  const handleToggleCompare = async (item) => {
    if (expandedId === item.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(item.id);
    if (comparisons[item.id]) return;

    setComparingId(item.id);
    try {
      const reqPayload = item.details?.request || {
        brand: item.brand,
        model: item.model,
        year: Number(item.year),
        km_driven: Number(item.km_driven),
        fuel: item.fuel,
        transmission: item.transmission,
        owner: item.owner,
        seller_type: item.seller_type,
        mileage_kmpl: item.mileage_kmpl ?? undefined,
        engine_cc: item.engine_cc ?? undefined,
        max_power_bhp: item.max_power_bhp ?? undefined,
        seats: item.seats ?? undefined,
      };
      const res = await compareOwners(reqPayload);
      setComparisons((prev) => ({
        ...prev,
        [item.id]: res.ownership_insights || null,
      }));
    } catch (err) {
      const storedOi = item.details?.result?.ownership_insights;
      if (storedOi) {
        setComparisons((prev) => ({ ...prev, [item.id]: storedOi }));
      } else {
        setError(err.message || 'Failed to compare ownership scenarios');
      }
    } finally {
      setComparingId(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteHistoryItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      setError(err.message || 'Failed to delete record');
    }
  };

  return (
    <div className="bg-[#F5F1E9] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B96743]">
              SQLITE APPRAISAL LEDGER
            </div>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#292923] sm:text-4xl">
              Valuation History
            </h1>
            <p className="mt-1.5 text-sm text-[#77766D]">
              Saved vehicle appraisals with ownership codes (0–3), expected ranges, and instant
              ownership comparison.
            </p>
          </div>

          <Link
            to="/predict"
            className="inline-flex items-center gap-2 rounded-lg bg-[#B96743] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A25635]"
          >
            <Calculator className="h-4 w-4" />
            New Prediction
          </Link>
        </div>

        {/* Search & Filters */}
        <div className="mb-6 grid gap-3 rounded-xl border border-[#E8E1D7] bg-white p-4 shadow-[0_2px_10px_rgba(41,41,35,0.03)] sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#77766D]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by brand, model, year, fuel, or owner..."
              className="w-full rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/45 py-2.5 pl-10 pr-4 text-sm text-[#292923] placeholder-[#77766D] outline-none focus:border-[#B96743] focus:bg-white"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              aria-label="Filter by ownership category"
              className="w-full rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/45 px-3 py-2.5 text-sm text-[#292923] outline-none focus:border-[#B96743] focus:bg-white"
            >
              <option value="All">All Ownerships</option>
              <option value="First Owner">First Owner (Code 0)</option>
              <option value="Second Owner">Second Owner (Code 1)</option>
              <option value="Third Owner">Third Owner (Code 2)</option>
              <option value="Fourth & Above Owner">Fourth &amp; Above (Code 3)</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={fuelFilter}
              onChange={(e) => setFuelFilter(e.target.value)}
              aria-label="Filter by fuel type"
              className="w-full rounded-lg border border-[#E8E1D7] bg-[#F5F1E9]/45 px-3 py-2.5 text-sm text-[#292923] outline-none focus:border-[#B96743] focus:bg-white"
            >
              <option value="All">All Fuel Types</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="CNG">CNG</option>
              <option value="LPG">LPG</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[40vh] items-center justify-center text-[#77766D]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#B96743]" />
            Loading valuation history...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-xl border border-[#E8E1D7] bg-white p-12 text-center shadow-[0_2px_12px_rgba(41,41,35,0.03)]">
            <History className="mx-auto h-10 w-10 text-[#B96743]" />
            <h2 className="mt-3 font-serif text-xl font-semibold text-[#292923]">
              No Matching Valuation Records
            </h2>
            <p className="mt-1 text-sm text-[#77766D]">
              Run a vehicle appraisal in the calculator or clear active filters to view records.
            </p>
            <Link
              to="/predict"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#B96743] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A25635]"
            >
              Calculate a Car Valuation
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#E8E1D7] bg-white shadow-[0_2px_12px_rgba(41,41,35,0.03)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#EEE8DE]/75 text-xs font-semibold uppercase tracking-wider text-[#77766D]">
                  <tr>
                    <th className="px-5 py-3.5">Vehicle</th>
                    <th className="px-4 py-3.5">Usage &amp; Ownership</th>
                    <th className="px-4 py-3.5">Predicted Price</th>
                    <th className="px-4 py-3.5">Expected Price Range</th>
                    <th className="px-4 py-3.5">Ownership Impact</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E1D7]">
                  {filteredItems.map((item) => {
                    const ownerCode = resolveOwnerCode(item);
                    const oi = item.details?.result?.ownership_insights;
                    const dedInr = Number(
                      item.owner_deduction_inr ?? oi?.deduction_from_first_inr ?? 0
                    );
                    const dedPct = Number(
                      item.owner_deduction_pct ?? oi?.deduction_from_first_pct ?? 0
                    );
                    const isExpanded = expandedId === item.id;
                    const cmp = comparisons[item.id];
                    const isLegacy = ownerCode > 0 && dedInr <= 0 && !oi;
                    const thumbSrc = getCarImage(item.brand, item.model);

                    return (
                      <React.Fragment key={item.id}>
                        <tr className="hover:bg-[#F5F1E9]/45">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3.5">
                              <img
                                src={thumbSrc}
                                alt={`${item.brand} ${item.model}`}
                                className="hidden h-14 w-20 shrink-0 rounded-lg border border-[#E8E1D7] object-cover sm:block"
                              />
                              <div>
                                <div className="font-serif text-base font-semibold text-[#292923]">
                                  {item.year} {item.brand} {item.model}
                                </div>
                                <div className="text-xs text-[#77766D]">
                                  {item.fuel} · {item.transmission} · {item.seller_type}
                                </div>
                                {(item.engine_cc || item.mileage_kmpl) && (
                                  <div className="text-[11px] text-[#77766D]">
                                    {item.engine_cc ? `${Math.round(item.engine_cc)} CC` : ''}
                                    {item.engine_cc && item.mileage_kmpl ? ' · ' : ''}
                                    {item.mileage_kmpl ? `${item.mileage_kmpl} kmpl` : ''}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4 text-xs">
                            <div className="font-semibold text-[#292923]">
                              {Number(item.km_driven).toLocaleString('en-IN')} km
                            </div>
                            <div className="mt-1 inline-flex items-center gap-1.5">
                              <span className="rounded bg-[#EEE8DE] px-2 py-0.5 font-medium text-[#292923]">
                                {item.owner}
                              </span>
                              <span className="rounded bg-[#F6EAE4] px-1.5 py-0.5 text-[10px] font-bold text-[#B96743]">
                                Code {ownerCode}
                              </span>
                            </div>
                          </td>

                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="font-serif text-base font-semibold text-[#292923]">
                              {formatINR(item.predicted_price)}
                            </div>
                            <div className="text-xs font-medium text-[#B96743]">
                              {formatLakhs(item.predicted_price)}
                            </div>
                          </td>

                          <td className="px-4 py-4 text-xs text-[#77766D] whitespace-nowrap">
                            {formatINR(item.ci_low)} – {formatINR(item.ci_high)}
                          </td>

                          <td className="px-4 py-4 text-xs whitespace-nowrap">
                            {ownerCode === 0 ? (
                              <span className="inline-flex rounded-md bg-[#EEF5F0] px-2.5 py-1 text-[11px] font-semibold text-[#2E6F52]">
                                Baseline (0%)
                              </span>
                            ) : isLegacy ? (
                              <span className="inline-flex rounded-md bg-[#EEE8DE] px-2.5 py-1 text-[11px] font-medium text-[#77766D]">
                                Legacy record
                              </span>
                            ) : (
                              <span className="inline-flex rounded-md bg-[#FBF5EE] px-2.5 py-1 text-[11px] font-semibold text-[#8A5A2B]">
                                -{formatINR(dedInr)} (-{dedPct}%) vs 1st
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-4 text-xs text-[#77766D] whitespace-nowrap">
                            {formatDateTime(item.created_at)}
                          </td>

                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleCompare(item)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#D9CBB9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#292923] transition-colors hover:border-[#B96743] hover:text-[#B96743]"
                              >
                                <Users className="h-3.5 w-3.5 text-[#B96743]" />
                                Compare Owners
                                {isExpanded ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>
                              {item.details?.result && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenDetails(item)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#F6EAE4] px-2.5 py-1.5 text-xs font-semibold text-[#B96743] hover:bg-[#B96743] hover:text-white transition-colors"
                                >
                                  View Report
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDelete(item.id)}
                                className="rounded-lg p-1.5 text-[#77766D] hover:bg-rose-50 hover:text-rose-700"
                                aria-label="Delete prediction"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-[#F5F1E9]/65">
                            <td colSpan={7} className="px-6 py-4">
                              <div className="rounded-xl border border-[#D9CBB9] bg-white p-4">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <div className="text-xs font-semibold uppercase tracking-wider text-[#B96743]">
                                      Ownership Scenario Comparison — {item.year} {item.brand}{' '}
                                      {item.model} (
                                      {Number(item.km_driven).toLocaleString('en-IN')} km ·{' '}
                                      {item.fuel} · {item.transmission})
                                    </div>
                                    <p className="text-[11px] text-[#77766D]">
                                      Live counterfactual check holding all non-owner attributes
                                      constant.
                                    </p>
                                  </div>
                                  <span className="rounded-md bg-[#EEF5F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#2E6F52]">
                                    Monotonic Order: First &gt; Second &gt; Third &gt; Fourth
                                  </span>
                                </div>

                                {comparingId === item.id ? (
                                  <div className="flex items-center gap-2 py-4 text-xs text-[#77766D]">
                                    <Loader2 className="h-4 w-4 animate-spin text-[#B96743]" />
                                    Computing counterfactual valuations...
                                  </div>
                                ) : cmp?.comparison_table ? (
                                  <div className="overflow-x-auto rounded-lg border border-[#E8E1D7]">
                                    <table className="min-w-full divide-y divide-[#E8E1D7] text-xs">
                                      <thead className="bg-[#EEE8DE]/75 text-[11px] font-semibold uppercase text-[#77766D]">
                                        <tr>
                                          <th className="px-3.5 py-2">Ownership Category</th>
                                          <th className="px-3.5 py-2">Code</th>
                                          <th className="px-3.5 py-2 text-right">
                                            Predicted Price
                                          </th>
                                          <th className="px-3.5 py-2 text-right">
                                            Difference vs 1st Owner
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-[#E8E1D7]">
                                        {cmp.comparison_table.map((row) => (
                                          <tr
                                            key={row.owner}
                                            className={
                                              row.owner === item.owner
                                                ? 'bg-[#F6EAE4]/60 font-semibold text-[#292923]'
                                                : 'text-[#292923]'
                                            }
                                          >
                                            <td className="px-3.5 py-2">
                                              {row.owner}
                                              {row.owner === item.owner && (
                                                <span className="ml-2 rounded bg-[#B96743] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                                  Saved Record
                                                </span>
                                              )}
                                            </td>
                                            <td className="px-3.5 py-2 font-mono text-[11px] text-[#77766D]">
                                              {row.owner_code ?? OWNER_CODES[row.owner] ?? 0}
                                            </td>
                                            <td className="px-3.5 py-2 text-right font-semibold">
                                              {formatINR(row.predicted_price)}
                                            </td>
                                            <td className="px-3.5 py-2 text-right">
                                              {row.difference_from_first_inr === 0 ? (
                                                <span className="text-[#2E6F52]">
                                                  Baseline (₹0 / 0%)
                                                </span>
                                              ) : (
                                                <span className="text-[#8A5A2B]">
                                                  -
                                                  {formatINR(
                                                    Math.abs(row.difference_from_first_inr)
                                                  )}{' '}
                                                  ({row.difference_from_first_pct}%)
                                                </span>
                                              )}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                ) : (
                                  <div className="text-xs text-[#77766D]">
                                    Unable to load ownership comparison for this record.
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
