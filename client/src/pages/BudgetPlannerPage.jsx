import { useState, useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Wallet, Info, RotateCcw } from 'lucide-react';
import { BUDGET_PRESETS, formatINR } from '../lib/constants';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import PageTransition from '../components/layout/PageTransition';

const CHART_COLORS = ['#0E4D3B', '#C65A3A', '#D4AF37', '#2A6352', '#7D6A54'];

export default function BudgetPlannerPage() {
  const [preset, setPreset] = useState('moderate');
  const [days, setDays] = useState(2);
  const [travellers, setTravellers] = useState(2);
  const [rooms, setRooms] = useState(1);

  const initial = BUDGET_PRESETS.moderate;
  const [costs, setCosts] = useState({
    transportation: initial.transportPerDay * 2,
    food: initial.foodPerPersonDay * 2 * 2,
    accommodation: initial.stayPerRoomNight * 1,
    activities: initial.activitiesPerPersonDay * 2 * 2,
    other: initial.otherPerPersonDay * 2 * 2,
  });

  const applyPreset = (key, nextDays = days, nextTravellers = travellers, nextRooms = rooms) => {
    const p = BUDGET_PRESETS[key];
    const nights = Math.max(0, nextDays - 1);
    setPreset(key);
    setCosts({
      transportation: Math.round(p.transportPerDay * nextDays * (nextTravellers > 4 ? 1.8 : 1.2)),
      food: Math.round(p.foodPerPersonDay * nextDays * nextTravellers),
      accommodation: Math.round(p.stayPerRoomNight * nights * nextRooms),
      activities: Math.round(p.activitiesPerPersonDay * nextDays * nextTravellers),
      other: Math.round(p.otherPerPersonDay * nextDays * nextTravellers),
    });
  };

  const handleMetaChange = (nextDays, nextTravellers) => {
    const autoRooms = Math.max(1, Math.ceil(nextTravellers / 2));
    setDays(nextDays);
    setTravellers(nextTravellers);
    setRooms(autoRooms);
    applyPreset(preset, nextDays, nextTravellers, autoRooms);
  };

  const totals = useMemo(() => {
    const groupTotal = Object.values(costs).reduce((sum, v) => sum + (Number(v) || 0), 0);
    const perPerson = groupTotal / Math.max(1, travellers);
    const perDay = groupTotal / Math.max(1, days);
    return { groupTotal, perPerson, perDay };
  }, [costs, travellers, days]);

  const chartData = [
    { name: 'Transportation', value: Number(costs.transportation) || 0 },
    { name: 'Food', value: Number(costs.food) || 0 },
    { name: 'Accommodation', value: Number(costs.accommodation) || 0 },
    { name: 'Activities', value: Number(costs.activities) || 0 },
    { name: 'Other', value: Number(costs.other) || 0 },
  ];

  const categories = [
    { key: 'transportation', label: 'Transportation', hint: 'Fuel, cab, auto, local buses, or ferry approach' },
    { key: 'food', label: 'Food & Refreshments', hint: 'Regional meals, snacks, tea, and drinking water' },
    { key: 'accommodation', label: 'Accommodation', hint: `${Math.max(0, days - 1)} night(s) × ${rooms} room(s)` },
    { key: 'activities', label: 'Activities & Entry Fees', hint: 'Indicative ferry, museum & heritage counter charges' },
    { key: 'other', label: 'Other / Buffer Expenses', hint: 'Parking, local crafts, emergency buffer' },
  ];

  return (
    <PageTransition>
      <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-7">
          <Badge variant="gold" className="mb-3">
            <Wallet className="h-3.5 w-3.5" /> Smart Budget Planner
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl text-charcoal leading-tight">
            Transparent Trip Cost Estimator
          </h1>
          <p className="text-charcoal-muted mt-3 leading-relaxed">
            Every number below is editable and clearly marked as an indicative planning estimate for Kanyakumari
            district. Confirm live hotel, cab, ferry, and monument rates directly before travelling.
          </p>
        </div>

        {/* Presets & Trip Meta */}
        <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card mb-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Object.entries(BUDGET_PRESETS).map(([key, p]) => (
              <button
                key={key}
                onClick={() => applyPreset(key)}
                className={`text-left rounded-2xl p-4 border transition-all ${
                  preset === key
                    ? 'bg-forest text-ivory border-forest shadow-card'
                    : 'bg-ivory border-charcoal/10 text-charcoal hover:border-forest/40'
                }`}
              >
                <p className="font-display text-lg">{p.label}</p>
                <p className={`text-xs mt-1 ${preset === key ? 'text-ivory/80' : 'text-charcoal-muted'}`}>
                  {p.description}
                </p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-charcoal/8">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                Duration (Days)
              </label>
              <input
                type="number"
                min={1}
                max={14}
                value={days}
                onChange={(e) => handleMetaChange(Math.max(1, Number(e.target.value) || 1), travellers)}
                className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                Number of Travellers
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={travellers}
                onChange={(e) => handleMetaChange(days, Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                Rooms (Twin-Sharing Assumed)
              </label>
              <input
                type="number"
                min={0}
                max={15}
                value={rooms}
                onChange={(e) => {
                  const r = Math.max(0, Number(e.target.value) || 0);
                  setRooms(r);
                  applyPreset(preset, days, travellers, r);
                }}
                className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Editable Inputs */}
          <div className="lg:col-span-5 rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-charcoal">Editable Estimates (₹)</h2>
              <button
                onClick={() => applyPreset(preset)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:text-terracotta"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Preset
              </button>
            </div>
            {categories.map((cat) => (
              <div key={cat.key} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-charcoal">{cat.label}</label>
                  <span className="text-xs font-semibold text-forest">{formatINR(costs[cat.key])}</span>
                </div>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={costs[cat.key]}
                  onChange={(e) => setCosts({ ...costs, [cat.key]: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
                <p className="text-[11px] text-charcoal-muted">{cat.hint}</p>
              </div>
            ))}
          </div>

          {/* Totals & Recharts */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-editorial bg-forest text-ivory p-6 shadow-card">
                <p className="text-[11px] uppercase tracking-[0.16em] text-ivory/75">Group Estimate</p>
                <p className="font-display text-3xl text-gold-soft mt-1">{formatINR(totals.groupTotal)}</p>
                <p className="text-xs text-ivory/70 mt-1">{travellers} traveller(s) · {days} day(s)</p>
              </div>
              <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card">
                <p className="text-[11px] uppercase tracking-[0.16em] text-charcoal-muted">Per Person</p>
                <p className="font-display text-3xl text-terracotta mt-1">{formatINR(totals.perPerson)}</p>
                <p className="text-xs text-charcoal-muted mt-1">Shared equally</p>
              </div>
              <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card">
                <p className="text-[11px] uppercase tracking-[0.16em] text-charcoal-muted">Average / Day</p>
                <p className="font-display text-3xl text-charcoal mt-1">{formatINR(totals.perDay)}</p>
                <p className="text-xs text-charcoal-muted mt-1">Group daily pace</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-5 shadow-card">
                <h3 className="font-display text-xl text-charcoal mb-3">Cost Share Breakdown</h3>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={3}>
                        {chartData.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => formatINR(val)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-5 shadow-card">
                <h3 className="font-display text-xl text-charcoal mb-3">Category Comparison (₹)</h3>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2D9C5" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-18} textAnchor="end" />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(val) => formatINR(val)} />
                      <Bar dataKey="value" fill="#0E4D3B" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex items-start gap-3 text-xs text-amber-950 leading-relaxed">
              <Info className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" />
              <div>
                <strong>Estimate Assumptions:</strong> Presets use illustrative INR benchmarks for southern Tamil Nadu
                domestic travel (twin-sharing rooms, non-peak season). Actual costs vary by season, fuel rates, ferry
                tariffs, and personal choices.
              </div>
            </div>

            <Button to="/planner" variant="terracotta" size="lg">
              Build Matching Day-Wise Itinerary
            </Button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
