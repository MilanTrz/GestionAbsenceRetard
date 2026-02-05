import re
from collections import defaultdict
from datetime import datetime

# Lire le fichier SQL
with open(r'z:\gestionabsencesretards\src\lib\server\nexus.sql', 'r', encoding='utf-8') as f:
    sql_content = f.read()

# ==================== EXTRACTION DES SÉANCES ====================

# Extraire les séances par groupe
seances_par_groupe = defaultdict(set)
seance_pattern = r"INSERT INTO `SEANCE` \(.*?\) VALUES\s*(.*?)(?:;|--)"
match = re.search(seance_pattern, sql_content, re.DOTALL)
if match:
    values = match.group(1)
    for line in re.findall(r'\((\d+),\s*\d+,\s*(\d+)', values):
        seance_id = int(line[0])
        groupe_id = int(line[1])
        seances_par_groupe[groupe_id].add(seance_id)

# ==================== EXTRACTION DES DONNÉES ====================

# Extraire les données de FORMATION
formations = {}
formation_pattern = r"INSERT INTO `FORMATION` \(.*?\) VALUES\s*(.*?)(?:;|--)"
match = re.search(formation_pattern, sql_content, re.DOTALL)
if match:
    values = match.group(1)
    for line in re.findall(r'\((\d+),\s*[\'"]([^\'"]+)[\'"],.*?\)', values):
        formations[int(line[0])] = line[1]

# Extraire les données de ANNEE_FORMATION
annees = {}
annee_pattern = r"INSERT INTO `ANNEE_FORMATION` \(.*?\) VALUES\s*(.*?)(?:;|--)"
match = re.search(annee_pattern, sql_content, re.DOTALL)
if match:
    values = match.group(1)
    for line in re.findall(r'\((\d+),\s*(\d+),\s*(\d+),.*?[\'"]([^\'"]*)[\'"]', values):
        annees[int(line[0])] = {'formation_id': int(line[1]), 'numero': int(line[2]), 'nom': line[3]}

# Extraire les données de GROUPE
groupes = {}
groupe_pattern = r"INSERT INTO `GROUPE` \(.*?\) VALUES\s*(.*?)(?:;|--)"
match = re.search(groupe_pattern, sql_content, re.DOTALL)
if match:
    values = match.group(1)
    for line in re.findall(r'\((\d+),\s*(\d+),\s*(\d+),\s*[\'"]([^\'"]+)[\'"]', values):
        groupe_id = int(line[0])
        annee_id = int(line[1])
        groupes[groupe_id] = {'annee_id': annee_id, 'nom': line[3]}

# Extraire les étudiants M1
etudiants_m1 = {}
etudiant_pattern = r"INSERT INTO `ETUDIANT` \(.*?\) VALUES\s*(.*?)(?:;|--)"
match = re.search(etudiant_pattern, sql_content, re.DOTALL)
if match:
    values = match.group(1)
    for line in re.findall(r'\((\d+),\s*[\'"]([^\'"]+)[\'"],\s*(\d+)', values):
        etud_id = int(line[0])
        groupe_id = int(line[2])
        # Vérifier si c'est M1
        if groupe_id in groupes:
            annee_id = groupes[groupe_id]['annee_id']
            if annee_id in annees and annees[annee_id]['numero'] == 1 and annees[annee_id]['formation_id'] == 2:
                etudiants_m1[etud_id] = {'groupe_id': groupe_id, 'groupe_nom': groupes[groupe_id]['nom']}

# Extraire les absences M1
absences_m1 = []
absence_pattern = r"INSERT INTO `ABSENCE` \(.*?\) VALUES\s*(.*?)(?:;|--)"
match = re.search(absence_pattern, sql_content, re.DOTALL)
if match:
    values = match.group(1)
    for line in re.findall(r'\((\d+),\s*(\d+)', values):
        etud_id = int(line[1])
        if etud_id in etudiants_m1:
            absences_m1.append(etud_id)

# Extraire les retards M1
retards_m1 = []
retard_pattern = r"INSERT INTO `RETARD` \(.*?\) VALUES\s*(.*?)(?:;|--)"
match = re.search(retard_pattern, sql_content, re.DOTALL)
if match:
    values = match.group(1)
    for line in re.findall(r'\((\d+),\s*(\d+)', values):
        etud_id = int(line[1])
        if etud_id in etudiants_m1:
            retards_m1.append(etud_id)

# Extraire les notifications M1
notifications_m1 = []
notif_pattern = r"INSERT INTO `NOTIFICATION` \(.*?\) VALUES\s*(.*?)(?:;|--)"
match = re.search(notif_pattern, sql_content, re.DOTALL)
if match:
    values = match.group(1)
    for line in re.findall(r'\((\d+),\s*(\d+),.*?[\'"]([^\'"]+)[\'"]', values):
        etud_id = int(line[1])
        notif_type = line[2]
        if etud_id in etudiants_m1:
            notifications_m1.append({'etud_id': etud_id, 'type': notif_type})

# Extraire REALISEE pour les notifications
realisee_data = []
match = re.search(r"INSERT INTO `NOTIFICATION` \(`ID`, `ID_ETUDIANT`.*?`REALISEE`,.*?\) VALUES\s*(.*?)(?:;|--)", sql_content, re.DOTALL)
if match:
    values = match.group(1)
    lines = re.findall(r'\((\d+),\s*(\d+),.*?,\s*(\d+),\s*[\'"]([^\'"]+)[\'"]', values)
    idx = 0
    for line in lines:
        etud_id = int(line[1])
        if etud_id in etudiants_m1 and idx < len(notifications_m1):
            notifications_m1[idx]['realisee'] = int(line[2])
        idx += 1

# ==================== CALCULS ====================

# 1. Nombre d'étudiants
nb_etudiants = len(etudiants_m1)

# 2. Groupes uniques
groupes_m1 = defaultdict(int)
for etud_data in etudiants_m1.values():
    groupes_m1[etud_data['groupe_nom']] += 1

# 3. Absences par groupe
absences_par_groupe = defaultdict(int)
for etud_id in absences_m1:
    groupe_nom = etudiants_m1[etud_id]['groupe_nom']
    absences_par_groupe[groupe_nom] += 1

# 4. Retards par groupe
retards_par_groupe = defaultdict(int)
for etud_id in retards_m1:
    groupe_nom = etudiants_m1[etud_id]['groupe_nom']
    retards_par_groupe[groupe_nom] += 1

# 5. Absences répétées (seuil 4)
absences_par_etud = defaultdict(int)
for etud_id in absences_m1:
    absences_par_etud[etud_id] += 1

absences_repetees = len([e for e, count in absences_par_etud.items() if count >= 4])

# 6. Alertes actives et convocations
alertes_actives = len([n for n in notifications_m1 if n.get('realisee', 0) == 0])
convocations = len([n for n in notifications_m1 if n['type'] == 'CONVOCATION'])

# 7. Taux d'assiduité global - uniquement absences (avec vraies séances)
total_presences_possibles = 0
for etud_id, etud_data in etudiants_m1.items():
    groupe_id = etud_data['groupe_id']
    nb_seances = len(seances_par_groupe.get(groupe_id, set()))
    total_presences_possibles += nb_seances

total_incidents = len(absences_m1)
taux_assiduity = max(0, ((total_presences_possibles - total_incidents) / total_presences_possibles * 100)) if total_presences_possibles > 0 else 0

# 8. Ratio absences/étudiants
ratio_abs = len(set(absences_m1)) / nb_etudiants if nb_etudiants > 0 else 0

# ==================== AFFICHAGE ====================
print("\n" + "=" * 70)
print("M1 INFORMATIQUE - CHIFFRES CLÉS")
print("=" * 70 + "\n")

print(f"👥 NOMBRE D'ÉTUDIANTS M1: {nb_etudiants}")
print(f"📊 TAUX D'ASSIDUITÉ GLOBAL: {taux_assiduity:.2f}%")
print(f"🔔 ALERTES ACTIVES: {alertes_actives}")
print(f"📋 CONVOCATIONS: {convocations}\n")

print("-" * 70)
print("PAR GROUPE M1:")
print("-" * 70)

for groupe_nom in sorted(groupes_m1.keys()):
    nb_etud_groupe = groupes_m1[groupe_nom]
    abs_groupe = absences_par_groupe[groupe_nom]
    ret_groupe = retards_par_groupe[groupe_nom]
    
    # Trouver le groupe_id correspondant
    groupe_id = None
    for etud_data in etudiants_m1.values():
        if etud_data['groupe_nom'] == groupe_nom:
            groupe_id = etud_data['groupe_id']
            break
    
    nb_seances_groupe = len(seances_par_groupe.get(groupe_id, set()))
    expected_groupe = nb_etud_groupe * nb_seances_groupe
    incidents = abs_groupe
    taux_groupe = max(0, ((expected_groupe - incidents) / expected_groupe * 100)) if expected_groupe > 0 else 0
    
    print(f"\n{groupe_nom}:")
    print(f"  • Étudiants: {nb_etud_groupe}")
    print(f"  • Séances: {nb_seances_groupe}")
    print(f"  • Taux d'assiduité: {taux_groupe:.2f}%")
    print(f"  • Absences: {abs_groupe}")
    print(f"  • Retards: {ret_groupe}")

print("\n" + "-" * 70)
print(f"🚨 ABSENCES RÉPÉTÉES (seuil 4+): {absences_repetees} étudiant(s)")
print(f"📈 RATIO ÉTUDIANTS AVEC ABSENCES: {ratio_abs:.2f} ({len(set(absences_m1))} étudiants)")
print(f"📅 TOTAL ABSENCES ENREGISTRÉES: {len(absences_m1)}")
print(f"📅 TOTAL RETARDS ENREGISTRÉS: {len(retards_m1)}")
print("=" * 70 + "\n")
