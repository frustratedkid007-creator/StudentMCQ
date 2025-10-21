#!/usr/bin/env python3
"""
Ingest all CSVs from scrapped_data/csv into normalized Supabase schema
"""
import os
import glob
import subprocess
import sys
from dotenv import load_dotenv

ROOT = os.path.normpath(os.path.join(os.path.dirname(__file__), '..'))
CSV_DIR = os.path.join(ROOT, 'scrapped_data', 'csv')
MIGRATOR = os.path.join(ROOT, 'scraper', 'migrate_to_website_schema.py')


def main():
    load_dotenv()
    supabase_url = os.getenv('SUPABASE_URL')
    supabase_key = os.getenv('SUPABASE_KEY') or os.getenv('SUPABASE_SERVICE_ROLE_KEY')
    if not supabase_url or not supabase_key:
        print('❌ SUPABASE_URL and SUPABASE_KEY (service role) must be set in environment or scraper/.env')
        return 1

    files = sorted(glob.glob(os.path.join(CSV_DIR, '*.csv')))
    if not files:
        print(f'❌ No CSV files found in {CSV_DIR}')
        return 1

    print(f'📦 Found {len(files)} CSV files to ingest')
    for path in files:
        print(f'➡️  Ingesting: {os.path.basename(path)}')
        cmd = [sys.executable, MIGRATOR, '--csv', path]
        # Pass through environment (already contains secrets loaded by dotenv)
        proc = subprocess.run(cmd, env=os.environ.copy())
        if proc.returncode != 0:
            print(f'❌ Failed ingest for {path} (exit {proc.returncode})')
            return proc.returncode
    print('🎉 Ingestion complete')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
