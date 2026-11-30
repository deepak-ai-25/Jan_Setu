import sqlite3

conn = sqlite3.connect('backend/jan_setu.db')
cursor = conn.cursor()

print('=== Test Query 1: Scholarships for SC students with income <= 2.5 Lakh ===')
cursor.execute("""
SELECT id, name, jurisdiction, state, amount_inr 
FROM scholarships_master 
WHERE category LIKE '%SC%' AND max_income_numeric <= 250000 
LIMIT 3;
""")
for r in cursor.fetchall():
    print(f'[{r[0]}] {r[1]} ({r[2]}, {r[3]}):\n  -> {r[4][:75]}...')

print('\n=== Test Query 2: Scholarships specifically for Girls with no income limit ===')
cursor.execute("""
SELECT id, name, state, amount_inr 
FROM scholarships_master 
WHERE gender = 'Female' AND max_income_numeric >= 9999999 
LIMIT 3;
""")
for r in cursor.fetchall():
    print(f'[{r[0]}] {r[1]} ({r[2]}):\n  -> {r[3][:75]}...')

print('\n=== Test Query 3: Apex Research / PhD Fellowships ===')
cursor.execute("""
SELECT id, name, department, amount_inr 
FROM scholarships_master 
WHERE category LIKE '%Research%' OR category LIKE '%PhD%' 
LIMIT 3;
""")
for r in cursor.fetchall():
    print(f'[{r[0]}] {r[1]} ({r[2]}):\n  -> {r[3][:75]}...')

conn.close()
