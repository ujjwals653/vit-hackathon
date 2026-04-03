import React from 'react';
import { Network, Star, Activity } from 'lucide-react';

export default function HospitalTable({ hospitals, bestHospitalId }) {
  return (
    <div className="card overflow-hidden h-full flex flex-col border border-surface-200 shadow-soft">
      <div className="p-6 border-b border-surface-200 flex justify-between items-center bg-surface-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-sm">
            <Network size={20} />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-surface-900 tracking-tight">Facility Directory</h3>
            <p className="text-xs text-surface-500 font-semibold mt-0.5 uppercase tracking-widest flex items-center gap-1.5"><Activity size={12} className="text-green-500"/> Sorted by Distance</p>
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-x-auto min-h-[400px]">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="bg-surface-50 border-b border-surface-200 text-surface-500 text-xs uppercase tracking-wider font-bold">
              <th className="p-4 pl-6">Hospital Name</th>
              <th className="p-4 text-center">Distance</th>
              <th className="p-4 text-center">Beds</th>
              <th className="p-4 pr-6 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100">
            {hospitals.map(hospital => {
              const hasBeds = hospital.bedsAvailable > 0;
              
              return (
                <tr key={hospital.id} className="hover:bg-surface-50 transition-colors">
                  <td className="p-4 pl-6">
                    <p className="font-bold text-surface-900 text-base">{hospital.name}</p>
                    <p className="text-xs text-surface-500 font-medium">{hospital.type}</p>
                  </td>
                  <td className="p-4 text-center">
                    <span className="font-extrabold text-surface-700">{hospital.distance}</span>
                    <span className="text-xs text-surface-400 font-semibold ml-1">mi</span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`font-extrabold text-lg ${hasBeds ? 'text-green-600' : 'text-red-500'}`}>
                      {hospital.bedsAvailable}
                    </span>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    {hasBeds ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] uppercase font-bold bg-green-100 text-green-700 border border-green-200 shadow-sm">
                        Available
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] uppercase font-bold bg-red-100 text-red-700 border border-red-200 shadow-sm">
                        Full
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
