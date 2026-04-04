import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BrainCircuit,
  ChevronDown,
  Loader2,
  Sparkles,
  AlertCircle,
  FlaskConical,
  History,
} from 'lucide-react';
import RiskScanMiniMap from './RiskScanMiniMap';
import { buildDemoRiskResult, normalizeRiskResult } from '../../lib/riskScanClaude';
import { fetchApi } from '../../lib/api';

const MAX_HISTORY = 10;

const POPULATION_OPTIONS = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
  { id: 'extreme', label: 'Extreme' },
];

function gaugeColor(score) {
  if (score < 25) return { stroke: '#22c55e', label: 'Low', bg: 'bg-green-50', text: 'text-green-800' };
  if (score < 50) return { stroke: '#eab308', label: 'Elevated', bg: 'bg-amber-50', text: 'text-amber-800' };
  if (score < 75) return { stroke: '#f97316', label: 'High', bg: 'bg-orange-50', text: 'text-orange-800' };
  return { stroke: '#ef4444', label: 'Critical', bg: 'bg-red-50', text: 'text-red-800' };
}

function RiskGauge({ value }) {
  const v = Math.min(100, Math.max(0, value));
  const R = 52;
  const C = 2 * Math.PI * R;
  const dash = (v / 100) * C;
  const meta = gaugeColor(v);

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-36 w-36">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={R} fill="none" stroke="#e2e8f0" strokeWidth="12" />
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke="#22c55e"
            strokeWidth="12"
            strokeDasharray={`${C * 0.25} ${C}`}
            strokeLinecap="round"
            opacity={0.35}
          />
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke="#eab308"
            strokeWidth="12"
            strokeDasharray={`${C * 0.25} ${C}`}
            strokeDashoffset={-C * 0.25}
            strokeLinecap="round"
            opacity={0.35}
          />
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke="#f97316"
            strokeWidth="12"
            strokeDasharray={`${C * 0.25} ${C}`}
            strokeDashoffset={-C * 0.5}
            strokeLinecap="round"
            opacity={0.35}
          />
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke="#ef4444"
            strokeWidth="12"
            strokeDasharray={`${C * 0.25} ${C}`}
            strokeDashoffset={-C * 0.75}
            strokeLinecap="round"
            opacity={0.35}
          />
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke={meta.stroke}
            strokeWidth="12"
            strokeDasharray={`${dash} ${C}`}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
          <span className="text-3xl font-extrabold text-surface-900">{Math.round(v)}</span>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-surface-500">
            / 100
          </span>
        </div>
      </div>
      <span
        className={`mt-2 rounded-lg border px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${meta.bg} ${meta.text} border-surface-200`}
      >
        {meta.label}
      </span>
      <div className="mt-3 flex gap-2 text-[9px] font-bold uppercase tracking-wider text-surface-400">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-green-500" /> Safe
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-yellow-500" /> Watch
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-orange-500" /> Alert
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-red-500" /> Severe
        </span>
      </div>
    </div>
  );
}

function urgencyStyles(u) {
  if (u === 'immediate') return 'border-red-200 bg-red-50 text-red-900';
  if (u === 'soon') return 'border-amber-200 bg-amber-50 text-amber-900';
  return 'border-blue-200 bg-blue-50 text-blue-900';
}

function UrgencyBadge({ urgency }) {
  const label =
    urgency === 'immediate' ? 'Immediate' : urgency === 'soon' ? 'Soon' : 'Monitor';
  return (
    <span
      className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${urgencyStyles(urgency)}`}
    >
      {label}
    </span>
  );
}

function OutputSkeleton() {
  return (
    <div className="space-y-6 p-2">
      <div className="flex flex-col items-center gap-4">
        <div className="relative animate-pulse">
          <div className="h-36 w-36 rounded-full bg-surface-200" />
        </div>
        <p className="flex items-center gap-2 text-sm font-extrabold text-brand-600">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-500" />
          </span>
          Analyzing city data…
        </p>
      </div>
      <div className="animate-pulse space-y-3">
        <div className="h-3 w-40 rounded bg-surface-200" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-8 rounded-xl bg-surface-200" />
        ))}
      </div>
      <div className="h-40 animate-pulse rounded-2xl bg-surface-200" />
      <div className="animate-pulse space-y-2">
        <div className="h-3 w-48 rounded bg-surface-200" />
        {[1, 2].map((i) => (
          <div key={i} className="h-14 rounded-xl bg-surface-200" />
        ))}
      </div>
    </div>
  );
}

function SliderRow({ label, value, min, max, unit, onChange, step = 1 }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs font-bold text-surface-700">
        <span>{label}</span>
        <span className="font-mono text-brand-600">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer accent-brand-500"
      />
    </div>
  );
}

export default function RiskScanPanel() {
  const [rainfall, setRainfall] = useState(35);
  const [temperature, setTemperature] = useState(32);
  const [wind, setWind] = useState(45);
  const [aqi, setAqi] = useState(120);
  const [infraStress, setInfraStress] = useState(42);
  const [population, setPopulation] = useState('medium');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const sensorPayload = useMemo(
    () => ({
      rainfallMmPerHr: rainfall,
      temperatureC: temperature,
      windSpeedKmh: wind,
      aqi,
      infrastructureStressPct: infraStress,
      populationDensity: population,
    }),
    [rainfall, temperature, wind, aqi, infraStress, population]
  );

  // Load history from Supabase via FastAPI
  const refreshHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const data = await fetchApi(`/risk/predictions?limit=${MAX_HISTORY}`);
      if (Array.isArray(data)) {
        setHistory(data.map(row => ({
          id: row.id,
          at: row.created_at,
          inputs: row.inputs,
          result: row.result,
          demo: row.is_demo,
        })));
      }
    } catch (e) {
      console.warn('Could not load prediction history from server:', e.message);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => { refreshHistory(); }, [refreshHistory]);

  const runPrediction = useCallback(async () => {
    setLoading(true);
    setError(null);
    setDemoMode(false);
    try {
      const response = await fetchApi('/risk/predict', {
        method: 'POST',
        body: JSON.stringify({ sensors: sensorPayload, demo: false }),
      });
      const out = normalizeRiskResult(response.result);
      setResult(out);
      setDemoMode(response.is_demo);
      await refreshHistory();
    } catch (e) {
      setError(e?.message || 'Prediction failed — is the FastAPI server running on localhost:8000?');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, [sensorPayload, refreshHistory]);

  const runDemo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchApi('/risk/predict', {
        method: 'POST',
        body: JSON.stringify({ sensors: sensorPayload, demo: true }),
      });
      const out = normalizeRiskResult(response.result);
      setResult(out);
      setDemoMode(true);
      await refreshHistory();
    } catch {
      // Fully local fallback if even FastAPI is down
      const out = buildDemoRiskResult(sensorPayload);
      setResult(out);
      setDemoMode(true);
    } finally {
      setLoading(false);
    }
  }, [sensorPayload, refreshHistory]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        {/* Left — inputs */}
        <div className="card border border-surface-200 p-6 shadow-soft">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
              <Sparkles size={22} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-surface-500">
                Input controls
              </h3>
              <p className="text-base font-extrabold text-surface-900">Simulated sensor data</p>
            </div>
          </div>

          <div className="space-y-5">
            <SliderRow
              label="Rainfall (mm/hr)"
              value={rainfall}
              min={0}
              max={150}
              unit=""
              onChange={setRainfall}
            />
            <SliderRow
              label="Temperature (°C)"
              value={temperature}
              min={20}
              max={55}
              unit=""
              onChange={setTemperature}
            />
            <SliderRow
              label="Wind speed (km/h)"
              value={wind}
              min={0}
              max={120}
              unit=""
              onChange={setWind}
            />
            <SliderRow label="AQI index" value={aqi} min={0} max={500} unit="" onChange={setAqi} />
            <SliderRow
              label="Infrastructure stress (%)"
              value={infraStress}
              min={0}
              max={100}
              unit="%"
              onChange={setInfraStress}
            />

            <div>
              <p className="mb-2 text-xs font-bold text-surface-700">Population density</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {POPULATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPopulation(opt.id)}
                    className={`rounded-xl border-2 py-3 text-xs font-extrabold transition-all active:scale-[0.98] ${
                      population === opt.id
                        ? 'border-brand-500 bg-brand-50 text-brand-800 shadow-orange-glow'
                        : 'border-surface-200 bg-white text-surface-600 hover:border-surface-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void runPrediction()}
            disabled={loading}
            className="btn-primary mt-8 w-full py-3.5 text-sm font-extrabold disabled:opacity-60"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="animate-spin" size={20} /> Running…
              </span>
            ) : (
              <>
                <BrainCircuit size={20} /> Run prediction
              </>
            )}
          </button>

          {error ? (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex gap-2 text-sm font-bold text-red-800">
                <AlertCircle size={18} className="shrink-0" />
                <div>
                  <p>{error}</p>
                  <p className="mt-1 text-xs font-semibold text-red-700">
                    Dev: set <code className="rounded bg-red-100 px-1">ANTHROPIC_API_KEY</code> in{' '}
                    <code className="rounded bg-red-100 px-1">.env</code> and use{' '}
                    <code className="rounded bg-red-100 px-1">npm run dev</code> (Vite proxy). For
                    production, set <code className="rounded bg-red-100 px-1">VITE_RISKSCAN_API_URL</code>{' '}
                    to your serverless endpoint.
                  </p>
                  <button
                    type="button"
                    onClick={runDemo}
                    className="btn-secondary mt-3 w-full gap-2 py-2.5 text-xs font-extrabold"
                  >
                    <FlaskConical size={16} /> Run local demo (no API)
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Right — output */}
        <div className="card border border-surface-200 p-6 shadow-soft">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-surface-500">
                Prediction output
              </h3>
              <p className="text-base font-extrabold text-surface-900">RiskScan AI assessment</p>
            </div>
            {result && !loading ? (
              <span
                className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold ${
                  demoMode ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-green-200 bg-green-50 text-green-800'
                }`}
              >
                Confidence {Math.round(result.confidence)}%
              </span>
            ) : null}
          </div>

          {loading ? <OutputSkeleton /> : null}

          {!loading && !result && !error ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <BrainCircuit className="mb-3 text-surface-300" size={48} />
              <p className="max-w-xs text-sm font-semibold text-surface-500">
                Adjust sensors and run a prediction to see overall risk, hazards, impact radius, and
                recommended actions.
              </p>
            </div>
          ) : null}

          {!loading && result ? (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-center border-b border-surface-100 pb-6">
                <RiskGauge value={result.overallRisk} />
              </div>

              <div>
                <h4 className="mb-3 text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Predicted disaster types
                </h4>
                <ul className="space-y-3">
                  {result.predictions.map((p, i) => (
                    <li key={`${p.type}-${i}`}>
                      <div className="mb-1 flex justify-between text-xs font-bold text-surface-800">
                        <span>{p.type}</span>
                        <span className="font-mono text-brand-600">{Math.round(p.probability)}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-surface-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-500"
                          style={{ width: `${p.probability}%` }}
                        />
                      </div>
                      {p.description ? (
                        <p className="mt-1 text-[11px] font-medium text-surface-500">{p.description}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Estimated impact radius
                </h4>
                <RiskScanMiniMap radiusKm={result.estimatedImpactRadius} />
                <p className="mt-2 text-center text-xs font-bold text-surface-600">
                  ~{result.estimatedImpactRadius.toFixed(1)} km from zone center (Mumbai reference)
                </p>
              </div>

              <div>
                <h4 className="mb-3 text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Recommended actions
                </h4>
                <ul className="space-y-2">
                  {result.recommendedActions.map((a, i) => (
                    <li
                      key={i}
                      className={`flex items-start gap-3 rounded-xl border p-3 ${urgencyStyles(a.urgency)}`}
                    >
                      <UrgencyBadge urgency={a.urgency} />
                      <span className="text-sm font-semibold leading-snug">{a.action}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {demoMode ? (
                <p className="text-center text-[11px] font-bold text-amber-700">
                  Demo projection — not from Claude API.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* History */}
      <details className="group card border border-surface-200 shadow-soft open:shadow-soft-lg">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-5 font-extrabold text-surface-900 transition hover:bg-surface-50 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            Prediction history
            <span className="rounded-lg bg-surface-200 px-2 py-0.5 text-xs font-extrabold text-surface-600">
              Last {MAX_HISTORY} runs
            </span>
          </span>
          <ChevronDown className="h-5 w-5 shrink-0 text-surface-500 transition group-open:rotate-180" />
        </summary>
        <div className="border-t border-surface-200 px-5 pb-5 pt-2">
          {historyLoading ? (
            <p className="py-6 text-center text-sm font-medium text-surface-400 flex items-center justify-center gap-2">
              <Loader2 size={16} className="animate-spin" /> Loading from Supabase…
            </p>
          ) : history.length === 0 ? (
            <p className="py-6 text-center text-sm font-medium text-surface-500">No runs yet. Run a prediction to see history here.</p>
          ) : (
            <ul className="space-y-4">
              {history.map((h) => (
                <li
                  key={h.id}
                  className="relative border-l-2 border-brand-200 pl-4 text-sm before:absolute before:left-[-5px] before:top-1.5 before:h-2 before:w-2 before:rounded-full before:bg-brand-500"
                >
                  <p className="font-mono text-[11px] font-bold text-surface-400">
                    {new Date(h.at).toLocaleString()}
                    {h.demo ? (
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">
                        demo
                      </span>
                    ) : (
                      <span className="ml-2 rounded bg-green-100 px-1.5 py-0.5 text-green-800">AI</span>
                    )}
                  </p>
                  <p className="mt-1 font-extrabold text-surface-900">
                    Risk {Math.round(h.result?.overallRisk ?? 0)}/100 · confidence{' '}
                    {Math.round(h.result?.confidence ?? 0)}%
                  </p>
                  <p className="mt-1 text-xs text-surface-600">
                    Rain {h.inputs?.rainfallMmPerHr} mm/h · {h.inputs?.temperatureC}°C · AQI{' '}
                    {h.inputs?.aqi} · pop {h.inputs?.populationDensity}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </details>
    </div>
  );
}
