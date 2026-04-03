import traceback
import sys
import os

# Append current directory to sys.path
sys.path.append(os.getcwd())

from database import supabase

try:
    print("Testing zones...")
    res = supabase.table("zones").select("*").execute()
    print(res)
except Exception as e:
    traceback.print_exc()
