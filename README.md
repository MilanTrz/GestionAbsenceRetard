# GestionAbsencesRetards

> Une application SvelteKit pour gérer les absences et retards des élèves

## Présentation du projet

**GestionAbsencesRetards** est un outil web destiné aux établissements scolaires et aux administrateurs pour suivre, déclarer et analyser les absences et les retards des élèves. L'application offre une interface claire et réactive avec des vues basées sur les rôles : administrateur, responsable d'année, secrétaire, enseignant et étudiant.

Développée avec :

- **Svelte** et TypeScript pour le front-end
- **SvelteKit** (Vite) pour le bundling et le développement
- **Playwright** & **Vitest** pour les tests end-to-end et unitaires
- Un simple **serveur API** dans `src/server` qui gère les opérations de données (actuellement basé sur des fichiers / mock)


## Structure du dépôt

```
src/
├─ lib/           # composants et utilitaires réutilisables
├─ routes/        # pages & endpoints SvelteKit
├─ server/        # helpers backend et base mock
├─ store/         # stores Svelte persistants
├─ lib/models/        # modèles & types TypeScript
logs/                 #logs de l'application
```


##  Mise en route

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

La base MySQL est lancée via Docker Compose et charge automatiquement le jeu de données depuis `database/init/01-nexus.sql`.

1. Demarrer la base:

```bash
docker compose up -d
```

2. Créer un fichier `.env` a la racine en vous appuyant sur `.env.example`:

```bash
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3307
MYSQL_USER=nexus
MYSQL_PASSWORD=nexus
MYSQL_DATABASE=nexus
JWT_SECRET=secret
NODE_ENV=development
MAIL_HOST=localhost
MAIL_PORT=25
```

3. Si vous voulez recharger la base depuis zéro:

```bash
docker compose down -v
docker compose up -d
```

Le script SQL d'init est execute uniquement lors de la creation initiale du volume MySQL.

### Développement

Lancer le serveur de développement avec  :

```bash
npm run dev
```

Ouvrez `http://localhost:5173` dans votre navigateur.

## Tests

Lancer les tests unitaires et d'intégration :

```bash
npm run test
```

Démarrer les suites end-to-end avec Playwright :

```bash
npm run test:e2e
```

## Documentation API (Swagger)

- Swagger UI: `http://localhost:5173/api/docs` ou `nexus.tiakin.fr/api/docs`

## Construction pour la production

```bash
npm run build
```

La sortie est placée dans `build/` et peut être servie par n'importe quel hébergement statique ou serveur Node.

##  Exemple d'utilisation

L'application s'utilise principalement via l'interface web. Après la connexion, les utilisateurs sont redirigés selon leur rôle :

1. **Administrateur** - accès complet, gestion des utilisateurs, imports/exports, statistiques.
2. **Secrétaire** - enregistrement des absences, consultation des listes de groupe, impression de convocations.
3. **Enseignant** - visualisation de ses cours et des etudiants absents à ces derniers.
4. **Étudiant** - consultation de son historique d'absences et notifications, ajout de justificatif pour ses absences.
5. **Responsable d'année** - consultation de sa promotion, avec gestion des convocation, des alertes et des statistiques.

###  Live Application

L'application est disponible à l'adresse **https://nexus.tiakin.fr**

**Test Accounts by Role:**

| Login          | Password | Role               | Description               |
| -------------- | -------- | ------------------ | ------------------------- |
| p2537184       | test     | **Étudiant**       | Student account           |
| gandhi.djuna   | test     | **Administrateur** | Administrator account     |
| jean.dujardin  | test     | **Resp. & Ense.**  | Manager & Teacher account |
| amelie.girard  | test     | **Enseignant**     | Teacher account           |
| sophie.laurent | test     | **Secrétariat**    | Secretary account         |

##  Auteurs & Remerciements

Développé par Milan Trzepalkowki, Killian Duboucher et Timothée Razafindranary pour le projet SAE Semestre 5 & 6.

---

_Dernière mise à jour : mai 2026_
