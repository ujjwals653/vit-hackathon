import React from 'react';
import { BrainCircuit } from 'lucide-react';
import RiskScanPanel from '../components/riskscan/RiskScanPanel';

export default function Predict() {
  return (
    <div className="animate-fade-in pb-12">
      <header className="mb-8 border-b border-surface-200 pb-6">
        <h2 className="mb-2 flex flex-wrap items-center gap-3 text-2xl font-extrabold tracking-tight text-surface-900 md:text-3xl">
          <span className="inline-flex rounded-xl bg-brand-50 p-2 text-brand-600 shadow-inner">
            <BrainCircuit size={28} />
          </span>
          RiskScan AI
        </h2>
        <p className="max-w-2xl text-sm font-medium text-surface-500 md:text-base">
          Disaster risk prediction panel: tune simulated city sensors, run Gemini-powered JSON risk
          assessment, and review impact radius plus prioritized actions.
        </p>
      </header>

      <RiskScanPanel />
    </div>
  );
}
