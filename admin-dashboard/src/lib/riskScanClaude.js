/**
 * Calls Anthropic Messages API via Vite dev proxy `/api/anthropic/*` (see vite.config.js).
 * Set ANTHROPIC_API_KEY or VITE_ANTHROPIC_API_KEY in `.env` for `npm run dev`.
 * Production static hosts need a serverless proxy — same path or set VITE_RISKSCAN_API_URL.
 */

const DEFAULT_MODEL = 'claude-3-5-haiku-20241022';

function buildPrompt(sensorReadings) {
  return `You are an urban disaster risk AI. Given these sensor readings for a city zone:
${JSON.stringify(sensorReadings, null, 2)}
Return ONLY a JSON object with:
{ overallRisk: 0-100, predictions: [{type, probability, description}], 
  recommendedActions: [{action, urgency: 'immediate'|'soon'|'monitor'}],
  estimatedImpactRadius: km, confidence: 0-100 }`;
}

export function parseClaudeJsonBlock(text) {
  let cleaned = String(text || '').trim();
  const fence = cleaned.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) cleaned = fence[1].trim();
  else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  }
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start >= 0 && end > start) cleaned = cleaned.slice(start, end + 1);
  return JSON.parse(cleaned);
}

function clamp(n, lo, hi) {
  const x = Number(n);
  if (Number.isNaN(x)) return lo;
  return Math.min(hi, Math.max(lo, x));
}

export function normalizeRiskResult(raw) {
  const predictions = (Array.isArray(raw?.predictions) ? raw.predictions : []).map((p) => ({
    type: String(p?.type ?? 'Unknown'),
    probability: clamp(p?.probability, 0, 100),
    description: String(p?.description ?? ''),
  }));
  predictions.sort((a, b) => b.probability - a.probability);

  const actions = (Array.isArray(raw?.recommendedActions) ? raw.recommendedActions : []).map(
    (a) => ({
      action: String(a?.action ?? ''),
      urgency: ['immediate', 'soon', 'monitor'].includes(a?.urgency) ? a.urgency : 'monitor',
    })
  );

  return {
    overallRisk: clamp(raw?.overallRisk, 0, 100),
    predictions,
    recommendedActions: actions,
    estimatedImpactRadius: Math.max(0, Number(raw?.estimatedImpactRadius) || 0),
    confidence: clamp(raw?.confidence, 0, 100),
  };
}

function apiUrl() {
  const custom = import.meta.env.VITE_RISKSCAN_API_URL;
  if (custom) return `${custom.replace(/\/$/, '')}/v1/messages`;
  return '/api/anthropic/v1/messages';
}

export async function runRiskScanPrediction(sensorReadings) {
  const model = import.meta.env.VITE_ANTHROPIC_MODEL || DEFAULT_MODEL;
  const prompt = buildPrompt(sensorReadings);

  const res = await fetch(apiUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(errText || `HTTP ${res.status}`);
  }

  const data = await res.json();
  const text = data.content?.find((b) => b.type === 'text')?.text ?? data.content?.[0]?.text ?? '';
  const parsed = parseClaudeJsonBlock(text);
  return normalizeRiskResult(parsed);
}

export function buildDemoRiskResult(sensorReadings) {
  const rain = sensorReadings.rainfallMmPerHr ?? 0;
  const temp = sensorReadings.temperatureC ?? 25;
  const aqi = sensorReadings.aqi ?? 50;
  const stress = sensorReadings.infrastructureStressPct ?? 0;

  let overallRisk = Math.round(
    Math.min(
      100,
      rain * 0.25 + Math.max(0, temp - 28) * 1.2 + aqi * 0.06 + stress * 0.35
    )
  );
  if (sensorReadings.populationDensity === 'extreme') overallRisk = Math.min(100, overallRisk + 12);
  if (sensorReadings.populationDensity === 'high') overallRisk = Math.min(100, overallRisk + 6);

  return normalizeRiskResult({
    overallRisk,
    predictions: [
      {
        type: rain > 40 ? 'Urban flooding' : 'Heat stress',
        probability: Math.min(95, overallRisk + 5),
        description:
          rain > 40
            ? 'Drainage systems may be overwhelmed under sustained rainfall.'
            : 'Thermal load on dense built-up areas elevates health risk.',
      },
      {
        type: aqi > 150 ? 'Respiratory / AQI event' : 'Infrastructure strain',
        probability: Math.min(88, overallRisk - 5),
        description: 'Secondary hazards from congestion and service degradation.',
      },
      {
        type: 'Crowd / mobility disruption',
        probability: Math.min(70, Math.round(overallRisk * 0.6)),
        description: 'Evacuation corridors and transit nodes merit monitoring.',
      },
    ],
    recommendedActions: [
      {
        action: overallRisk >= 70 ? 'Pre-stage pumps and clear storm drains in low-lying wards.' : 'Increase sensor sampling interval to 15 minutes.',
        urgency: overallRisk >= 70 ? 'immediate' : 'monitor',
      },
      {
        action: 'Notify hospitals and cooling centers; publish public advisory templates.',
        urgency: overallRisk >= 55 ? 'soon' : 'monitor',
      },
      {
        action: 'Continue cross-agency sitrep until indices normalize.',
        urgency: 'monitor',
      },
    ],
    estimatedImpactRadius: Math.min(25, 3 + overallRisk / 12),
    confidence: Math.min(92, 55 + Math.round((100 - overallRisk) * 0.2)),
  });
}
