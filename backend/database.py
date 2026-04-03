from supabase import create_client
import os
from dotenv import load_dotenv

# Try to load the .env automatically!
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"), override=True)

# Fallback checking both frontend (VITE_) and backend environment variable names
supabase_url = os.getenv("VITE_SUPABASE_URL") or os.getenv("SUPABASE_URL", "https://placeholder.supabase.co")
supabase_key = os.getenv("VITE_SUPABASE_ANON_KEY") or os.getenv("SUPABASE_KEY", "placeholder-key")

supabase = create_client(supabase_url, supabase_key)
