import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Fail gracefully or handle missing env vars more robustly for a hackathon
if (!supabaseUrl || !supabaseKey) {
  console.warn("Supabase environment variables missing! Realtime and DB features will not work.");
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseKey || 'placeholder-key'
);
