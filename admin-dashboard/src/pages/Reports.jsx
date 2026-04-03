import React from 'react';
import { FileText, Download, TrendingUp, Clock, AlertTriangle } from 'lucide-react';

export default function Reports() {
  const reports = [
    { id: 'REP-1042', date: '2026-03-24', type: 'Traffic Collision', location: 'Western Express Highway, Goregaon', status: 'Resolved', responseTime: '8m 42s' },
    { id: 'REP-1043', date: '2026-03-25', type: 'Industrial Fire', location: 'Sakinaka Industrial Belt', status: 'Resolved', responseTime: '12m 15s' },
    { id: 'REP-1044', date: '2026-03-25', type: 'Medical Emergency', location: 'Powai Residential Complex', status: 'Resolved', responseTime: '6m 20s' },
    { id: 'REP-1045', date: '2026-03-26', type: 'Structural Collapse', location: 'Kala Ghoda Heritage', status: 'Under Review', responseTime: '14m 05s' },
    { id: 'REP-1046', date: '2026-03-26', type: 'Hazmat Spill', location: 'Eastern Freeway, Wadala', status: 'Pending Review', responseTime: 'N/A' },
    { id: 'REP-1047', date: '2026-03-27', type: 'Public Disturbance', location: 'CSMT Station Terminus', status: 'Resolved', responseTime: '4m 30s' },
  ];

  return (
    <div className="animate-fade-in pb-12">
      <header className="mb-10 flex justify-between items-end border-b border-surface-200 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-surface-900 mb-2 tracking-tight flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-500 rounded-xl shadow-inner inline-flex">
              <FileText size={28} />
            </div>
            Incident Reports
          </h2>
          <p className="text-surface-500 font-medium mt-2">Historical dispatch logs and response time analytics.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-surface-200 text-surface-700 font-bold rounded-xl shadow-sm hover:bg-surface-50 transition-colors">
          <Download size={18} />
          Export CSV
        </button>
      </header>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="card p-6 border border-surface-200 shadow-soft bg-white">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-brand-50 text-brand-600 rounded-xl"><TrendingUp size={24} /></div>
            <div>
              <p className="text-xs font-extrabold text-surface-500 uppercase tracking-widest">Total Reports</p>
              <p className="text-2xl font-extrabold text-surface-900 mt-1">1,204</p>
            </div>
          </div>
        </div>
        <div className="card p-6 border border-surface-200 shadow-soft bg-white">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-xl"><Clock size={24} /></div>
            <div>
              <p className="text-xs font-extrabold text-surface-500 uppercase tracking-widest">Avg Response Time</p>
              <p className="text-2xl font-extrabold text-surface-900 mt-1">9m 12s</p>
            </div>
          </div>
        </div>
        <div className="card p-6 border border-surface-200 shadow-soft bg-white">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><AlertTriangle size={24} /></div>
            <div>
              <p className="text-xs font-extrabold text-surface-500 uppercase tracking-widest">Pending Reviews</p>
              <p className="text-2xl font-extrabold text-surface-900 mt-1">12</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reports Table */}
      <div className="card overflow-hidden border border-surface-200 shadow-soft bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-50 border-b border-surface-200 text-surface-500 text-xs uppercase tracking-wider font-extrabold">
                <th className="p-4 pl-6">Report ID</th>
                <th className="p-4">Date</th>
                <th className="p-4">Incident Type</th>
                <th className="p-4">Location</th>
                <th className="p-4 text-center">Response</th>
                <th className="p-4 pr-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-surface-50 transition-colors">
                  <td className="p-4 pl-6"><span className="font-bold text-brand-600">{report.id}</span></td>
                  <td className="p-4 text-surface-600 font-semibold">{report.date}</td>
                  <td className="p-4 font-bold text-surface-900">{report.type}</td>
                  <td className="p-4 text-surface-600 font-semibold">{report.location}</td>
                  <td className="p-4 text-center font-extrabold text-surface-700">{report.responseTime}</td>
                  <td className="p-4 pr-6 text-right">
                    <span className={`inline-flex items-center px-2.5 py-1.5 rounded-md text-[10px] uppercase font-extrabold shadow-sm ${
                      report.status === 'Resolved' ? 'bg-green-100 text-green-700 border border-green-200' :
                      report.status === 'Under Review' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                      'bg-surface-100 text-surface-700 border border-surface-200'
                    }`}>
                      {report.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
