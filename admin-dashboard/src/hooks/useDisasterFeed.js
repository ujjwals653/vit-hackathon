import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useDisasterFeed(limit = 50) {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchIncidents = async () => {
    try {
      const { data, error: err } = await supabase
        .from('incidents')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (err) throw err;
      setIncidents(data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();

    // Also subscribe to new incidents in realtime
    const subscription = supabase.channel('incidents-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'incidents' },
        (payload) => {
          setIncidents(prev => [payload.new, ...prev]);
        }
      )
      .subscribe();

    return () => supabase.removeChannel(subscription);
  }, [limit]);

  return { incidents, loading, error, refetch: fetchIncidents };
}
