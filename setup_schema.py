#!/usr/bin/env python3
"""
Setup database schema for StudentsMCQ
"""
import requests
import os
from dotenv import load_dotenv

def setup_schema():
    load_dotenv()
    SUPABASE_URL = os.getenv('SUPABASE_URL')
    SUPABASE_KEY = os.getenv('SUPABASE_KEY')
    
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("❌ Missing SUPABASE_URL or SUPABASE_KEY environment variables")
        return False
    
    headers = {
        'apikey': SUPABASE_KEY,
        'Authorization': f'Bearer {SUPABASE_KEY}',
        'Content-Type': 'text/plain'
    }
    
    # Read the normalized schema
    schema_file = 'scraper/sql/normalized_schema.sql'
    try:
        with open(schema_file, 'r', encoding='utf-8') as f:
            schema_sql = f.read()
    except Exception as e:
        print(f"❌ Error reading schema file {schema_file}: {e}")
        return False
    
    # Execute the schema using Supabase SQL query endpoint
    try:
        print("🚀 Executing database schema setup...")
        response = requests.post(
            f'{SUPABASE_URL}/rest/v1/rpc/exec_sql',
            headers=headers,
            data=schema_sql
        )
        
        if response.status_code in [200, 201]:
            print("✅ Schema setup completed successfully!")
            return True
        else:
            print(f"❌ Schema setup failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error executing schema: {e}")
        return False

def verify_tables():
    """Verify that required tables exist"""
    load_dotenv()
    SUPABASE_URL = os.getenv('SUPABASE_URL')
    SUPABASE_KEY = os.getenv('SUPABASE_KEY')
    
    headers = {
        'apikey': SUPABASE_KEY,
        'Authorization': f'Bearer {SUPABASE_KEY}',
        'Content-Type': 'application/json'
    }
    
    required_tables = ['exams', 'subjects', 'topics', 'questions', 'question_choices']
    
    print("\n🔍 Verifying table creation...")
    
    for table in required_tables:
        try:
            response = requests.get(
                f'{SUPABASE_URL}/rest/v1/{table}?limit=1',
                headers=headers
            )
            if response.status_code == 200:
                print(f"✅ Table '{table}' exists and accessible")
            else:
                print(f"❌ Table '{table}' not accessible: {response.status_code}")
                
        except Exception as e:
            print(f"❌ Error checking table '{table}': {e}")

if __name__ == "__main__":
    print("🔄 StudentsMCQ Database Schema Setup")
    print("="*50)
    
    if setup_schema():
        verify_tables()
        print("\n🎉 Database setup completed!")
        print("You can now run your migration script.")
    else:
        print("\n❌ Database setup failed.")