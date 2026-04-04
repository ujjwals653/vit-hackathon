import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';
import { FileText, Download, ShieldCheck, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  incidentTypeMeta,
  reportTimeAgo,
} from '../lib/incidentConstants';

const COMMUNITY_FEED_STORAGE_KEY = 'demo_verified_community_reports';
const COMMUNITY_DEMO_REPORT_ID = 'demo-community-report-1';
const COMMUNITY_DEMO_REPORT = {
  id: COMMUNITY_FEED_STORAGE_KEY + '-' + COMMUNITY_DEMO_REPORT_ID,
  user_id: 'demo-user',
  incident_type: 'fire',
  type: 'fire',
  description: 'Fire in building in Kurla Christian Village',
  severity: 'MODERATE',
  lat: 19.08,
  lng: 72.88,
  address: 'Demo Community Feed Spot',
  photo_url: '',
  status: 'pending',
  verified: false,
  created_at: new Date().toISOString(),
};

function getVerifiedCommunityReports() {
  try {
    const raw = localStorage.getItem(COMMUNITY_FEED_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) || [];
  } catch {
    return [];
  }
}

function saveVerifiedCommunityReports(reports) {
  try {
    localStorage.setItem(COMMUNITY_FEED_STORAGE_KEY, JSON.stringify(reports));
    window.dispatchEvent(
      new CustomEvent('community-report-verified', { detail: reports })
    );
  } catch (error) {
    console.error('Unable to persist community reports:', error);
  }
}

const COLUMNS = [
  { id: 'pending', title: 'Pending' },
  { id: 'verified', title: 'Verified' },
  { id: 'resolved', title: 'Resolved' },
];

function severityBadgeClass(sev) {
  const s = String(sev || '').toLowerCase();
  if (s === 'critical') return 'bg-red-100 text-red-800 border-red-200';
  if (s === 'high') return 'bg-orange-100 text-orange-800 border-orange-200';
  if (s === 'moderate') return 'bg-amber-100 text-amber-800 border-amber-200';
  return 'bg-surface-100 text-surface-700 border-surface-200';
}

function ReportCardContent({ report, compact }) {
  const meta = incidentTypeMeta(report.incident_type);
  const prev =
    report.description?.length > 120
      ? `${report.description.slice(0, 120)}…`
      : report.description;

  return (
    <div
      className={`rounded-xl border border-surface-200 bg-white p-3 shadow-sm ${
        compact ? 'opacity-95 shadow-soft-lg' : ''
      }`}
    >
      <div className="flex items-start gap-2">
        <span className="text-xl leading-none">{meta.emoji}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold capitalize text-surface-900">
              {meta.label}
            </span>
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${severityBadgeClass(report.severity)}`}
            >
              {report.severity}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs font-medium text-surface-600">{prev}</p>
          <p className="mt-1 truncate text-[11px] font-semibold text-surface-500">
            {report.address || 'No address'}
          </p>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-surface-400">
            {reportTimeAgo(report.created_at)}
          </p>
          {report.photo_url ? (
            <img
              src={report.photo_url}
              alt=""
              className="mt-2 h-14 w-14 rounded-lg border border-surface-200 object-cover"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function DraggableReportCard({ report }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: report.id,
    data: { report },
  });
  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.35 : 1,
      }
    : { opacity: isDragging ? 0.35 : 1 };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="cursor-grab touch-manipulation active:cursor-grabbing"
      {...listeners}
      {...attributes}
    >
      <ReportCardContent report={report} />
    </div>
  );
}

function KanbanColumn({ id, title, reports }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[420px] min-w-[280px] flex-1 flex-col rounded-2xl border-2 border-dashed p-3 transition-colors ${
        isOver ? 'border-brand-400 bg-brand-50/40' : 'border-surface-200 bg-surface-50/50'
      }`}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className="text-sm font-extrabold uppercase tracking-widest text-surface-700">
          {title}
        </h3>
        <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-extrabold text-surface-600 shadow-sm">
          {reports.length}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
        {reports.map((r) => (
          <DraggableReportCard key={r.id} report={r} />
        ))}
        {reports.length === 0 ? (
          <p className="py-8 text-center text-xs font-semibold text-surface-400">Drop reports here</p>
        ) : null}
      </div>
    </div>
  );
}

function exportCsv(rows) {
  const headers = [
    'id',
    'user_id',
    'incident_type',
    'description',
    'severity',
    'lat',
    'lng',
    'address',
    'photo_url',
    'status',
    'created_at',
    'verified',
  ];
  const esc = (v) => {
    if (v == null) return '';
    const s = String(v);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const lines = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => esc(r[h])).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `resqnet-reports-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDrag, setActiveDrag] = useState(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 10 },
    })
  );

  const loadReports = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });

    const serverReports = !error && Array.isArray(data) ? data : [];
    const persistedReports = getVerifiedCommunityReports();
    const persistedDemoReport =
      persistedReports.find((r) => r.id === COMMUNITY_DEMO_REPORT.id) ||
      COMMUNITY_DEMO_REPORT;

    setReports([
      persistedDemoReport,
      ...serverReports.filter((r) => r.id !== COMMUNITY_DEMO_REPORT.id),
    ]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadReports();
    const ch = supabase
      .channel('reports-kanban')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reports' },
        () => {
          void loadReports();
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [loadReports]);

  const byStatus = useMemo(() => {
    const pending = [];
    const verified = [];
    const resolved = [];
    for (const r of reports) {
      if (r.status === 'pending') pending.push(r);
      else if (r.status === 'verified') verified.push(r);
      else if (r.status === 'resolved') resolved.push(r);
      else pending.push(r);
    }
    return { pending, verified, resolved };
  }, [reports]);

  const onDragEnd = async (event) => {
    const { active, over } = event;
    setActiveDrag(null);
    if (!over) return;

    let newStatus = String(over.id);
    if (!['pending', 'verified', 'resolved'].includes(newStatus)) {
      const overReport = reports.find((r) => r.id === over.id);
      if (overReport && ['pending', 'verified', 'resolved'].includes(overReport.status)) {
        newStatus = overReport.status;
      } else {
        return;
      }
    }

    const reportId = active.id;
    const report = reports.find((r) => r.id === reportId);
    if (!report || report.status === newStatus) return;

    const verified = newStatus !== 'pending';

    if (reportId === COMMUNITY_DEMO_REPORT.id) {
      const updatedDemo = { ...report, status: newStatus, verified };
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? updatedDemo : r
        )
      );
      if (verified) {
        saveVerifiedCommunityReports([updatedDemo]);
      } else {
        saveVerifiedCommunityReports([]);
      }
      return;
    }

    const { error } = await supabase
      .from('reports')
      .update({ status: newStatus, verified })
      .eq('id', reportId);

    if (!error) {
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, status: newStatus, verified } : r
        )
      );
    } else {
      void loadReports();
    }
  };

  const verifyAllPending = async () => {
    setBulkBusy(true);

    const pendingDemo = reports.find(
      (r) => r.id === COMMUNITY_DEMO_REPORT.id && r.status === 'pending'
    );
    if (pendingDemo) {
      const updatedDemo = { ...pendingDemo, status: 'verified', verified: true };
      saveVerifiedCommunityReports([updatedDemo]);
      setReports((prev) =>
        prev.map((r) =>
          r.id === COMMUNITY_DEMO_REPORT.id ? updatedDemo : r
        )
      );
    }

    const { error } = await supabase
      .from('reports')
      .update({ status: 'verified', verified: true })
      .eq('status', 'pending');
    setBulkBusy(false);
    if (!error) void loadReports();
  };

  const exportAll = async () => {
    const { data } = await supabase.from('reports').select('*');
    if (data?.length) exportCsv(data);
  };

  return (
    <div className="animate-fade-in pb-12">
      <header className="mb-8 flex flex-col gap-4 border-b border-surface-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="mb-2 flex items-center gap-3 text-3xl font-extrabold tracking-tight text-surface-900">
            <div className="inline-flex rounded-xl bg-blue-50 p-2 text-blue-500 shadow-inner">
              <FileText size={28} />
            </div>
            Community reports
          </h2>
          <p className="font-medium text-surface-500">
            Kanban triage from public incident submissions. Drag cards between columns.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void verifyAllPending()}
            disabled={bulkBusy || byStatus.pending.length === 0}
            className="btn-primary flex items-center gap-2 py-2.5 text-xs font-extrabold disabled:opacity-50"
          >
            {bulkBusy ? <Loader2 className="animate-spin" size={16} /> : <ShieldCheck size={16} />}
            Verify all pending
          </button>
          <button
            type="button"
            onClick={() => void exportAll()}
            className="btn-secondary flex items-center gap-2 py-2.5 text-xs font-extrabold"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-surface-500">
          <Loader2 className="mr-2 animate-spin" size={24} />
          <span className="font-bold">Loading reports…</span>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          onDragStart={({ active }) => {
            const r = reports.find((x) => x.id === active.id);
            setActiveDrag(r || null);
          }}
          onDragEnd={onDragEnd}
          onDragCancel={() => setActiveDrag(null)}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
            {COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                id={col.id}
                title={col.title}
                reports={byStatus[col.id] || []}
              />
            ))}
          </div>
          <DragOverlay dropAnimation={null}>
            {activeDrag ? (
              <div className="max-w-[300px] cursor-grabbing">
                <ReportCardContent report={activeDrag} compact />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
}
