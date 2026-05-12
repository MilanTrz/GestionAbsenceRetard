# GestionAbsencesRetards

> Une application SvelteKit pour gérer les absences et retards des élèves

## 🚀 Présentation du projet

**GestionAbsencesRetards** est un outil web destiné aux établissements scolaires et aux administrateurs pour suivre, déclarer et analyser les absences et les retards des élèves. L’application offre une interface claire et réactive avec des vues basées sur les rôles : administrateur, secrétaire, enseignant et étudiant.

Développée avec :

- **SvelteKit** et TypeScript pour le front-end
- **Node.js** (Vite) pour le bundling et le développement
- **Playwright** & **Vitest** pour les tests end-to-end et unitaires
- Un simple **serveur API** dans `src/server` qui gère les opérations de données (actuellement basé sur des fichiers / mock)

## 🛠 Fonctionnalités

- Authentification et routage basé sur les rôles (administrateur, secrétaire, enseignant, étudiant)
- Import/Export CSV des utilisateurs, absences et retards
- Tableaux de bord interactifs avec graphiques
- Historique de présence et statistiques par formation/groupe
- Système de notifications pour élèves et personnel

## 📁 Structure du dépôt

```
src/
├─ lib/           # composants et utilitaires réutilisables
├─ routes/        # pages & endpoints SvelteKit
├─ server/        # helpers backend et base mock
├─ store/         # stores Svelte persistants
├─ models/        # modèles & types TypeScript
```

## 💻 Mise en route

### Prérequis

- Node.js ≥ 18 (LTS)
- npm

### Installation

```bash

git clone https://forge.univ-lyon1.fr/nexus-portal/gestion-des-absences/gestionabsencesretards.git
cd gestionabsencesretards

npm install
```

### Base de donnees locale (Docker Compose + SQL)

La base MySQL est lancee via Docker Compose et charge automatiquement le jeu de donnees depuis `database/init/01-nexus.sql`.

1. Demarre la base:

```bash
docker compose up -d
```

2. Cree un fichier `.env` a la racine en t'appuyant sur `.env.example`:

```bash
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3307
MYSQL_USER=nexus
MYSQL_PASSWORD=nexus
MYSQL_DATABASE=nexus
```

3. Si tu veux recharger la base depuis zero:

```bash
docker compose down -v
docker compose up -d
```

Le script SQL d'init est execute uniquement lors de la creation initiale du volume MySQL.

### Développement

Lancer le serveur de développement avec rechargement à chaud :

```bash
npm run dev
```

Ouvrez `http://localhost:5173` dans votre navigateur.

## ✅ Tests

Lancer les tests unitaires et d’intégration (pas encoe opérationnel) :

```bash
npm run test
```

Démarrer les suites end-to-end avec Playwright :

```bash
npm run test:e2e
```

## 📘 Documentation API (Swagger)

- Swagger UI: `http://localhost:5173/api/docs`

## 📦 Construction pour la production

```bash
npm run build
```

La sortie est placée dans `build/` et peut être servie par n’importe quel hébergement statique ou serveur Node.

## 📣 Exemple d’utilisation

L’application s’utilise principalement via l’interface web. Après la connexion, les utilisateurs sont redirigés selon leur rôle :

1. **Administrateur** – accès complet, gestion des utilisateurs, imports/exports, statistiques.
2. **Secrétaire** – enregistrement des absences, consultation des listes de groupe, impression de convocations.
3. **Enseignant** – visualisation de ses cours et des etudiants absents à ces derniers.
4. **Étudiant** – consultation de son historique d’absences et notifications, ajout de justificatif pour ses absences.

### 🌐 Live Application

The application is available at **https://nexus.tiakin.fr**

**Test Accounts by Role:**

| Login    | Password | Role               | Description               |
| -------- | -------- | ------------------ | ------------------------- |
| p2537184 | test     | **Étudiant**       | Student account           |
| p2502231 | test     | **Administrateur** | Administrator account     |
| p2594348 | test     | **Resp. & Ense.**  | Manager & Teacher account |
| p2594349 | test     | **Enseignant**     | Teacher account           |
| p2594351 | test     | **Secrétariat**    | Secretary account         |

## 🧑‍🤝‍🧑 Auteurs & Remerciements

Développé par Milan Trzepalkowki, Killian Duboucher et Timothée Razafindranary pour le projet SAE Semestre 5 & 6.

---

_Dernière mise à jour : mai 2026_
