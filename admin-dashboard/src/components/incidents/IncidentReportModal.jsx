import React, { useCallback, useEffect, useState } from 'react';
import { X, MapPin, Crosshair, Loader2, CheckCircle2, Camera } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { fetchApi } from '../../lib/api';
import {
  INCIDENT_TYPES,
  SEVERITY_LEVELS,
  SEVERITY_LABELS,
  incidentTypeMeta,
} from '../../lib/incidentConstants';
import { reverseGeocode } from '../../lib/reverseGeocode';
import { enqueueReport } from '../../lib/reportsQueue';
import { useAuth } from '../../context/AuthContext';

const DESC_MAX = 280;

async function tryUploadPhoto(file, userId) {
  if (!file) return null;
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('report-photos').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) return null;
  const { data } = supabase.storage.from('report-photos').getPublicUrl(path);
  return data?.publicUrl ?? null;
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export default function IncidentReportModal({
  open,
  onClose,
  pickedLocation,
  onClearPickedLocation,
  mapPickMode,
  onRequestMapPick,
}) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [incidentType, setIncidentType] = useState(null);
  const [severityIdx, setSeverityIdx] = useState(1);
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [gpsCoords, setGpsCoords] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);
  const [error, setError] = useState(null);
  const [incidentTypes, setIncidentTypes] = useState([]);
  const [severityConfig, setSeverityConfig] = useState({ levels: [], labels: {} });
  const [configLoading, setConfigLoading] = useState(true);

  const severity = severityConfig.levels[severityIdx] || 'moderate';
  const hasCoords =
    (pickedLocation?.lat != null && pickedLocation?.lng != null) || !!gpsCoords;

  const incidentTypeMeta = (id) => {
    return incidentTypes.find((t) => t.id === id) || incidentTypes[incidentTypes.length - 1] || { id: 'other', label: 'Other', emoji: '🆘' };
  };
  // Fetch configuration data from backend
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const [typesRes, severityRes] = await Promise.all([
          fetch('http://localhost:8000/config/incident-types'),
          fetch('http://localhost:8000/config/severity-levels')
        ]);

        const typesData = await typesRes.json();
        const severityData = await severityRes.json();

        setIncidentTypes(typesData);
        setSeverityConfig(severityData);
        setConfigLoading(false);
      } catch (error) {
        console.error('Failed to fetch configuration:', error);
        setConfigLoading(false);
      }
    };

    fetchConfig();
  }, []);
  useEffect(() => {
    if (!open) return;
    setStep(1);
    setIncidentType(null);
    setSeverityIdx(1);
    setDescription('');
    setAddress('');
    setGpsCoords(null);
    setPhotoFile(null);
    setPhotoPreview(null);
    setGpsLoading(false);
    setSubmitting(false);
    setDone(null);
    setError(null);
    onClearPickedLocation?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset form when sheet opens only
  }, [open]);

  useEffect(() => {
    if (pickedLocation?.lat != null && pickedLocation?.lng != null) setGpsCoords(null);
  }, [pickedLocation?.lat, pickedLocation?.lng]);

  useEffect(() => {
    if (!pickedLocation?.lat || pickedLocation?.lng == null) return;
    let cancelled = false;
    (async () => {
      const a = await reverseGeocode(pickedLocation.lat, pickedLocation.lng);
      if (!cancelled && a) setAddress(a);
    })();
    return () => {
      cancelled = true;
    };
  }, [pickedLocation?.lat, pickedLocation?.lng]);

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  const useCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported in this browser.');
      return;
    }
    setGpsLoading(true);
    setError(null);
    onClearPickedLocation?.();
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setGpsCoords({ lat, lng });
        const a = await reverseGeocode(lat, lng);
        setAddress(a || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setError('Could not read GPS. Try “Pick on map”.');
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }, [onClearPickedLocation]);

  const handleRequestMapPick = useCallback(() => {
    setGpsCoords(null);
    onRequestMapPick?.();
  }, [onRequestMapPick]);

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    const userId = user?.id; // Must exist due to route protection
    let photo_url = null;
    if (photoFile) {
      if (navigator.onLine) {
        photo_url = await tryUploadPhoto(photoFile, userId);
      }
      if (!photo_url) {
        try {
          photo_url = await fileToDataUrl(photoFile);
        } catch {
          photo_url = null;
        }
      }
    }

    const lat = pickedLocation?.lat ?? gpsCoords?.lat ?? null;
    const lng = pickedLocation?.lng ?? gpsCoords?.lng ?? null;

    const payload = {
      type: incidentType,
      description: description.trim(),
      latitude: lat,
      longitude: lng,
      photo_url: photo_url || null,
      offline_synced: false
    };

    if (!navigator.onLine) {
      enqueueReport(payload);
      setDone({
        id: null,
        offline: true,
      });
      setSubmitting(false);
      return;
    }

    try {
      const data = await fetchApi(`/incidents/?user_id=${userId}`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      
      setSubmitting(false);
      setDone({ id: data ? data[0]?.id : 'unknown', offline: false });
    } catch (e) {
      console.error(e);
      setSubmitting(false);
      enqueueReport(payload);
      setDone({ id: null, offline: true });
    }
  };

  if (!open) return null;

  const meta = incidentType ? incidentTypeMeta(incidentType) : null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-surface-900/40 backdrop-blur-[2px]"
        aria-label="Close"
        onClick={onClose}
      />
      <div
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-3xl border border-surface-200 bg-white shadow-soft-lg sm:max-h-[85vh] sm:rounded-3xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-surface-200 px-5 py-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-brand-600">
              Step {step} of 3
            </p>
            <h2 id="report-modal-title" className="text-lg font-extrabold text-surface-900">
              Report incident
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-surface-500 hover:bg-surface-100"
          >
            <X size={22} />
          </button>
        </div>

        {mapPickMode && step === 2 ? (
          <div className="border-b border-brand-200 bg-brand-50 px-4 py-3 text-center text-sm font-bold text-brand-800">
            Tap the map to set location
          </div>
        ) : null}

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {done ? (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                <CheckCircle2 size={36} />
              </div>
              <p className="text-xl font-extrabold text-surface-900">Your report is live</p>
              {done.id ? (
                <p className="mt-2 font-mono text-sm text-surface-600">
                  Report ID: <span className="font-bold text-brand-600">{done.id}</span>
                </p>
              ) : (
                <p className="mt-2 text-sm font-medium text-surface-600">
                  Saved offline — will sync when you reconnect.
                </p>
              )}
              <button type="button" className="btn-primary mt-8 px-8" onClick={onClose}>
                Done
              </button>
            </div>
          ) : null}

          {!done && step === 1 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {configLoading ? (
                <div className="col-span-full flex justify-center py-8">
                  <Loader2 className="animate-spin" size={24} />
                </div>
              ) : (
                incidentTypes.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setIncidentType(t.id)}
                    className={`flex min-h-[88px] flex-col items-start justify-center rounded-2xl border-2 p-4 text-left transition-all active:scale-[0.98] ${
                      incidentType === t.id
                        ? 'border-brand-500 bg-brand-50 shadow-orange-glow'
                        : 'border-surface-200 bg-white hover:border-surface-300'
                    }`}
                  >
                    <span className="text-3xl">{t.emoji}</span>
                    <span className="mt-1 text-sm font-extrabold text-surface-900">{t.label}</span>
                  </button>
                ))
              )}
            </div>
          ) : null}

          {!done && step === 2 ? (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Severity
                </label>
                <input
                  type="range"
                  min={0}
                  max={severityConfig.levels.length - 1}
                  step={1}
                  value={severityIdx}
                  onChange={(e) => setSeverityIdx(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-brand-500"
                />
                <div className="mt-1 flex justify-between text-xs font-bold text-surface-600">
                  {severityConfig.levels.map((s, i) => (
                    <span key={s} className={i === severityIdx ? 'text-brand-600' : ''}>
                      {severityConfig.labels[s] || s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 flex justify-between text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  <span>Description</span>
                  <span>
                    {description.length}/{DESC_MAX}
                  </span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, DESC_MAX))}
                  rows={4}
                  placeholder="What happened? Who is affected?"
                  className="input-field min-h-[120px] resize-none text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Location
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={useCurrentLocation}
                    disabled={gpsLoading}
                    className="btn-secondary flex flex-1 items-center justify-center gap-2 py-3 text-sm font-bold"
                  >
                    {gpsLoading ? (
                      <Loader2 className="animate-spin" size={18} />
                    ) : (
                      <Crosshair size={18} />
                    )}
                    Use current location
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestMapPick}
                    className="btn-secondary flex flex-1 items-center justify-center gap-2 py-3 text-sm font-bold"
                  >
                    <MapPin size={18} />
                    Pick on map
                  </button>
                </div>
                {hasCoords || address ? (
                  <p className="mt-2 text-xs font-semibold text-surface-600">
                    {hasCoords ? (
                      <span>
                        {(pickedLocation?.lat ?? gpsCoords?.lat)?.toFixed(5)},{' '}
                        {(pickedLocation?.lng ?? gpsCoords?.lng)?.toFixed(5)}
                      </span>
                    ) : null}
                    {address ? (
                      <span className="mt-1 block text-surface-500">{address}</span>
                    ) : null}
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-amber-700">Add a location before submitting.</p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-xs font-extrabold uppercase tracking-widest text-surface-500">
                  Photo (optional)
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-surface-300 bg-surface-50 px-4 py-4 transition hover:bg-surface-100">
                  <Camera size={22} className="text-surface-500" />
                  <span className="text-sm font-bold text-surface-700">Tap to attach image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  />
                </label>
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt=""
                    className="mt-3 max-h-40 rounded-xl border border-surface-200 object-cover"
                  />
                ) : null}
              </div>
            </div>
          ) : null}

          {!done && step === 3 ? (
            <div className="space-y-4">
              <div className="card border border-surface-200 p-4">
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{meta?.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold capitalize text-surface-900">
                      {meta?.label || incidentType}
                    </p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-brand-600">
                      {severityConfig.labels[severity] || severity}
                    </p>
                    <p className="mt-2 text-sm text-surface-600">{description || '—'}</p>
                    <p className="mt-2 text-xs text-surface-500">
                      {hasCoords
                        ? `${(pickedLocation?.lat ?? gpsCoords?.lat).toFixed(4)}, ${(pickedLocation?.lng ?? gpsCoords?.lng).toFixed(4)}`
                        : 'No coordinates'}
                      {address ? ` · ${address.slice(0, 80)}${address.length > 80 ? '…' : ''}` : ''}
                    </p>
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt=""
                        className="mt-3 h-20 w-20 rounded-lg border border-surface-200 object-cover"
                      />
                    ) : null}
                  </div>
                </div>
              </div>
              {error ? <p className="text-sm font-bold text-red-600">{error}</p> : null}
            </div>
          ) : null}
        </div>

        {!done ? (
          <div className="shrink-0 border-t border-surface-200 px-5 py-4">
            {step < 3 ? (
              <div className="flex gap-3">
                {step > 1 ? (
                  <button
                    type="button"
                    className="btn-secondary flex-1 py-3 font-bold"
                    onClick={() => setStep((s) => s - 1)}
                  >
                    Back
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn-primary flex-1 py-3 font-bold"
                  disabled={
                    (step === 1 && !incidentType) ||
                    (step === 2 && (!description.trim() || !hasCoords))
                  }
                  onClick={() => {
                    if (step === 2) {
                      if (!description.trim()) {
                        setError('Please add a short description.');
                        return;
                      }
                      if (!hasCoords) {
                        setError('Use GPS or pick a location on the map.');
                        return;
                      }
                      setError(null);
                    }
                    setStep((s) => s + 1);
                  }}
                >
                  Continue
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-primary w-full py-3.5 font-extrabold"
                disabled={submitting || !description.trim() || !hasCoords}
                onClick={handleSubmit}
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin" size={20} /> Submitting…
                  </span>
                ) : (
                  'Submit report'
                )}
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
