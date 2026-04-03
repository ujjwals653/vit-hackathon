import React from 'react';
import { Lightbulb, Info, CheckCircle2, Shield, AlertTriangle } from 'lucide-react';

export default function Advice() {
  const protocols = [
    {
      id: 1,
      title: "Traffic & Mass Casualty Triage",
      category: "Medical Emergency",
      priority: "Highest",
      description: "When dealing with multi-vehicle highway collisions or severe transit casualties on the Western Express Highway, override standard routing. Dispatch all available BLS units upwind of the flow. Alert nearest Level 1 Trauma center.",
      icon: Shield,
      color: "red"
    },
    {
      id: 2,
      title: "HAZMAT Perimeter Establishment",
      category: "Chemical Spill",
      priority: "High",
      description: "For toxic spills near arteries like the Eastern Freeway Wadala, require all inbound units to approach uphill and upwind. Maintain a strict 500-foot exclusion zone until the exact chemical agent is identified by the initial recon team.",
      icon: AlertTriangle,
      color: "orange"
    },
    {
      id: 3,
      title: "Search & Rescue Ground Rules",
      category: "Structural Collapse",
      priority: "Highest",
      description: "For heritage building collapses like the Kala Ghoda incident, immediately dispatch Urban Search & Rescue (US&R) task forces. Ground standard medical units at a safe staging area until structural engineers clear the hot zone.",
      icon: Info,
      color: "blue"
    },
    {
      id: 4,
      title: "Riot Control & Dispersal",
      category: "Public Disturbance",
      priority: "Medium",
      description: "During mass gatherings or civil unrest near transit hubs like CSMT Station Terminus, route EMS units only after local police have secured a safe corridor. Maintain encrypted radio comms to preserve operational security.",
      icon: Lightbulb,
      color: "slate"
    },
    {
      id: 5,
      title: "Multi-Alarm Fire Response",
      category: "Industrial Fire",
      priority: "High",
      description: "In the event of an industrial blaze in belts like Sakinaka, dispatch a minimum of 3 ladder companies. EMS units must prepare for severe smoke inhalation and burn triage at the immediate perimeter.",
      icon: AlertTriangle,
      color: "red"
    }
  ];

  return (
    <div className="animate-fade-in pb-12">
      <header className="mb-10 border-b border-surface-200 pb-6">
        <h2 className="text-3xl font-extrabold text-surface-900 mb-2 tracking-tight flex items-center gap-3">
          <div className="p-2 bg-amber-50 text-amber-500 rounded-xl shadow-inner inline-flex">
            <Lightbulb size={28} />
          </div>
          Dispatcher Protocols & Advice
        </h2>
        <p className="text-surface-500 font-medium mt-2">Standard operating procedures, routing heuristics, and safety guidelines for active dispatchers.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {protocols.map((protocol) => {
          const Icon = protocol.icon;
          const colorClass = 
            protocol.color === 'red' ? 'bg-red-50 text-red-600 border-red-100' :
            protocol.color === 'orange' ? 'bg-orange-50 text-orange-600 border-orange-100' :
            protocol.color === 'blue' ? 'bg-blue-50 text-blue-600 border-blue-100' :
            'bg-slate-50 text-slate-600 border-slate-200';

          return (
            <div key={protocol.id} className="card p-6 border border-surface-200 shadow-soft bg-white hover:border-surface-300 transition-all hover:shadow-soft-lg group cursor-pointer">
              <div className="flex items-start gap-4">
                <div className={`p-4 rounded-2xl border ${colorClass} shadow-sm group-hover:-translate-y-1 transition-transform`}>
                  <Icon size={28} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-surface-500">{protocol.category}</span>
                    <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-md shadow-sm ${
                      protocol.priority === 'Highest' ? 'bg-red-100 text-red-700 border border-red-200' :
                      protocol.priority === 'High' ? 'bg-orange-100 text-orange-700 border border-orange-200' :
                      'bg-surface-100 text-surface-700 border border-surface-200'
                    }`}>
                      {protocol.priority} Priority
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-surface-900 mb-3 leading-tight">{protocol.title}</h3>
                  <p className="text-sm text-surface-600 font-medium leading-relaxed">
                    {protocol.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        {/* System Health / Best Practices Box */}
        <div className="card p-8 bg-gradient-to-br from-brand-50 to-orange-50 border border-brand-200 shadow-soft lg:col-span-2">
           <div className="flex items-start gap-5">
             <div className="p-3 bg-white text-brand-600 rounded-xl shadow-sm border border-brand-100">
               <CheckCircle2 size={28} />
             </div>
             <div>
               <h3 className="text-xl font-extrabold text-brand-900 mb-3 tracking-tight">Dispatcher Pro-Tips</h3>
               <ul className="text-brand-800 text-sm space-y-3.5 font-medium">
                 <li className="flex items-start gap-3"><div className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0"></div> <span className="leading-snug">Always physically override default hospital sorting to prioritize Level 1 Trauma centers (like KEM Hospital) for severe burn or hazardous material victims.</span></li>
                 <li className="flex items-start gap-3"><div className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0"></div> <span className="leading-snug">Monitor "Ambulance Units" metrics in real-time. If active fleet drops below 4 in any unified Sector, request immediate mutual aid from adjacent municipalities.</span></li>
                 <li className="flex items-start gap-3"><div className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0"></div> <span className="leading-snug">Remind all civilian reporting units on the Mobile Portal to stay physically on the line until responders explicitly arrive on the scene.</span></li>
               </ul>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
