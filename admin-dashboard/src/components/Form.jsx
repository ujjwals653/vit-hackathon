import React, { useState, useEffect } from 'react';
import { Database, Save, RotateCcw } from 'lucide-react';

export default function Form({ onUpdateHospital }) {
  const [formData, setFormData] = useState({
    name: '',
    bedsAvailable: '',
    distance: ''
  });
  const [isUpdating, setIsUpdating] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsUpdating(true);
    
    // Simulate network delay
    setTimeout(() => {
      onUpdateHospital({
        name: formData.name,
        bedsAvailable: parseInt(formData.bedsAvailable) || 0,
        distance: parseFloat(formData.distance) || 0
      });
      setIsUpdating(false);
      setFormData({ name: '', bedsAvailable: '', distance: '' });
    }, 800);
  };

  return (
    <div className="card p-6 md:p-8 border-t-4 border-t-blue-500 h-full flex flex-col shadow-soft">
      <div className="flex items-center gap-4 mb-8">
         <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shadow-sm">
            <Database size={24} />
         </div>
         <div>
           <h3 className="text-xl font-extrabold text-surface-900 tracking-tight">Data Admin</h3>
           <p className="text-xs font-bold text-surface-500 uppercase tracking-widest mt-0.5">Database Override</p>
         </div>
      </div>

      <form className="space-y-6 flex-1 flex flex-col" onSubmit={handleSubmit}>
        <div>
           <label className="block text-xs font-bold text-surface-600 mb-2.5 uppercase tracking-wider">Hospital Name</label>
           <input 
             type="text" 
             value={formData.name}
             onChange={e => setFormData({...formData, name: e.target.value})}
             placeholder="e.g. Westside Trauma Center" 
             required 
             className="input-field" 
           />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
             <label className="block text-xs font-bold text-surface-600 mb-2.5 uppercase tracking-wider">Beds Available</label>
             <input 
               type="number" 
               value={formData.bedsAvailable}
               onChange={e => setFormData({...formData, bedsAvailable: e.target.value})}
               placeholder="0" 
               required 
               min="0"
               className="input-field" 
             />
          </div>
          <div>
             <label className="block text-xs font-bold text-surface-600 mb-2.5 uppercase tracking-wider">Distance (mi)</label>
             <input 
               type="number" 
               step="0.1"
               value={formData.distance}
               onChange={e => setFormData({...formData, distance: e.target.value})}
               placeholder="0.0" 
               required 
               min="0"
               className="input-field" 
             />
          </div>
        </div>
        
        <div className="pt-6 mt-auto">
          <button type="submit" disabled={isUpdating} className="w-full py-4 text-base font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-[0_4px_20px_-2px_rgba(37,99,235,0.25)] transition-all flex items-center justify-center gap-2 group disabled:opacity-70">
            {isUpdating ? (
              <span className="flex items-center gap-2"><RotateCcw size={20} className="animate-spin" /> Syncing Data...</span>
            ) : (
              <span className="flex items-center gap-2 group-hover:gap-3 transition-all"><Save size={20} /> Update Directory</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
