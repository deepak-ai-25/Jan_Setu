import sqlite3

conn = sqlite3.connect('backend/jan_setu.db')
cursor = conn.cursor()

print("=== Query 1: Free State-Funded Crop Loss Schemes (No Premium) ===")
cursor.execute("""
SELECT id, name, state, compensation_slabs 
FROM crop_loss_and_insurance_schemes 
WHERE farmer_premium LIKE '%0%' OR farmer_premium LIKE '%Free%'
LIMIT 4;
""")
for r in cursor.fetchall():
    print(f"[{r[0]}] {r[1]} ({r[2]}):\n  -> {r[3][:85]}...")

print("\n=== Query 2: Wild Animal Crop Damage Schemes ===")
cursor.execute("""
SELECT id, name, state, compensation_slabs 
FROM crop_loss_and_insurance_schemes 
WHERE category = 'Wild Animal Crop Damage Compensation';
""")
for r in cursor.fetchall():
    print(f"[{r[0]}] {r[1]} ({r[2]}):\n  -> {r[3][:85]}...")

print("\n=== Query 3: Statutory Crop Insurance Premium Caps ===")
cursor.execute("""
SELECT id, name, farmer_premium, perils_covered 
FROM crop_loss_and_insurance_schemes 
WHERE category = 'Crop Insurance'
LIMIT 3;
""")
for r in cursor.fetchall():
    print(f"[{r[0]}] {r[1]}:\n  -> Premium: {r[2]}\n  -> Perils: {r[3][:75]}...")

conn.close()
