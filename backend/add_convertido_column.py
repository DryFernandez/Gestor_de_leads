"""Utility to add `convertido` column to `leads` table if it doesn't exist.
Run with: python add_convertido_column.py
"""
import sqlite3
import os

DB_URL = os.getenv('DATABASE_URL', 'sqlite:///data.db')

# Support sqlite file path detection
if DB_URL.startswith('sqlite:///'):
    db_path = DB_URL.replace('sqlite:///', '')
else:
    db_path = None

if db_path is None:
    print('This script currently supports the default sqlite DATABASE_URL only.\nIf you use MySQL, please add the column manually:')
    print("ALTER TABLE leads ADD COLUMN convertido BOOLEAN NOT NULL DEFAULT 0;")
else:
    print(f'Using sqlite DB at: {db_path}')
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("PRAGMA table_info('leads')")
    cols = [r[1] for r in cur.fetchall()]
    if 'convertido' in cols:
        print('Column `convertido` already exists; nothing to do.')
    else:
        print('Adding column `convertido` to leads...')
        cur.execute("ALTER TABLE leads ADD COLUMN convertido BOOLEAN NOT NULL DEFAULT 0;")
        conn.commit()
        print('Done.')
    conn.close()